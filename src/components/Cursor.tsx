import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

// Custom cursor: a small dot that tracks precisely plus a soft glow ring that
// lags behind with spring physics and swells over interactive elements.
export default function Cursor() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 250, damping: 28, mass: 0.6 })
  const ringY = useSpring(y, { stiffness: 250, damping: 28, mass: 0.6 })
  const [hot, setHot] = useState(false)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    setEnabled(true)

    const move = (e: MouseEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const el = e.target as HTMLElement
      setHot(!!el.closest('a, button, [data-hot]'))
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [x, y])

  if (!enabled) return null

  return (
    <>
      <motion.div
        style={{ x, y }}
        className="pointer-events-none fixed left-0 top-0 z-[999] -ml-1 -mt-1 h-2 w-2 rounded-full bg-white mix-blend-difference"
      />
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{ scale: hot ? 1.8 : 1, opacity: hot ? 0.9 : 0.5 }}
        transition={{ duration: 0.2 }}
        className="pointer-events-none fixed left-0 top-0 z-[998] -ml-5 -mt-5 h-10 w-10 rounded-full border border-[#3fa7ff]"
      />
      <motion.div
        style={{ x: ringX, y: ringY }}
        className="pointer-events-none fixed left-0 top-0 z-[997] -ml-40 -mt-40 h-80 w-80 rounded-full bg-[#2e7cf6] opacity-[0.07] blur-3xl"
      />
    </>
  )
}
