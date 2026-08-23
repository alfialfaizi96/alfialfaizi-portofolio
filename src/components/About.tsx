import { motion } from 'framer-motion'
import { RevealWords } from './ui'

const PARAGRAPH =
  'Undergraduate student in Engineering Physics at Universitas Gadjah Mada with a strong enthusiasm for continuous learning and self-development. I have a keen interest in artificial intelligence, energy, instrumentation and control systems, as well as creative fields such as photography and digital content editing — highly motivated to adapt, grow new skills, and contribute across technical and interdisciplinary environments.'

const STATS = [
  { value: 'UGM', label: 'Engineering Physics' },
  { value: '6+', label: 'Creative & technical skills' },
  { value: '2026', label: 'Expected focus' },
]

export default function About() {
  return (
      <section id="about-detail" className="mx-auto max-w-6xl px-6 py-28">
      <div className="mb-4 flex items-center gap-3 text-sm font-medium uppercase tracking-[0.25em] text-[#3fa7ff]">
        <span className="h-px w-10 bg-[#3fa7ff]/60" />
        About Me
      </div>
      <h2 className="mb-14 font-display text-4xl font-semibold text-white sm:text-5xl">About Me</h2>
      <h3 className="font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
        <RevealWords text="A curious mind at the seam of science and craft." />
      </h3>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ margin: '-15% 0px' }}
        transition={{ duration: 0.6 }}
        className="mt-8 max-w-3xl text-xl leading-relaxed text-[#c7d4ea]"
      >
        {PARAGRAPH.split(' ').map((w, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ margin: '-10% 0px' }}
            transition={{ duration: 0.5, delay: Math.min(i * 0.012, 0.9), ease: 'easeOut' }}
          >
            {w}&nbsp;
          </motion.span>
        ))}
      </motion.p>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ margin: '-10% 0px' }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="glass rounded-2xl p-6"
          >
            <div className="font-display text-3xl text-white">{s.value}</div>
            <div className="mt-1 text-sm text-[#c7d4ea]/80">{s.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
