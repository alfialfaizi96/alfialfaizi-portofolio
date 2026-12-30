import { useEffect, useRef } from 'react'
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildStudy } from './studies'

export default function StudyCanvas({
  index,
  angle,
  onReady,
}: {
  index: number
  angle: number
  onReady: (ready: boolean) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const paint = useRef<(i: number, a: number) => void>(() => {})
  const latest = useRef({ index, angle })
  useEffect(() => {
    latest.current = { index, angle }
    paint.current(index, angle)
  }, [index, angle])
  useEffect(() => {
    const el = host.current
    if (!el) return
    let r: T.WebGLRenderer
    try {
      r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      onReady(false)
      return
    }
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    r.setClearColor(0, 0)
    r.toneMapping = T.ACESFilmicToneMapping
    r.toneMappingExposure = 1.03
    el.appendChild(r.domElement)
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(33, 1, 0.05, 60)
    const room = new RoomEnvironment(),
      pm = new T.PMREMGenerator(r),
      env = pm.fromScene(room, 0.04)
    room.dispose()
    pm.dispose()
    scene.environment = env.texture
    const key = new T.DirectionalLight(0xfff1d7, 1.8)
    key.position.set(-3, 5, 6)
    scene.add(key)
    const rim = new T.DirectionalLight(0xa5dcff, 1.55)
    rim.position.set(5, 3, -4)
    scene.add(rim)
    scene.add(new T.HemisphereLight(0xb4daed, 0x638396, 1))
    let current = -1,
      model: ReturnType<typeof buildStudy> | undefined,
      frame = 0,
      lost = false
    function render() {
      frame = 0
      if (lost) return
      const { index: i, angle: a } = latest.current
      if (i !== current) {
        if (model) {
          scene.remove(model.root)
          model.dispose()
        }
        model = buildStudy(i)
        scene.add(model.root)
        current = i
      }
      const w = Math.max(1, el!.clientWidth),
        h = Math.max(1, el!.clientHeight)
      camera.aspect = w / h
      const distance = Math.max(i === 2 ? 8.5 : 5.9, 5.0 / camera.aspect),
        azimuth = 0.62 + (a * Math.PI) / 180
      camera.position.set(
        Math.sin(azimuth) * distance,
        distance * 0.48,
        Math.cos(azimuth) * distance,
      )
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
      r.setSize(w, h, false)
      r.render(scene, camera)
      onReady(true)
    }
    const queue = () => {
      if (!frame && !lost) frame = requestAnimationFrame(render)
    }
    function loss(e: Event) {
      e.preventDefault()
      lost = true
      onReady(false)
    }
    function restore() {
      lost = false
      queue()
    }
    r.domElement.addEventListener('webglcontextlost', loss)
    r.domElement.addEventListener('webglcontextrestored', restore)
    paint.current = queue
    const obs = new ResizeObserver(queue)
    obs.observe(el)
    queue()
    return () => {
      cancelAnimationFrame(frame)
      obs.disconnect()
      paint.current = () => {}
      r.domElement.removeEventListener('webglcontextlost', loss)
      r.domElement.removeEventListener('webglcontextrestored', restore)
      model?.dispose()
      env.dispose()
      r.dispose()
      r.domElement.remove()
    }
  }, [onReady])
  return <div className="study-canvas" ref={host} aria-hidden="true" />
}
