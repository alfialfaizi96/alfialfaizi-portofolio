import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { useInView, useMotionValue, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import Gallery from './Gallery'
import { projects } from '../data/portfolio'
import { desktopPreview } from '../desktop-preview'
import { bindScrollStops, pageScroll, sectionTravelEase } from '../scroll'
import './project-scroll.css'

const Laptop = lazy(() => import('./Laptop'))
const waterProject = projects[1]
const chapterTransition = .65
const cameraTravel = 1
const mediaSlide = 1.9
const mediaHold = .4

export default function Projects() {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const portal = useRef<HTMLDivElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const close = useInView(track, { once: true, margin: '650px 0px' })
  const viewerClose = useInView(track, { once: true, margin: '120px 0px' })
  const reduced = useReducedMotion()
  const opening = useMotionValue(0)
  const zoom = useMotionValue(0)
  const chapterProgress = useMotionValue(-.45)
  const [webgl, setWebgl] = useState<boolean | null>(null)
  const copy = useRef<HTMLElement>(null)
  const airCopy = useRef<HTMLElement>(null)
  const [displayed, setDisplayed] = useState<'water' | 'aircraft' | null>('water')
  const media = useRef<HTMLDivElement>(null)
  const [inside, setInside] = useState(false)
  const [project3D, setProject3D] = useState(true)

  useLayoutEffect(() => {
    const el = track.current
    const laptopStage = stage.current
    if (!el || !laptopStage) return
    if (reduced) {
      setProject3D(true)
      opening.set(1)
      zoom.set(0)
      chapterProgress.set(0)
      setInside(true)
      laptopStage.dataset.wtpMode = 'screen'
      laptopStage.dataset.projectCamera = '0'
      return () => { delete laptopStage.dataset.projectCamera }
    }
    opening.set(0)
    zoom.set(0)
      chapterProgress.set(-.45)
    setInside(false)
    const state = { open: 0, zoom: 0, reveal: 0, chapter: -.45 }
    const context = gsap.context(() => {
      const screen = portal.current
      let lastOpacity = -1
      let lastMediaReveal = -1
      let interactive = false
      let lastDisplayed: typeof displayed = 'water'
      let cameraProgress = ''
      let project3DActive = true
      const paintPortal = () => {
        const reveal = Math.min(1, Math.max(0, state.chapter - projects.length + 1))
        const covered = reveal > 0
        if (reveal !== lastMediaReveal) {
          if (covered) {
            const cover = reveal === 1 ? 'full' : 'partial'
            if (laptopStage.dataset.mediaCover !== cover) laptopStage.dataset.mediaCover = cover
            if (reveal < 1 && !desktopPreview) {
              laptopStage.style.setProperty('--project-exit-blur', (reveal * 10).toFixed(2) + 'px')
            }
          } else {
            delete laptopStage.dataset.mediaCover
            laptopStage.style.removeProperty('--project-exit-blur')
          }
          if (media.current) media.current.style.transform = 'translateY(' + (100 - reveal * 100) + '%)'
          lastMediaReveal = reveal
        }
        // The gallery is fully covering the laptop here. Restore 3D before it slides away on reverse.
        if (desktopPreview) {
          const keepProject3D = state.chapter < projects.length + .5
          if (keepProject3D !== project3DActive) {
            project3DActive = keepProject3D
            if (!keepProject3D) setWebgl(null)
            setProject3D(keepProject3D)
          }
        }
        if (state.chapter >= -.15 || cameraProgress) {
          const next = Math.max(0, Math.min(1, state.chapter)).toFixed(5)
          if (next !== cameraProgress) {
            cameraProgress = next
            laptopStage.dataset.projectCamera = next
          }
        }
        const activeModel = covered ? null : state.chapter >= .5 ? 'aircraft' : 'water'
        if (lastDisplayed !== activeModel) {
          lastDisplayed = activeModel
          setDisplayed(activeModel)
        }
        if (media.current && media.current.inert !== (reveal < .95)) media.current.inert = reveal < .95
        opening.set(state.open)
        zoom.set(state.zoom)
        const opacity = state.reveal
        const mode = state.open <= .02 || covered
          ? 'idle'
          : opacity >= .995 ? 'screen' : 'texture'
        if (laptopStage.dataset.wtpMode !== mode) laptopStage.dataset.wtpMode = mode
        if (screen && opacity !== lastOpacity) {
          screen.style.opacity = String(opacity)
          if ((opacity > 0) !== (lastOpacity > 0) || lastOpacity < 0) {
            screen.style.visibility = opacity > 0 ? 'visible' : 'hidden'
          }
          lastOpacity = opacity
        }
        if ((opacity >= .95) !== interactive) {
          interactive = opacity >= .95
          setInside(interactive)
        }
      }
      paintPortal()

      // Pin/reveal timing adapted from ajith66310's Hero Scroll Video Pin Reveal on 21st.dev.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el, pin: stage.current, start: 'top top',
          end: () => '+=' + window.innerHeight * (4 + projects.length * 1.5 + 1.6 + mediaSlide - chapterTransition + mediaHold + cameraTravel - chapterTransition),
          scrub: .65, pinSpacing: true, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: trigger => {
            if (pageScroll.userData.snap === 'model-camera') trigger.getTween()?.progress(1)
          },
        },
      })
      timeline.current = tl
      tl.to(state, { open: 0, duration: .2 })
        .to(state, { open: 1, duration: .85, ease: 'power2.inOut' })
        .to(state, { zoom: 0, duration: .45 })
        .addLabel('zoom')
        .to(state, { zoom: 1, duration: 1.8, ease: 'power1.inOut' })
        .to(state, { reveal: 1, duration: .3 })
        .fromTo(copy.current, { opacity: 0, filter: 'blur(12px) brightness(1.35)', y: 14 },
          { opacity: 1, filter: 'blur(0px) brightness(1)', y: 0, duration: .45, ease: 'power2.out' }, '<')
        .to(state, { chapter: 0, duration: .65, ease: 'none' })

      for (let chapter = 0; chapter < projects.length; chapter++) {
        tl.addLabel('project-' + chapter)
          .to(state, { chapter, duration: .85 })
        const toMedia = chapter === projects.length - 1
        const duration = chapter === 0 ? cameraTravel : toMedia ? mediaSlide : chapterTransition
        if (chapter === 0) tl.addLabel('camera-start')
        const ease = chapter === 0 ? 'none' : toMedia ? sectionTravelEase : 'power2.inOut'
        tl.to(state, { chapter: chapter + 1, duration, ease })
        if (chapter === 0) {
          tl.to(copy.current, { opacity: 0, x: -18, duration: .42, ease: 'power2.in' }, '<')
            .fromTo(airCopy.current, { opacity: 0, x: 22 },
              { opacity: 1, x: 0, duration: .53, ease: 'power2.out' }, '<0.47')
        }
      }
      tl.to(state, { chapter: projects.length + 1, duration: 1.6, ease: 'none' })
        .to(state, { chapter: projects.length + 1, duration: mediaHold })
      tl.to('.project-title, .project-instruction', { autoAlpha: 0, duration: .4 }, 'zoom')
      tl.eventCallback('onUpdate', () => {
        paintPortal()
        chapterProgress.set(state.chapter)
      })
      const refresh = () => ScrollTrigger.refresh()
      document.fonts.ready.then(refresh)
    }, el)
    const scrollAt = (label: string, offset = 0) => {
      const tl = timeline.current
      const trigger = tl?.scrollTrigger
      const time = tl?.labels[label]
      if (!tl || !trigger || time === undefined || trigger.end <= trigger.start) return
      return trigger.start + (trigger.end - trigger.start) * (time + offset) / tl.duration()
    }
    const settleProject = () => {
      ScrollTrigger.update()
      timeline.current?.scrollTrigger?.getTween()?.progress(1)
    }
    const unbindStops = bindScrollStops([
      {
        duration: 2,
        bounds: () => {
          const landing = scrollAt('project-1', .04)
          const gate = scrollAt('camera-start')
          if (landing === undefined || gate === undefined) return
          return { gate, landing }
        },
        threshold: 18,
        rearmOffset: 3,
        name: 'model-camera',
        onComplete: settleProject,
      },
    ])
    const experience = document.getElementById('experience')
    const resize = new ResizeObserver(() => ScrollTrigger.refresh(true))
    if (experience) resize.observe(experience)
    return () => {
      resize.disconnect()
      unbindStops()
      delete laptopStage.dataset.mediaCover
      laptopStage.style.removeProperty('--project-exit-blur')
      delete laptopStage.dataset.projectCamera
      setDisplayed('water')
      setProject3D(true)
      media.current?.style.removeProperty('transform')
      if (portal.current) {
        portal.current.style.removeProperty('opacity')
        portal.current.style.removeProperty('visibility')
      }
      context.revert()
      timeline.current = null
    }
  }, [opening, zoom, chapterProgress, reduced])

  function showModel(model: 'water' | 'aircraft') {
    setDisplayed(model)
    if (stage.current) stage.current.dataset.projectCamera = model === 'water' ? '0' : '1'
  }

  function selectProject() {
    const tl = timeline.current
    const trigger = tl?.scrollTrigger
    if (!tl || !trigger) return
    const time = tl.labels['camera-start']
    pageScroll.scrollTo(trigger.start + (trigger.end - trigger.start) * time / tl.duration())
  }
  return (
    <section id="project" className="projects project-scroll" aria-labelledby="projects-heading" data-reduced={!!reduced}>
      <div ref={track} className="laptop-track">
        <div ref={stage} className="laptop-pin" data-renderer={webgl === null ? 'loading' : webgl ? 'webgl' : 'poster'}>
          <div className="product-light" />
          <div className="project-title wrap"><h2 id="projects-heading">Project</h2></div>
          <div className="model-backup" aria-hidden="true"><div className="backup-case" /></div>
          {close && project3D && <Suspense fallback={null}><Laptop onReady={setWebgl} opening={opening} zoom={zoom} /></Suspense>}
          <div className="project-instruction wrap" inert={inside}>
            <p>Instalasi pengolahan air.</p>
            <button className="text-link" onClick={selectProject}>Langsung ke proyek ↘</button>
          </div>
          <div className="project-portal" ref={portal} tabIndex={-1} aria-label="Ilustrasi proyek" inert={!inside}>
            {reduced && <div className="project-model-options" role="group" aria-label="Pilih model 3D">
              <button type="button" className="text-link" aria-pressed={displayed === 'water'} onClick={() => showModel('water')}>Instalasi pengolahan air</button>
              <button type="button" className="text-link" aria-pressed={displayed === 'aircraft'} onClick={() => showModel('aircraft')}>Rasayana Racing Plane</button>
            </div>}
            <div className="project-display" inert={!reduced && displayed === null}>
              {viewerClose && project3D && (
                <iframe
                  className="wtp-screen"
                  src={desktopPreview ? '/wtp/index.html?quality=preview' : '/wtp/index.html'}
                  title="Lingkungan 3D instalasi pengolahan air dan Rasayana Racing Plane"
                />
              )}
            </div>
            <article ref={copy} className="wtp-copy study-copy" inert={displayed !== 'water'} hidden={!!reduced && displayed !== 'water'}>
              <span className="subject">{waterProject.field}</span>
              <h3>{waterProject.title}</h3>
              <p>{waterProject.text}</p>
              <p className="tools">{waterProject.tools}</p>
              <p className="wtp-controls">Seret untuk memutar. Klik komponen untuk melihat detail.</p>
            </article>
            <article ref={airCopy} className="wtp-copy aircraft-copy study-copy" inert={displayed !== 'aircraft'} hidden={!!reduced && displayed !== 'aircraft'}>
              <span className="subject">Desain livery</span>
              <h3>Rasayana Racing Plane</h3>
              <p>Saya merancang livery biru dan kuning untuk Rasayana Racing Plane, dari badan pesawat hingga sayap dan ekor.</p>
              <p className="tools">GAMAFORCE UGM</p>
              <p className="wtp-controls">Seret untuk memutar model 3D.</p>
            </article>
            <div className="wtp-media" ref={media} inert={!reduced}>
              <Gallery embeddedProgress={chapterProgress} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
