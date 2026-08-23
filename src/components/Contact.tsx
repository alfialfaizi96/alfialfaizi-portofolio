import { useState } from 'react'
import { motion } from 'framer-motion'
import avatar from '../assets/avatar.png'
import { Magnetic } from './ui'

const EMAIL = 'alfialfaizi96@gmail.com'

const SOCIALS = [
  { label: 'IG', d: 'M4 4h16v16H4zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM17 6.5h.01' },
  { label: 'IN', d: 'M6 9v9M6 6v.01M11 18v-5a2 2 0 0 1 4 0v5M11 12v6' },
  { label: 'GH', d: 'M9 19c-4 1.5-4-2.5-6-3m12 5v-3.5a3 3 0 0 0-.9-2.5c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.3-3.5 1.3a12 12 0 0 0-6.4 0C5.9 1.7 4.8 2 4.8 2a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 3.3 9c0 5 3 6.2 6 6.5a3 3 0 0 0-.8 2.3V21' },
]

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(EMAIL).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }

  return (
    <section id="contact" className="relative mx-auto max-w-6xl px-6 py-28">
      {/* background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2e7cf6] opacity-20 blur-[140px]" />

      {/* animated divider line */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ margin: '-10% 0px' }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="mb-16 h-px w-full origin-left bg-gradient-to-r from-[#3fa7ff]/70 via-white/20 to-transparent"
      />

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ margin: '-10% 0px' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="glass relative grid grid-cols-1 gap-10 rounded-3xl p-8 sm:p-12 md:grid-cols-[1fr_1.2fr]"
      >
        {/* identity card */}
        <div className="flex flex-col items-start gap-5">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-2xl border border-white/15 bg-[#0d2140]">
              <img src={avatar} alt="Alfi Al Faizi" className="h-full w-full object-cover" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold text-white">Alfi Al Faizi</h3>
              <p className="text-sm text-[#c7d4ea]/80">Engineering Physics · UGM</p>
            </div>
          </div>
          <p className="max-w-sm text-[#c7d4ea]">
            Open to internships, collaborations, and creative work. Let&rsquo;s build
            something that&rsquo;s both precise and beautiful.
          </p>
          <div className="flex gap-3">
            {SOCIALS.map((s) => (
              <Magnetic key={s.label} strength={0.4}>
                <button
                  aria-label={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-[#c7d4ea] transition-colors hover:border-[#3fa7ff]/60 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5">
                    <path d={s.d} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </Magnetic>
            ))}
          </div>
        </div>

        {/* details */}
        <div className="flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <Detail label="Location" value="Yogyakarta, Indonesia" />
            <Detail label="Phone" value="+62 822 7713 8394" />
            <button
              onClick={copy}
              data-hot
              className="group flex w-full items-center justify-between rounded-2xl border border-white/12 bg-white/5 px-5 py-4 text-left transition-colors hover:border-[#3fa7ff]/60"
            >
              <span>
                <span className="block text-xs uppercase tracking-[0.2em] text-[#c7d4ea]/60">
                  Email
                </span>
                <span className="mt-1 block text-lg text-white">{EMAIL}</span>
              </span>
              <span className="rounded-full bg-[#2e7cf6]/20 px-3 py-1.5 text-xs font-semibold text-[#98c2ff] transition-colors group-hover:bg-[#2e7cf6] group-hover:text-white">
                {copied ? 'Copied!' : 'Copy'}
              </span>
            </button>
          </div>

          <Magnetic strength={0.3}>
            <a
              href={`mailto:${EMAIL}`}
              className="block rounded-full bg-gradient-to-r from-[#2e7cf6] to-[#3fa7ff] px-8 py-4 text-center text-sm font-semibold text-white shadow-[0_10px_35px_-8px_rgba(46,124,246,0.7)]"
            >
              Send a message
            </a>
          </Magnetic>
        </div>
      </motion.div>

      <p className="mt-12 text-center text-sm text-[#c7d4ea]/50">
        © {new Date().getFullYear()} Alfi Al Faizi — Designed &amp; built with care.
      </p>
    </section>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/12 bg-white/5 px-5 py-4">
      <span className="block text-xs uppercase tracking-[0.2em] text-[#c7d4ea]/60">{label}</span>
      <span className="mt-1 block text-lg text-white">{value}</span>
    </div>
  )
}
