import type { ReactElement } from 'react'
import { motion } from 'framer-motion'
import { TiltCard } from './ui'

type Skill = { name: string; level: number; icon: ReactElement; note: string }

const I = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6">
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SKILLS: Skill[] = [
  { name: 'Photography', level: 92, note: 'Portrait & Color Grading', icon: I('M4 8a2 2 0 0 1 2-2h1l1-2h6l1 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z') },
  { name: 'Video Editing', level: 92, note: 'Capcut & After Effect', icon: I('M4 5h16v14H4zM4 9h16M9 5v14M15 5v14M6.5 12l3 1.7v-3.4z') },
  { name: 'Design', level: 90, note: 'Figma & Illustrator', icon: I('M12 3l7 4v10l-7 4-7-4V7zM12 12l7-4M12 12v9M12 12L5 8') },
  { name: 'Coding', level: 70, note: 'Python & MATLAB', icon: I('M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14') },
  { name: 'Autodesk', level: 78, note: 'AutoCAD & Fusion', icon: I('M3 20h18M6 20V9l6-4 6 4v11M10 20v-5h4v5') },
  { name: 'Office', level: 90, note: 'Docs & analysis', icon: I('M6 3h9l3 3v15H6zM15 3v3h3M9 12h6M9 16h6M9 8h3') },
]

export default function Skills() {
  return (
    <section id="experience" className="mx-auto max-w-6xl px-6 py-28">
      <div className="mb-4 flex items-center gap-3 text-sm font-medium uppercase tracking-[0.25em] text-[#3fa7ff]">
        <span className="h-px w-10 bg-[#3fa7ff]/60" />
        Skills & Tools
      </div>
      <h2 className="mb-14 font-display text-4xl font-semibold text-white sm:text-5xl">
        Things I work with
      </h2>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map((s, i) => (
          <motion.div
            key={s.name}
            initial={{ opacity: 0, y: 40, rotate: -2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ margin: '-8% 0px' }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltCard className="group h-full">
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="glass h-full overflow-hidden rounded-2xl p-6 transition-shadow duration-300 group-hover:shadow-[0_25px_60px_-20px_rgba(46,124,246,0.6)]"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#2e7cf6]/30 to-[#3fa7ff]/10 text-[#98c2ff]">
                    {s.icon}
                  </div>
                  <span className="font-serif-4 text-2xl font-semibold text-white/90">
                    {s.level}%
                  </span>
                </div>
                <h3 className="font-serif-4 text-xl font-semibold text-white">{s.name}</h3>
                <p className="mt-1 text-sm text-[#c7d4ea]/70">{s.note}</p>
                <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${s.level}%` }}
                    viewport={{ margin: '-8% 0px' }}
                    transition={{ duration: 1, delay: 0.2 + i * 0.05, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[#2e7cf6] to-[#3fa7ff]"
                  />
                </div>
              </motion.div>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
