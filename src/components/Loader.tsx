import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export default function Loader() {
  const [done, setDone] = useState(false)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1400)
      // ease-out
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setTimeout(() => setDone(true), 350)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-[#08172c]"
        >
          <motion.span
            className="font-display text-2xl font-semibold text-white"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Alfi Al Faizi
          </motion.span>
          <div className="mt-6 h-px w-56 overflow-hidden bg-white/10">
            <motion.div
              className="h-full bg-gradient-to-r from-[#2e7cf6] to-[#3fa7ff]"
              style={{ width: `${count}%` }}
            />
          </div>
          <span className="mt-4 font-serif-4 text-sm tabular-nums text-[#c7d4ea]/70">
            {count}%
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
