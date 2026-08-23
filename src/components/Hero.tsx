import { useEffect } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import portrait from '../assets/hero-portrait.png'
import { Magnetic } from './ui'

export default function Hero() {
  // Mouse position drives a subtle 3D tilt (max ~5deg) and photo parallax.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), { stiffness: 120, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 120, damping: 18 })
  const px = useSpring(useTransform(mx, [-0.5, 0.5], [-18, 18]), { stiffness: 90, damping: 20 })
  const py = useSpring(useTransform(my, [-0.5, 0.5], [-12, 12]), { stiffness: 90, damping: 20 })

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    const onMove = (e: MouseEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [mx, my])

  return (
    <section
      id="about"
      className="relative mx-auto grid min-h-screen max-w-7xl grid-cols-1 items-center gap-8 px-6 pt-32 pb-20 md:grid-cols-[1.05fr_0.95fr] md:pt-24"
    >
      {/* Left — intro copy */}
      <div className="relative z-10 order-2 md:order-1">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#3fa7ff]/30 bg-[#3fa7ff]/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[#98c2ff]"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#3fa7ff]" />
          Available for opportunities
        </motion.p>

        <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
          <motion.span
            initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.4, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="block"
          >
            Alfi Al Faizi
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.55, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="block bg-gradient-to-r from-[#61aef8] via-[#3fa7ff] to-[#98b9e0] bg-clip-text text-transparent"
          >
            Engineering & Design
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.8 }}
          className="mt-6 max-w-md text-lg leading-relaxed text-[#c7d4ea]"
        >
          Engineering Physics student at Universitas Gadjah Mada, blending control
          systems and AI with a photographer&rsquo;s eye for light and composition.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <Magnetic strength={0.35}>
            <a
              href="#projects"
              className="group relative overflow-hidden rounded-full bg-gradient-to-r from-[#2e7cf6] to-[#3fa7ff] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_35px_-8px_rgba(46,124,246,0.7)]"
            >
              <span className="relative z-10">View Work</span>
              
            </a>
          </Magnetic>
          <Magnetic strength={0.35}>
            <a
              href="#contact"
              className="rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#3fa7ff]/60 hover:bg-white/5"
            >
              Get in touch
            </a>
          </Magnetic>
        </motion.div>
      </div>

      {/* Right — portrait with rim glow + breathing + mouse parallax */}
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d', perspective: 1000 }}
        className="relative order-1 flex justify-center md:order-2"
      >
        <motion.div
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative"
        >
          {/* rear glow */}
          <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2e7cf6] opacity-40 blur-[90px]" />
          <div className="absolute left-1/2 top-[60%] h-[260px] w-[300px] -translate-x-1/2 rounded-full bg-[#3fa7ff] opacity-30 blur-[70px]" />
          <motion.img
            style={{ x: px, y: py }}
            src={portrait}
            alt="Alfi Al Faizi holding a camera"
            className="relative z-10 max-h-[560px] w-auto object-contain drop-shadow-[0_25px_60px_rgba(0,0,0,0.55)]"
          />
        </motion.div>
      </motion.div>

      {/* scroll hint */}
      <motion.div
        animate={{ y: [0, 8, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-[#c7d4ea]/60"
      >
        Scroll
      </motion.div>
    </section>
  )
}
