import { useRef } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { desktopPreview } from '../desktop-preview'

export default function About() {
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const reducedMotion = useReducedMotion()
  const still = desktopPreview || reducedMotion
  const inView = useInView(section, { initial: true })
  // Parallax Scrolling by Osmo. Each depth plane follows the same native scroll.
  const distant = useTransform(scrollYProgress, [0, 1], ['0%', '7%'])
  const middle = useTransform(scrollYProgress, [0, 1], ['0%', '-10%'])
  const approach = useTransform(scrollYProgress, [0, 1], [1, 1.12])
  const near = useTransform(scrollYProgress, [0, 1], ['0%', '-26%'])
  const fog = useTransform(scrollYProgress, [0, 1], ['0%', '-17%'])
  const title = useTransform(scrollYProgress, [0, 1], ['0%', '-5%'])
  return (
    <section className="hero-track" id="about" ref={section} aria-labelledby="hero-name">
      <div className="hero" data-swimming={inView && !desktopPreview}>
        <motion.div aria-hidden="true" className="sky" style={{ y: still ? 0 : distant }} />
        <motion.div
          aria-hidden="true"
          className="jelly-plane deep"
          style={{ y: still ? 0 : distant }}
        >
          <img src="/art/jellyfish.webp" alt="" />
        </motion.div>
        <motion.div aria-hidden="true" className="jelly-plane close" style={{ y: still ? 0 : near }}>
          <img src="/art/jellyfish.webp" alt="" />
        </motion.div>
        <motion.div className="hero-type" style={{ y: still ? 0 : title }}>
          <h1 id="hero-name">Alfi Al Faizi</h1>
          <p className="discipline engineering">Engineering</p>
          <p className="discipline design">Design</p>
        </motion.div>
        <motion.div
          aria-hidden="true"
          className="jelly-plane main-jelly"
          style={{ y: still ? 0 : middle, scale: still ? 1 : approach }}
        >
          <img src="/art/jellyfish.webp" alt="" fetchPriority="high" />
        </motion.div>
        <motion.div className="mist" aria-hidden="true" style={{ y: still ? 0 : fog }}>
          <img src="/art/cloud-a.webp" alt="" />
          <img src="/art/cloud-b.webp" alt="" />
          <img src="/art/cloud-c.webp" alt="" />
        </motion.div>
        <div className="intro">
          <p>
            Saya Alfi, mahasiswa Teknik Fisika di Universitas Gadjah Mada. Saya merancang instrumen,
            membangun antarmuka, dan mendokumentasikan cerita di balik kerja tim.
          </p>
          <a className="down-link" href="#experience" aria-label="Lanjut ke Experience">
            ↓
          </a>
        </div>
      </div>
    </section>
  )
}
