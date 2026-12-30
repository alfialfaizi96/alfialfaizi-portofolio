import Lenis, { type VirtualScrollData } from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger)

type ScrollStop = {
  bounds: () => { gate: number; landing: number; origin?: number } | undefined
  duration: number
  ease?: (progress: number) => number
  direction?: -1 | 1
  threshold?: number
  rearmOffset?: number
  name?: string
  onComplete?: () => void
}

type SectionRoute = { from: number; to: number; stop: ScrollStop }

const stops = new Set<ScrollStop>()
const arrived = new Set<ScrollStop>()
let currentStop: ScrollStop | undefined
let push = 0
let settlingDirection = 0
let lastTime = -Infinity
let lastDelta = 0
const canSnap = window.matchMedia(
  '(prefers-reduced-motion: no-preference) and (min-width: 761px) and (min-height: 540px)',
)

const glideEase = gsap.parseEase('sine.inOut')

// Match the eased slide into Portofolio media.
export const sectionTravelEase = gsap.parseEase('power2.inOut')
const sectionSnap = { duration: 2, ease: sectionTravelEase, threshold: 0, rearmOffset: 3 }

export function bindScrollStops(checkpoints: ScrollStop[]) {
  checkpoints.forEach(stop => stops.add(stop))
  return () => {
    for (const stop of checkpoints) {
      stops.delete(stop)
      arrived.delete(stop)
    }
    if (currentStop && checkpoints.includes(currentStop)) {
      currentStop = undefined
      push = 0
    }
  }
}

export const pageScroll = new Lenis({
  lerp: .12,
  smoothKeyboard: true,
  allowNestedScroll: true,
  virtualScroll: thresholdScroll,
})

const tick = (time: number) => pageScroll.raf(time * 1000)
pageScroll.on('scroll', ScrollTrigger.update)
gsap.ticker.lagSmoothing(0)
gsap.ticker.add(tick, false, true)

function thresholdScroll({ deltaX, deltaY, event }: VirtualScrollData) {
  const keyboard = event instanceof KeyboardEvent
  const verticalKey = keyboard && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' '].includes(event.key)
  if (!(event instanceof WheelEvent || verticalKey) || event.ctrlKey || !event.cancelable
    || !canSnap.matches || Math.abs(deltaX) >= Math.abs(deltaY)) return true

  const now = performance.now()
  const quiet = now - lastTime
  const direction = Math.sign(deltaY)
  const fading = Math.abs(deltaY) < Math.abs(lastDelta) * .9 || Math.abs(deltaY) < 24
  lastTime = now
  lastDelta = deltaY
  if (pageScroll.isStopped) return true
  if (pageScroll.isLocked) {
    const route = pageScroll.userData.sectionRoute as SectionRoute | undefined
    if (!route || direction === Math.sign(route.to - route.from) || Math.abs(deltaY) < 4) return true
    event.preventDefault()
    arrived.delete(route.stop)
    glideTo(route.stop, route.from, direction, route.to, true)
    return false
  }
  if (settlingDirection) {
    if (direction === settlingDirection && quiet < 135 && fading) {
      event.preventDefault()
      return false
    }
    settlingDirection = 0
  }

  const y = window.scrollY
  const pending = Math.max(y * direction, pageScroll.targetScroll * direction)
  let next: { stop: ScrollStop; gate: number; landing: number; origin?: number } | undefined
  for (const stop of stops) {
    const bounds = stop.bounds()
    if (!bounds) continue
    const travel = stop.direction ?? 1
    const gate = bounds.gate * travel
    const landing = bounds.landing * travel
    const position = y * travel
    if (position < gate + (stop.rearmOffset ?? -36)) arrived.delete(stop)
    if (direction === travel && (!keyboard || bounds.origin !== undefined)
      && !arrived.has(stop) && position < landing - 2
      && pending + Math.abs(deltaY) > gate && (!next || landing < next.landing)) {
      next = { stop, gate, landing, origin: bounds.origin }
    }
  }

  if (!next || next.stop !== currentStop || quiet > 700) push = 0
  currentStop = next?.stop
  if (!next) return true

  const { stop, gate, landing, origin } = next
  const effort = Math.abs(deltaY) - Math.max(0, gate - pending)
  event.preventDefault()
  push += effort
  if (push >= (stop.threshold ?? 128)) {
    push = 0
    arrived.add(stop)
    glideTo(stop, landing * direction, direction, origin)
  } else {
    const resisted = Math.min(landing - 2, Math.max(gate, pending) + effort * .27)
    pageScroll.scrollTo(resisted * direction, { lerp: .16, programmatic: false })
  }
  return false
}

function glideTo(stop: ScrollStop, landing: number, direction: number, origin?: number, force = false) {
  settlingDirection = direction
  const sectionRoute = origin === undefined ? undefined : { from: origin, to: landing, stop }
  pageScroll.scrollTo(landing, {
    duration: stop.duration,
    easing: stop.ease ?? glideEase,
    lock: true,
    force,
    userData: { snap: stop.name, sectionRoute },
    onComplete: stop.onComplete,
  })
}

export function bindExperienceSnap(
  experience: HTMLElement,
  stage: HTMLDivElement,
  heading: HTMLHeadingElement,
  folders: HTMLDivElement,
  revealFolders: (count: number) => void,
) {
  const navigation = document.querySelector<HTMLElement>('.navigation')
  const about = document.getElementById('about')
  const project = document.getElementById('project')
  if (!navigation || !about || !project) return
  const folderControls = [...folders.querySelectorAll('.folder-trigger')]
  const pageTop = (section: HTMLElement) => window.scrollY + section.getBoundingClientRect().top
  const pause = () => parseFloat(getComputedStyle(about).getPropertyValue('--section-scroll-pause')) || 0
  const sequenceDistance = () => experience.offsetHeight - stage.offsetHeight - pause()
  const motion = gsap.matchMedia()

  motion.add(canSnap.media, () => {
    experience.dataset.sequence = 'true'
    const folderStart = .41
    const folderStep = .05
    const fadeStart = .66
    const fadeEnd = .8
    let openCount = 0
    let lastOpacity = ''
    const paint = ({ progress }: ScrollTrigger) => {
      // Leave time to read the open folders before the background starts to dim.
      const night = gsap.utils.clamp(0, 1, (progress - fadeStart) / (fadeEnd - fadeStart))
      const opacity = night.toFixed(3)
      if (opacity !== lastOpacity) {
        stage.style.setProperty('--experience-night', opacity)
        lastOpacity = opacity
      }
      const tone = night >= .62 ? 'dark' : 'light'
      if (experience.dataset.tone !== tone) experience.dataset.tone = tone

      const count = gsap.utils.clamp(0, folderControls.length, Math.floor((progress - folderStart) / folderStep) + 1)
      if (openCount !== count) {
        openCount = count
        revealFolders(count)
      }
    }
    const sequence = ScrollTrigger.create({
      trigger: experience,
      start: 'top top',
      end: () => '+=' + Math.max(1, sequenceDistance()),
      onUpdate: paint,
      onRefresh: paint,
    })
    paint(sequence)
    return () => {
      sequence.kill()
      delete experience.dataset.sequence
      delete experience.dataset.tone
      stage.style.removeProperty('--experience-night')
      revealFolders(0)
    }
  })

  const experiencePosition = () => {
    const headingTop = heading.getBoundingClientRect().top
    const inset = navigation.getBoundingClientRect().bottom + 24
    if (navigation.dataset.open === 'true' || folderControls.some(folder =>
        folder.getBoundingClientRect().bottom - headingTop + inset > window.innerHeight - 16,
      )) return
    return experience.dataset.sequence === 'true' ? pageTop(experience) : window.scrollY + headingTop - inset
  }
  const fromAbout: ScrollStop = {
    ...sectionSnap,
    bounds: () => {
      const landing = experiencePosition()
      if (landing === undefined) return
      const origin = pageTop(about)
      return { landing, gate: origin + pause(), origin }
    },
  }
  const fromProject: ScrollStop = {
    ...sectionSnap,
    direction: -1,
    bounds: () => {
      const landing = experiencePosition()
      if (landing === undefined) return
      const origin = pageTop(project)
      const end = experience.dataset.sequence === 'true' ? landing + sequenceDistance() : landing
      return { landing: end, gate: origin - pause(), origin }
    },
  }
  const unbind = bindScrollStops([
    fromAbout,
    {
      ...sectionSnap,
      direction: -1,
      bounds: () => {
        const origin = experiencePosition()
        if (origin === undefined) return
        return { gate: origin - pause(), landing: pageTop(about), origin }
      },
    },
    {
      ...sectionSnap,
      bounds: () => {
        const origin = experiencePosition()
        if (origin === undefined) return
        const landing = pageTop(project)
        const extra = Math.max(0, landing - origin - window.innerHeight - pause())
        return { landing, gate: origin + pause() + extra, origin }
      },
    },
    fromProject,
  ])

  // A native gesture can bypass Lenis's wheel handler. Align Experience when
  // that gesture crosses the boundary but stops near the target.
  let previousY = window.scrollY
  let nativeStart: number | undefined
  const unlisten = pageScroll.on('scroll', lenis => {
    const y = lenis.actualScroll
    const start = nativeStart
    if (lenis.isScrolling === 'native') nativeStart ??= previousY
    else nativeStart = undefined
    previousY = y
    if (start === undefined || lenis.isScrolling || !canSnap.matches || lenis.isStopped) return

    const direction = y > start ? 1 : -1
    const stop = direction === 1 ? fromAbout : fromProject
    const bounds = stop.bounds()
    if (!bounds || (bounds.gate - start) * direction < -2) return
    const remaining = (bounds.landing - y) * direction
    if ((y - bounds.gate) * direction <= 0 || remaining < -pause() || Math.abs(remaining) <= 2) return
    glideTo(stop, bounds.landing, direction, bounds.origin)
  })
  return () => {
    unlisten()
    unbind()
    motion.revert()
  }
}

function followAnchor(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
    || event.altKey || event.shiftKey || !(event.target instanceof Element)) return
  const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
  const hash = link.hash
  if (!hash) return
  const destination = document.getElementById(hash.slice(1))
  if (!destination) return

  event.preventDefault()
  if (location.hash !== hash) history.pushState(null, '', hash)
  if (destination.hasAttribute('tabindex')) destination.focus({ preventScroll: true })
  pageScroll.scrollTo(destination, { force: pageScroll.isLocked })
}

window.addEventListener('click', followAnchor)
import.meta.hot?.dispose(() => {
  window.removeEventListener('click', followAnchor)
  gsap.ticker.remove(tick)
  pageScroll.destroy()
})
