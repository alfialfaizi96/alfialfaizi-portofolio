import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'

const ITEMS = [
  {
    year: '2024 — Sekarang',
    title: 'Universitas Gadjah Mada',
    place: 'Program Studi: Teknik Fisika',
    desc: 'Mendalami instrumentasi, sistem kendali, energi, dan penerapan AI dalam rekayasa.',
  },
  {
    year: '2021 — 2024',
    title: 'SMA Labschool Unsyiah Banda Aceh',
    place: 'Jurusan: MIPA',
    desc: 'Jurusan Matematika dan Ilmu Pengetahuan Alam dengan minat pada fisika, komputasi, dan seni visual.',
  },
]

export default function Education() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 70%', 'end 60%'],
  })
  const height = useSpring(useTransform(scrollYProgress, [0, 1], ['0%', '100%']), {
    stiffness: 80,
    damping: 24,
  })

  return (
    <section id="education" className="mx-auto max-w-4xl px-6 py-28">
      <div className="mb-4 flex items-center gap-3 text-sm font-medium uppercase tracking-[0.25em] text-[#3fa7ff]">
        <span className="h-px w-10 bg-[#3fa7ff]/60" />
        Journey
      </div>
      <h2 className="mb-16 font-display text-4xl font-semibold text-white sm:text-5xl">
        Education
      </h2>

      <div ref={ref} className="relative pl-10">
        {/* track */}
        <div className="absolute left-[7px] top-2 h-full w-[2px] bg-white/10" />
        {/* growing line */}
        <motion.div
          style={{ height }}
          className="absolute left-[7px] top-2 w-[2px] bg-gradient-to-b from-[#2e7cf6] to-[#3fa7ff] shadow-[0_0_12px_rgba(63,167,255,0.8)]"
        />

        <div className="flex flex-col gap-14">
          {ITEMS.map((it, i) => (
            <div key={it.title} className="relative">
              {/* node */}
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ margin: '-20% 0px' }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="absolute -left-[38px] top-1.5 h-4 w-4 rounded-full border-2 border-[#3fa7ff] bg-[#08172c] shadow-[0_0_16px_rgba(63,167,255,0.9)]"
              >
                <span className="absolute inset-1 rounded-full bg-[#3fa7ff]" />
              </motion.span>

              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ margin: '-15% 0px' }}
                transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="glass rounded-2xl p-6"
              >
                <span className="font-serif-4 text-sm font-semibold uppercase tracking-wide text-[#98c2ff]">
                  {it.year}
                </span>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">{it.title}</h3>
                <p className="mt-1 text-sm font-medium text-[#c7d4ea]">{it.place}</p>
                <p className="mt-3 text-base leading-relaxed text-[#c7d4ea]/80">{it.desc}</p>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
