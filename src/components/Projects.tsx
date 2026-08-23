import { useRef, useEffect, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Magnetic } from './ui'
import LaptopScene from './LaptopScene'
import img1 from '../assets/image-1.jpg'
import img2 from '../assets/image-2.jpg'
import img3 from '../assets/image-3.jpg'
import img4 from '../assets/image-4.png'

/* ------------------------------------------------------------------ *
 * Shared 3D stage — a perspective container whose children live at
 * different translateZ depths and parallax as the whole scene tilts
 * toward the cursor. Genuinely 3D and cheap (pure CSS transforms).
 * ------------------------------------------------------------------ */
function Stage({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 120, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), { stiffness: 120, damping: 18 })

  const onMove = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const reset = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={`relative flex items-center justify-center [perspective:1200px] ${className}`}
    >
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {children}
      </motion.div>
    </div>
  )
}

const depth = (z: number) => ({ transform: `translateZ(${z}px)`, transformStyle: 'preserve-3d' as const })

/* ----------------------------- Scene 1: Water Treatment Plant ----- */
function Tank({ h, level, tint }: { h: number; level: number; tint: string }) {
  return (
    <div className="relative" style={{ width: 74, height: h }}>
      {/* body */}
      <div
        className="absolute inset-0 overflow-hidden rounded-b-[10px] rounded-t-[36px] border border-white/15"
        style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.05), rgba(255,255,255,0.16), rgba(255,255,255,0.02))' }}
      >
        {/* water */}
        <motion.div
          initial={{ height: 0 }}
          whileInView={{ height: `${level}%` }}
          viewport={{ margin: '-8% 0px' }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 bottom-0"
          style={{ background: `linear-gradient(180deg, ${tint}cc, ${tint}88)` }}
        >
          <div className="absolute inset-x-0 top-0 h-1.5 bg-white/40" />
          {[0, 1, 2].map((b) => (
            <motion.span
              key={b}
              className="absolute bottom-2 h-1.5 w-1.5 rounded-full bg-white/60"
              style={{ left: `${20 + b * 25}%` }}
              animate={{ y: [-4, -h * 0.5], opacity: [0.7, 0] }}
              transition={{ duration: 2.4 + b * 0.4, repeat: Infinity, delay: b * 0.5 }}
            />
          ))}
        </motion.div>
      </div>
      {/* top ellipse cap */}
      <div className="absolute -top-2 left-0 h-5 w-full rounded-[50%] border border-white/20 bg-[#0d2140]" />
    </div>
  )
}

function WaterScene() {
  return (
    <Stage className="h-[340px] w-full">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={depth(-70)}>
        <div className="h-56 w-72 rounded-3xl bg-gradient-to-br from-[#0a48a5]/40 to-[#3fa7ff]/10 blur-md" />
      </div>

      {/* base slab */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2" style={depth(-10)}>
        <div className="h-4 w-80 rounded-full bg-[#0d2140] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.7)]" />
      </div>

      {/* tanks */}
      <div className="absolute bottom-12 left-1/2 flex -translate-x-1/2 items-end gap-6">
        <div style={depth(0)}><Tank h={150} level={55} tint="#61aef8" /></div>
        <div style={depth(28)}><Tank h={190} level={72} tint="#3fa7ff" /></div>
        <div style={depth(56)}><Tank h={130} level={88} tint="#98c2ff" /></div>
      </div>

      {/* pipe */}
      <div className="absolute bottom-[86px] left-1/2 h-2 w-40 -translate-x-1/2 rounded-full bg-white/25" style={depth(20)} />

      {/* floating labels */}
      {[
        { t: 'Sedimentation', x: '4%', y: '18%' },
        { t: 'Filtration', x: '60%', y: '8%' },
        { t: 'Clean Water', x: '68%', y: '64%' },
      ].map((l) => (
        <motion.span
          key={l.t}
          style={{ ...depth(90), left: l.x, top: l.y }}
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="glass absolute rounded-full px-3 py-1 text-[11px] font-medium text-white"
        >
          {l.t}
        </motion.span>
      ))}
    </Stage>
  )
}

/* ----------------------------- Scene 3: Creative media ------------ */
const MEDIA = [img1, img2, img3, img4]

function MediaScene() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const scrollProgress = useMotionValue(0)

  // The scroll position is only used to choose the next "valley" / slide.
  // Once a threshold is crossed, the presentation springs to the next slide
  // on its own instead of continuously following the scrollbar.
  const snapProgress = useTransform(scrollProgress, (v) => {
    const clamped = Math.min(Math.max(v, 0), 1)

    // Give the first image a longer, stable presentation window so img1
    // is already the active/clear image when the text reaches its position.
    // Each later slide is triggered after a discrete amount of scrolling.
    let slide = 0
    if (clamped >= 0.88) slide = 3
    else if (clamped >= 0.56) slide = 2
    else if (clamped >= 0.30) slide = 1

    return slide / (MEDIA.length - 1)
  })

  const presentation = useSpring(snapProgress, {
    stiffness: 180,
    damping: 24,
    mass: 0.9,
  })

  const images = MEDIA

  useEffect(() => {
    const onScroll = () => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const start = rect.top + window.scrollY
      const total = rect.height - window.innerHeight
      const scrolled = window.scrollY - start
      const v = total > 0 ? Math.min(Math.max(scrolled / total, 0), 1) : 0
      scrollProgress.set(v)
    }

    let raf = 0
    const loop = () => {
      onScroll()
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    window.addEventListener('resize', onScroll)
    window.addEventListener('orientationchange', onScroll)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('orientationchange', onScroll)
    }
  }, [scrollProgress])

  // Photos gather at the beginning. After the gather finishes, each scroll
  // threshold acts like a light push on a ball: the presentation springs into
  // the next stable slide and settles there. Blur remains part of each slide
  // transition, but it is not tied continuously to the user's scroll amount.
  const gather = useTransform(scrollProgress, [0, 0.08], [0, 1])

  const cards = images.map((src, i) => {
    const centerIndex = useTransform(presentation, (v) => v * (images.length - 1))
    const offset = useTransform(centerIndex, (c) => i - c)

    const targetX = useTransform(offset, (o) => o * -140)
    const targetY = useTransform(offset, (o) => Math.abs(o) * -8)
    const targetRotate = useTransform(offset, (o) => o * 8)
    const targetScale = useTransform(offset, (o) => 1 - Math.min(Math.abs(o) * 0.08, 0.45))
    const targetOpacity = useTransform(offset, (o) => 1 - Math.min(Math.abs(o) * 0.28, 0.9))
    const targetZ = useTransform(offset, (o) => Math.round(200 - Math.abs(o) * 80))

    const initialX = i % 2 === 0 ? -200 : 200

    const x = useTransform([targetX, gather], (vals) => {
      const tx = vals[0] as number
      const g = vals[1] as number
      return tx * g + initialX * (1 - g)
    })

    const y = useTransform([targetY, gather], (vals) => {
      const ty = vals[0] as number
      const g = vals[1] as number
      return ty * g + 60 * (1 - g)
    })

    const rotate = useTransform([targetRotate, gather], (vals) => {
      const tr = vals[0] as number
      const g = vals[1] as number
      return tr * g + (1 - g) * (i % 2 === 0 ? -12 : 12)
    })

    const scale = useTransform([targetScale, gather], (vals) => {
      const ts = vals[0] as number
      const g = vals[1] as number
      return ts * g + (1.0 + 0.12 * (1 - g))
    })

    const opacity = useTransform([targetOpacity, gather], (vals) => {
      const to = vals[0] as number
      const g = vals[1] as number
      const initialOpacity = i === 0 ? 1 : 0.45
      return to * g + initialOpacity * (1 - g)
    })

    // During a slide transition the active card becomes sharp while the
    // cards moving around it stay progressively blurred. Once settled,
    // the active image is always clear.
    const transitionBlur = useTransform(offset, (o) => Math.min(Math.abs(o) * 10, 18))
    const filter = useTransform([transitionBlur, gather], (vals) => {
      const b = vals[0] as number
      const g = vals[1] as number
      const initialBlur = i === 0 ? 2 : 10
      return `blur(${initialBlur * (1 - g) + b * g}px)`
    })

    const zIndex = useTransform(targetZ, (z) => z)

    return (
      <motion.div
        key={i}
        style={{ x, y, rotate, scale, opacity, filter, zIndex } as any}
        className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 h-[340px] w-[280px] overflow-hidden rounded-3xl border border-white/12 bg-[#071428] shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)]"
      >
        <img
          src={src}
          alt={`Creative media ${i + 1}`}
          loading="eager"
          fetchPriority={i === 0 ? 'high' : 'auto'}
          decoding={i === 0 ? 'sync' : 'async'}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08172c]/40 to-transparent" />
      </motion.div>
    )
  })

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="h-[360px] md:h-[300px]" />
      <div className="sticky top-24 md:top-28">
        <div className="w-full">
          <div className="relative h-[680px] md:h-[580px] w-full">
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="w-full flex items-center justify-center md:translate-x-20">
                <Stage className="h-[580px] w-full">{cards}</Stage>
              </div>

              <div className="w-full flex items-center md:translate-x-[400px]">
                <div className="relative w-full">
                  <motion.div
                    style={{
                      opacity: 1,
                      translateX: '0px',
                    }}
                    className="absolute left-0 right-auto top-1/2 -translate-y-1/2 z-50 w-[520px] max-w-[calc(100vw-3rem)]"
                  >
                    <div className="mb-3 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-[#3fa7ff]">
                      <span>Photography · Video</span>
                      <span className="h-1 w-1 rounded-full bg-[#3fa7ff]/60" />
                      <span className="text-[#c7d4ea]/60">2021 — Sekarang</span>
                    </div>

                    <h3 className="font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
                      Creative Media Portfolio
                    </h3>

                    <p className="mt-4 text-base leading-relaxed text-[#c7d4ea]">
                      Kumpulan karya selama menjadi media kreatif — fotografi sinematik, color grading, dan editing video yang menonjolkan permainan cahaya dan komposisi.
                    </p>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="h-[340px] md:h-[720px]" />

      <div className="block md:hidden mt-6">
        <div className="flex flex-col gap-4">
          {images.map((src, i) => (
            <div key={i} className="h-56 w-full overflow-hidden rounded-2xl border border-white/12">
              <img
                src={src}
                alt={`Creative media ${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* NPK scroll timeline. The laptop and text use the same four chapters.
 * 1. entrance → 2. open/hero → 3. close → 4. exit
 */
const NPK_SCENE = {
  entrance: 2.0,
  openHero: 1.9,
  close: 1.0,
  exit: 1.0,
} as const

const NPK_TOTAL =
  NPK_SCENE.entrance +
  NPK_SCENE.openHero +
  NPK_SCENE.close +
  NPK_SCENE.exit

const NPK_P1 = NPK_SCENE.entrance / NPK_TOTAL
const NPK_P2 = (NPK_SCENE.entrance + NPK_SCENE.openHero) / NPK_TOTAL
const NPK_P3 =
  (NPK_SCENE.entrance + NPK_SCENE.openHero + NPK_SCENE.close) / NPK_TOTAL

/* ----------------------------- Data + layout --------------------- */
type Project = {
  scene: ReactNode
  title: string
  category: string
  year: string
  desc: string
  tags: string[]
}

const PROJECTS: Project[] = [
  {
    scene: <div />,
    title: 'NPK Monitoring Dashboard',
    category: 'IoT · Instrumentation',
    year: '2025',
    desc: 'Dashboard real-time untuk memantau kadar Nitrogen, Fosfor, dan Kalium pada lahan, ditampilkan pada perangkat dalam mockup 3D dengan sensor live dan analitik hasil panen.',
    tags: ['IoT', 'Sensors', 'Data Viz'],
  },
  {
    scene: <WaterScene />,
    title: 'Water Treatment Plant',
    category: 'Engineering · 3D Design',
    year: '2025',
    desc: 'Perancangan sistem pengolahan air multi-tahap — dari sedimentasi hingga filtrasi — divisualisasikan dalam model 3D interaktif untuk memahami aliran dan kapasitas tiap tangki.',
    tags: ['Process Design', '3D Modeling', 'Water Systems'],
  },
  {
    scene: <MediaScene />,
    title: 'Creative Media Portfolio',
    category: 'Photography · Video',
    year: '2021 — Sekarang',
    desc: 'Kumpulan karya selama menjadi media kreatif — fotografi sinematik, color grading, dan editing video yang menonjolkan permainan cahaya dan komposisi.',
    tags: ['Photography', 'Color Grading', 'Video'],
  },
]

function ProjectInfo({
  p,
}: {
  p: Project
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ margin: '-12% 0px' }}
      transition={{
        duration: 0.7,
        delay: 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative z-30"
    >
      <div className="mb-3 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-[#3fa7ff]">
        <span>{p.category}</span>
        <span className="h-1 w-1 rounded-full bg-[#3fa7ff]/60" />
        <span className="text-[#c7d4ea]/60">{p.year}</span>
      </div>

      <h3 className="font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
        {p.title}
      </h3>

      <p className="mt-4 max-w-md text-base leading-relaxed text-[#c7d4ea]">
        {p.desc}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {p.tags.map((t) => (
          <span
            key={t}
            className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-[#c7d4ea]"
          >
            {t}
          </span>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        {['Visit', 'GitHub', 'Case Study'].map((b) => (
          <Magnetic key={b} strength={0.3}>
            <button className="rounded-full border border-white/12 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#3fa7ff]/60 hover:bg-[#2e7cf6]">
              {b}
            </button>
          </Magnetic>
        ))}
      </div>
    </motion.div>
  )
}

function NpkProjectRow({
  p,
}: {
  p: Project
}) {
  const containerRef =
    useRef<HTMLDivElement | null>(
      null,
    )

  const scrollProgress =
    useMotionValue(0)

  const presentation =
    useSpring(
      scrollProgress,
      {
        stiffness: 68,
        damping: 25,
        mass: 0.95,
      },
    )

  useEffect(() => {
    const update = () => {
      const el =
        containerRef.current

      if (!el) return

      const rect =
        el.getBoundingClientRect()

      const start =
        rect.top +
        window.scrollY

      const total =
        Math.max(
          rect.height -
            window.innerHeight,
          1,
        )

      const raw =
        (window.scrollY -
          start) /
        total

      scrollProgress.set(
        Math.min(
          Math.max(
            raw,
            0,
          ),
          1,
        ),
      )
    }

    let raf = 0

    const loop = () => {
      update()
      raf =
        requestAnimationFrame(
          loop,
        )
    }

    loop()

    window.addEventListener(
      'resize',
      update,
    )

    window.addEventListener(
      'orientationchange',
      update,
    )

    return () => {
      cancelAnimationFrame(
        raf,
      )

      window.removeEventListener(
        'resize',
        update,
      )

      window.removeEventListener(
        'orientationchange',
        update,
      )
    }
  }, [scrollProgress])

  /*
   * Text appears exactly after the laptop has arrived.
   * It stays fixed through OPEN → ZOOM → CLOSE.
   * Only the final exit stage lifts the text upward.
   */
  const textOpacity =
    useTransform(
      presentation,
      [0, 0.12, NPK_P1, NPK_P2, NPK_P3, 1],
      [0, 0.65, 1, 1, 1, 0],
    )

  const textY =
    useTransform(
      presentation,
      [0, 0.12, NPK_P1, NPK_P2, NPK_P3, 1],
      [40, 20, 0, 0, 0, -120],
    )

  const textBlur =
    useTransform(
      presentation,
      [0, 0.12, NPK_P1, NPK_P2, NPK_P3, 1],
      [8, 3, 0, 0, 0, 7],
    )

  const textFilter = useTransform(textBlur, (value) => `blur(${value}px)`)

  return (
    <section
      ref={containerRef}
      className="relative min-h-[3000px] overflow-visible md:min-h-[3200px]"
    >
      <div className="sticky top-16 h-[760px] w-full overflow-visible md:top-20 md:h-[800px]">
        <div className="absolute inset-0 overflow-visible">
          <div className="absolute inset-y-0 left-[-16%] right-[18%] overflow-visible md:left-[-14%] md:right-[16%]">
            <div className="absolute left-[-4%] top-1/2 h-[760px] w-[120%] -translate-y-1/2 overflow-visible md:left-[-8%] md:h-[800px] md:w-[125%]">
              <LaptopScene
                scrollProgress={
                  presentation
                }
              />
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 z-40">
          <div className="mx-auto grid h-full max-w-6xl grid-cols-1 items-center px-6 md:grid-cols-[1.12fr_0.88fr]">
            <div />

            <motion.div
              style={{
                opacity:
                  textOpacity,
                y: textY,
                filter: textFilter,
              }}
              className="pointer-events-auto max-w-xl pb-8 md:pb-0"
            >
              <div className="mb-3 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-[#3fa7ff]">
                <span>
                  {p.category}
                </span>

                <span className="h-1 w-1 rounded-full bg-[#3fa7ff]/60" />

                <span className="text-[#c7d4ea]/60">
                  {p.year}
                </span>
              </div>

              <h3 className="font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
                {p.title}
              </h3>

              <p className="mt-4 max-w-md text-base leading-relaxed text-[#c7d4ea]">
                {p.desc}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {p.tags.map(
                  (t) => (
                    <span
                      key={t}
                      className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-[#c7d4ea]"
                    >
                      {t}
                    </span>
                  ),
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {[
                  'Visit',
                  'GitHub',
                  'Case Study',
                ].map(
                  (b) => (
                    <Magnetic
                      key={b}
                      strength={0.3}
                    >
                      <button className="rounded-full border border-white/12 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#3fa7ff]/60 hover:bg-[#2e7cf6]">
                        {b}
                      </button>
                    </Magnetic>
                  ),
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ProjectRow({
  p,
  index,
}: {
  p: Project
  index: number
}) {
  if (
    index === 0 &&
    p.title === 'NPK Monitoring Dashboard'
  ) {
    return <NpkProjectRow p={p} />
  }

  const flipped = index % 2 === 1

  return (
    <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-14">
      <div className={flipped ? 'md:order-2' : ''}>
        {p.scene}
      </div>

      <div className={flipped ? 'md:order-1' : ''}>
        {p.title === 'Creative Media Portfolio' ? (
          <div />
        ) : (
          <ProjectInfo p={p} />
        )}
      </div>
    </div>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-28">
      <div className="mb-4 flex items-center gap-3 text-sm font-medium uppercase tracking-[0.25em] text-[#3fa7ff]">
        <span className="h-px w-10 bg-[#3fa7ff]/60" />
        Selected Work
      </div>
      <h2 className="mb-4 font-display text-4xl font-semibold text-white sm:text-5xl">Projects</h2>
      <p className="mb-16 max-w-md text-sm text-[#c7d4ea]/70">
        Hal-hal yang pernah saya lakukan
      </p>
      <div className="flex flex-col gap-28">
        {PROJECTS.map((p, i) => (
          <div key={p.title} className="contents">
            <ProjectRow p={p} index={i} />
          </div>
        ))}
      </div>
    </section>
  )
}