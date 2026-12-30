import { lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { projects } from '../data/portfolio'

const StudyCanvas = lazy(() => import('./StudyCanvas'))

function ShelfScene({
  project,
  sceneIndex,
  activeIndex,
  visible,
  progress,
}: {
  project: (typeof projects)[number]
  sceneIndex: number
  activeIndex: number
  visible: boolean
  progress: MotionValue<number>
}) {
  const [angle, setAngle] = useState(0)
  const [ready, setReady] = useState(false)
  const drag = useRef<{ x: number; a: number } | null>(null)
  const sceneY = useTransform(progress, [sceneIndex - .8, sceneIndex - .25, sceneIndex + .2, sceneIndex + .8], ['85%', '0%', '0%', '-85%'])
  const sceneOpacity = useTransform(progress, [sceneIndex - .8, sceneIndex - .45, sceneIndex + .4, sceneIndex + .8], [0, 1, 1, 0])
  const opacity = useTransform(progress, [sceneIndex - .3, sceneIndex, sceneIndex + .25, sceneIndex + .55], [0, 1, 1, 0])
  const filter = useTransform(progress, [sceneIndex - .3, sceneIndex, sceneIndex + .55], ['blur(14px)', 'blur(0px)', 'blur(14px)'])
  const copyY = useTransform(progress, [sceneIndex - .3, sceneIndex, sceneIndex + .55], [34, 0, -28])
  const active = activeIndex === sceneIndex
  return (
    <motion.section className="shelf-scene wrap" aria-label={project.title} inert={!active} style={{ y: sceneY, opacity: sceneOpacity }}>
      <div
        className="study-view"
        data-interactive={ready && active}
        onPointerDown={(event) => {
          if (!ready || !active || event.button !== 0) return
          drag.current = { x: event.clientX, a: angle }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (drag.current) setAngle(drag.current.a + (event.clientX - drag.current.x) * 0.5)
        }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
      >
        {!active || !ready ? <img className="study-poster" src={'/art/study-' + sceneIndex + '.webp'} alt="" /> : null}
        {visible && active && (
          <Suspense fallback={null}>
            <StudyCanvas index={sceneIndex} angle={angle} onReady={setReady} />
          </Suspense>
        )}
        <div className="turntable">
          <span>Ilustrasi 3D</span>
          {ready && active && (
            <div role="group" aria-label="Putar ilustrasi">
              <button type="button" aria-label="Putar ke kiri" onPointerDown={(event) => event.stopPropagation()} onClick={() => setAngle((value) => value - 25)}>↶</button>
              <button type="button" aria-label="Putar ke kanan" onPointerDown={(event) => event.stopPropagation()} onClick={() => setAngle((value) => value + 25)}>↷</button>
            </div>
          )}
        </div>
      </div>
      <motion.article className="study-copy" aria-live="polite" style={{ opacity, filter, y: copyY }}>
        <span className="subject">{project.field}</span>
        <h3>{project.title}</h3>
        <p>{project.text}</p>
        <p className="tools">{project.tools}</p>
        {project.image && (
          <a className="text-link" href={project.image} target="_blank" rel="noreferrer">
            {project.imageLabel}<span aria-hidden="true">↗</span>
          </a>
        )}
      </motion.article>
    </motion.section>
  )
}

export default function ProjectShelf({
  visible,
  index,
  progress,
  onSelect,
  media,
}: {
  visible: boolean
  index: number
  progress: MotionValue<number>
  onSelect: (index: number) => void
  media: ReactNode
}) {
  const tabsOpacity = useTransform(progress, [projects.length - .5, projects.length], [1, 0])
  const mediaY = useTransform(progress, [projects.length - .7, projects.length], ['100%', '0%'])
  const mediaOpacity = useTransform(progress, [projects.length - .7, projects.length - .2], [0, 1])

  return (
    <div className="shelf-viewport">
      <motion.div className="shelf-tabs wrap" style={{ opacity: tabsOpacity }} role="group" aria-label="Pilih proyek">
        {projects.map((project, i) => (
          <button
            key={project.short}
            type="button"
            aria-pressed={i === index}
            onClick={() => onSelect(i)}
          >
            {project.short}
          </button>
        ))}
      </motion.div>
      <div className="shelf-rail">
        {projects.map((project, i) => (
          <ShelfScene key={project.short} project={project} sceneIndex={i} activeIndex={index} visible={visible} progress={progress} />
        ))}
        <motion.div className="shelf-media" style={{ y: mediaY, opacity: mediaOpacity }}>{media}</motion.div>
      </div>
    </div>
  )
}
