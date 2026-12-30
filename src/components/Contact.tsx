import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { contact } from '../data/portfolio'

export default function Contact() {
  const target = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0),
    y = useMotionValue(0)
  const rx = useSpring(x, { stiffness: 190, damping: 22 }),
    ry = useSpring(y, { stiffness: 190, damping: 22 })
  const still = useReducedMotion()
  function illuminate(clientX: number, clientY: number) {
    const node = target.current
    if (!node || still) return
    const r = node.getBoundingClientRect()
    const u = Math.min(1, Math.max(0, (clientX - r.left) / r.width)),
      v = Math.min(1, Math.max(0, (clientY - r.top) / r.height))
    node.style.setProperty('--shadow-shift', (0.5 - u) * 24 + 'px')
    x.set((0.5 - v) * 32)
    y.set((u - 0.5) * 32)
    node.style.setProperty('--u', u * 100 + '%')
    node.style.setProperty('--v', v * 100 + '%')
  }
  function reset() {
    x.set(0)
    y.set(0)
    target.current?.style.removeProperty('--u')
    target.current?.style.removeProperty('--v')
    target.current?.style.removeProperty('--shadow-shift')
  }
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact-layout">
        <div className="contact-copy">
          <h2 id="contact-title">Contact</h2>
          <p>Untuk kolaborasi di bidang teknik, desain, atau dokumentasi visual, hubungi saya.</p>
        </div>
        <div
          ref={target}
          className="card-space"
          onPointerMove={(e) => illuminate(e.clientX, e.clientY)}
          onPointerDown={(e) => illuminate(e.clientX, e.clientY)}
          onPointerUp={(e) => {
            if (e.pointerType === 'touch') reset()
          }}
          onPointerCancel={reset}
          onPointerLeave={reset}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) reset()
          }}
          onFocus={(e) => {
            const r = e.target.getBoundingClientRect()
            illuminate(r.left + r.width / 2, r.top + r.height / 2)
          }}
        >
          <motion.address
            className="holo-card"
            style={still ? undefined : { rotateX: rx, rotateY: ry }}
          >
            <div className="foil" aria-hidden="true" />
            <div className="guilloche" aria-hidden="true" />
            <span className="card-location">Sleman, Yogyakarta</span>
            <div className="card-title">
              <strong>Alfi Al Faizi</strong>
              <span>Teknik Fisika · Desain & Media</span>
            </div>
            <div className="card-links">
              <a href={'mailto:' + contact.email}>
                {contact.email}
                <span>↗</span>
              </a>
              <a href={contact.phoneHref}>
                {contact.phone}
                <span>↗</span>
              </a>
              <a href={contact.linkedIn} target="_blank" rel="noreferrer">
                LinkedIn<span>↗</span>
              </a>
            </div>
          </motion.address>
        </div>
      </div>
      <footer className="wrap">
        <span>Alfi Al Faizi</span>
        <a href="#about">Kembali ke atas ↑</a>
      </footer>
    </section>
  )
}
