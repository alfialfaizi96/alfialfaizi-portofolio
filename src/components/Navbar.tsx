import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Magnetic } from './ui'

const LINKS = [
  { id: 'about', label: 'About Me' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

export default function Navbar() {
  const [active, setActive] = useState('about')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    LINKS.forEach((l) => {
      const el = document.getElementById(l.id)
      if (el) obs.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      obs.disconnect()
    }
  }, [])

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed left-1/2 top-4 z-[900] -translate-x-1/2"
    >
      <motion.div
        animate={{
          scale: scrolled ? 0.94 : 1,
          backgroundColor: scrolled ? 'rgba(10,33,64,0.55)' : 'rgba(10,72,165,0.15)',
        }}
        transition={{ duration: 0.4 }}
        className="glass flex items-center gap-1 rounded-full px-2 py-2 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.6)]"
      >
        {LINKS.map((l) => (
          <Magnetic key={l.id} strength={0.25}>
            <a
              href={`#${l.id}`}
              className="relative block rounded-full px-4 py-2 text-sm font-medium text-[#c7d4ea] transition-colors hover:text-white sm:px-5"
            >
              {active === l.id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#2e7cf6]/80 to-[#3fa7ff]/70"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className={`relative z-10 ${active === l.id ? 'text-white' : ''}`}>
                {l.label}
              </span>
            </a>
          </Magnetic>
        ))}
      </motion.div>
    </motion.nav>
  )
}
