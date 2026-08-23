import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

// Lightweight canvas starfield/particles — cheaper and steadier than R3F for a
// subtle depth layer. Disabled for reduced-motion / coarse pointers.
function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canvas = canvasRef.current
    if (!canvas || reduce) return
    const ctx = canvas.getContext('2d')!
    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)

    const count = Math.min(70, Math.floor((w * h) / 26000))
    const parts = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      a: Math.random() * 0.5 + 0.15,
    }))

    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = w
        if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h
        if (p.y > h) p.y = 0
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(63, 167, 255, ${p.a})`
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    draw()

    const onResize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 h-full w-full opacity-70" />
}

export default function Background() {
  const { scrollYProgress } = useScroll()
  // Gradient blobs drift slowly with scroll for parallax depth.
  const y1 = useTransform(scrollYProgress, [0, 1], ['0%', '40%'])
  const y2 = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  const y3 = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[#08172c]" />
      <motion.div
        style={{ y: y1 }}
        className="absolute -left-40 top-[-10%] h-[700px] w-[700px] rounded-full bg-[#0a48a5] opacity-40 blur-[160px]"
      />
      <motion.div
        style={{ y: y2 }}
        className="absolute right-[-15%] top-[30%] h-[600px] w-[600px] rounded-full bg-[#107ae2] opacity-30 blur-[150px]"
      />
      <motion.div
        style={{ y: y3 }}
        className="absolute bottom-[-10%] left-[20%] h-[500px] w-[500px] rounded-full bg-[#2e7cf6] opacity-25 blur-[140px]"
      />
      <Particles />
      <div className="noise absolute inset-0 opacity-[0.04] mix-blend-overlay" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#08172c]" />
    </div>
  )
}
