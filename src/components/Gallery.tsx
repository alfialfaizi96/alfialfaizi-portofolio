import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { photos } from '../data/media'
import { projects } from '../data/portfolio'
import { pageScroll } from '../scroll'

const featured = photos.flatMap((work, index) => (work.featured ? [index] : []))

export default function Gallery({ embeddedProgress }: { embeddedProgress?: MotionValue<number> }) {
  const track = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState(0)
  const still = useReducedMotion()
  const near = useInView(track, { once: true, margin: '800px 0px' })
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const embeddedScroll = useTransform(
    embeddedProgress ?? scrollYProgress,
    [projects.length, projects.length + 1],
    [0, 1],
  )
  const galleryProgress = embeddedProgress ? embeddedScroll : scrollYProgress
  // Adapted from Piyush X Dev's 3D Parallax Unfurling Gallery on 21st.dev.
  const progress = useSpring(galleryProgress, {
    stiffness: 100,
    damping: 20,
    mass: 0.5,
    skipInitialAnimation: true,
  })
  const rotateY = useTransform(progress, [0.15, 1], [-45, -8]),
    rotateX = useTransform(progress, [0.15, 1], [25, 4])
  const rotateZ = useTransform(progress, [0.15, 1], [15, 2]),
    z = useTransform(progress, [0.15, 1], [-800, 0])
  const a = useTransform(progress, [0.15, 1], ['0%', '-40%']),
    b = useTransform(progress, [0.15, 1], ['-40%', '10%'])
  const d = useTransform(progress, [0.15, 1], ['-30%', '20%'])
  const width = useTransform(progress, [0, 0.15], ['91%', '100%']),
    radius = useTransform(progress, [0, 0.15], [32, 0])
  const columns = [a, b, a, d]
  const photo = photos[selected]
  function show(i: number) {
    setSelected(i)
    if (!dialog.current?.open) dialog.current?.showModal()
  }
  function step(delta: number) {
    setSelected((i) => (i + delta + photos.length) % photos.length)
  }
  useEffect(() => {
    const node = dialog.current
    if (!node) return
    let locked = false
    const lockScroll = (open: boolean) => {
      if (locked === open) return
      locked = open
      document.body.classList.toggle('modal-open', open)
      if (open) pageScroll.stop()
      else pageScroll.start()
    }
    const sync = () => lockScroll(node.open)
    const observer = new MutationObserver(sync)
    observer.observe(node, { attributes: true, attributeFilter: ['open'] })
    node.addEventListener('close', sync)
    return () => {
      observer.disconnect()
      node.removeEventListener('close', sync)
      lockScroll(false)
    }
  }, [])
  return (
    <section ref={track} className={embeddedProgress ? 'gallery gallery-embedded' : 'gallery'} id="media" aria-labelledby="media-title">
      <div className="gallery-pin">
        <div className="gallery-top wrap">
          <h2 id="media-title">Portofolio media</h2>
          <button type="button" className="text-link" onClick={() => show(0)}>
            Lihat semua karya <span aria-hidden="true">↗</span>
          </button>
        </div>
        <motion.div
          className="gallery-window"
          style={still ? undefined : { width, borderRadius: radius }}
        >
          <motion.div
            className="gallery-matrix"
            style={still ? undefined : { rotateX, rotateY, rotateZ, z }}
          >
            {columns.map((y, col) => {
              const original = featured.filter((_, index) => index % columns.length === col)
              const sequence = still
                ? original
                : [
                    ...original,
                    featured[(col + 2) % featured.length],
                    featured[(col + 7) % featured.length],
                    ...original,
                  ]
              return (
                <motion.div key={col} className="photo-strip" style={still ? undefined : { y }}>
                  {sequence.map((i, n) => (
                    <button
                      type="button"
                      key={n}
                      className="photo"
                      onClick={() => show(i)}
                      aria-label={'Buka karya ' + photos[i].title}
                      tabIndex={still ? 0 : -1}
                    >
                      <img
                        src={photos[i].src}
                        alt={photos[i].alt}
                        loading={near ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                      <span>{photos[i].title}</span>
                    </button>
                  ))}
                </motion.div>
              )
            })}
          </motion.div>
        </motion.div>
        <div className="gallery-foot wrap">
          <span>Publikasi, dokumentasi, dan desain</span>
          <span>{photos.length} karya</span>
        </div>
      </div>
      {createPortal(<dialog
        ref={dialog}
        className="lightbox"
        data-lenis-prevent=""
        aria-labelledby="photo-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault()
            step(-1)
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault()
            step(1)
          }
        }}
      >
        <div className="photo-dialog">
          <div className="lightbox-bar">
            <span>
              {selected + 1} / {photos.length}
            </span>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Tutup karya">
              Tutup ×
            </button>
          </div>
          <img className="lightbox-img" src={photo.src} alt={photo.alt} loading="lazy" />
          <div className="lightbox-meta" aria-live="polite">
            <div>
              <h3 id="photo-title">{photo.title}</h3>
              <p>{photo.caption}</p>
            </div>
            <div className="photo-step">
              <button type="button" onClick={() => step(-1)} aria-label="Karya sebelumnya">
                ←
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Karya berikutnya">
                →
              </button>
            </div>
          </div>
        </div>
      </dialog>, document.body)}
    </section>
  )
}
