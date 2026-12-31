import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { MotionValue } from 'framer-motion'
import { desktopPreview } from '../desktop-preview'

const url = new URL('../assets/3d model/screen-Dashboard.glb', import.meta.url).href
const DEG = Math.PI / 360
const CLOSED_LID = 200 * DEG
const CAMERA_Z = 5.55

function release(root: THREE.Object3D) {
  const textures = new Set<THREE.Texture>()
  const materials = new Set<THREE.Material>()
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return
    node.geometry.dispose()
    for (const material of Array.isArray(node.material) ? node.material : [node.material])
      materials.add(material)
  })
  for (const material of materials) {
    for (const value of Object.values(material))
      if (value instanceof THREE.Texture) textures.add(value)
    material.dispose()
  }
  for (const texture of textures) texture.dispose()
}


export default function Laptop({ onReady, opening, zoom }: { onReady: (ready: boolean) => void; opening: MotionValue<number>; zoom: MotionValue<number> }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current
    if (!el) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !desktopPreview })
    } catch {
      onReady(false)
      return
    }
    el.appendChild(renderer.domElement)
    renderer.setClearColor(0, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const stage = el.parentElement!
    const scene = new THREE.Scene()
    scene.add(new THREE.AmbientLight(0xffffff, 1.35))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(3, 5, 5)
    const fill = new THREE.DirectionalLight(0xffffff, 0.8)
    fill.position.set(-4, 2, 1)
    scene.add(key, fill)

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
    camera.position.set(0, 2.4, CAMERA_Z)
    camera.lookAt(0, 0, 0)
    const pose = new THREE.Group()
    scene.add(pose)

    let model: THREE.Object3D | undefined
    let display: THREE.Mesh | undefined
    let hinge: THREE.Object3D | undefined
    let openAngle = 0
    let uprightOffset = 0
    let fittedWidth = 0
    let fittedHeight = 0
    const openCenter = new THREE.Vector3()
    const openBounds = new THREE.Box3()
    const screenCenter = new THREE.Vector3()
    const screenBounds = new THREE.Box2()
    const projectedCorner = new THREE.Vector2()
    const screenCorner = new THREE.Vector3()
    let screenLayout = ''
    let fitDirty = true
    let screenTexture: THREE.CanvasTexture | undefined
    let screenMaterial: THREE.MeshBasicMaterial | undefined
    let modelWidth = 1
    let restoreDisplay: (() => void) | undefined
    let sizeDirty = true
    let width = 1
    let height = 1
    let frame = 0
    let disposed = false
    let lost = false
    let drawn = false

    function measure() {
      if (!model || !display) return
      fitDirty = true
      camera.aspect = width / height
      const distance = Math.hypot(2.4, CAMERA_Z)
      const worldHeight = 2 * Math.tan(THREE.MathUtils.degToRad(35 / 2)) * distance
      const worldWidth = worldHeight * camera.aspect
      pose.scale.setScalar(Math.min(worldWidth * 0.42, worldHeight * 0.7) / modelWidth)
      camera.updateProjectionMatrix()
    }

    function paint() {
      frame = 0
      if (!model || !display || !hinge || disposed || lost || stage.dataset.mediaCover) return
      if (sizeDirty) {
        sizeDirty = false
        const maxPixelRatio = desktopPreview ? 1 : 1.35
        const pixelRatio = Math.min(window.devicePixelRatio || 1, maxPixelRatio, Math.sqrt(1_600_000 / (width * height)))
        if (pixelRatio !== renderer.getPixelRatio()) renderer.setPixelRatio(pixelRatio)
        renderer.setSize(width, height, false)
      }
      const opened = opening.get()
      const progress = zoom.get() * opened
      hinge.rotation.x = openAngle + CLOSED_LID * (1 - opened) + uprightOffset * opened
      const target = openCenter.clone().multiplyScalar(pose.scale.x * opened)
      const start = target.clone().add(new THREE.Vector3(0, 2.4 + .45 * opened, CAMERA_Z))
      display.localToWorld(screenCenter.copy(display.geometry.boundingBox!.getCenter(screenCorner)))
      const compact = width <= 760
      const screenWidth = compact ? .82 : .58
      const screenHeight = compact ? .30 : .69
      camera.fov = THREE.MathUtils.lerp(35, 17, progress)
      const frustumHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      const distance = pose.scale.x * Math.max(fittedHeight / screenHeight, fittedWidth / (screenWidth * camera.aspect)) /
        frustumHeight
      const lift = compact ? .18 : .24
      const scale = pose.scale.x
      // Center the full laptop above the text on compact screens.
      const projectHeight = (y: number, z: number) => {
        const depth = z * scale - screenCenter.z
        return (screenCenter.y - y * scale + lift * depth) / (frustumHeight * (distance - depth))
      }
      const top = projectHeight(openBounds.max.y, openBounds.min.z)
      const bottom = projectHeight(openBounds.min.y, openBounds.max.z)
      const screenY = compact ? .39 - (top + bottom) / 2 : .466
      const endTarget = screenCenter.clone().add(new THREE.Vector3(0, distance * lift, 0))
      const end = endTarget.clone().add(new THREE.Vector3(0, 0, distance))
      // Raise the camera to show more keyboard, then shift the view to keep the screen square.
      const offsetY = .5 - screenY + lift / frustumHeight
      camera.setViewOffset(width, height, width * (compact ? 0 : .127) * progress, height * offsetY * progress, width, height)
      camera.position.copy(start).lerp(end, progress)
      camera.lookAt(target.lerp(endTarget, progress))
      if (progress >= 1 && fitDirty) {
        fitDirty = false
        camera.updateMatrixWorld()
        screenBounds.makeEmpty()
        const positions = display.geometry.attributes.position
        for (let index = 0; index < positions.count; index++) {
          screenCorner.fromBufferAttribute(positions, index)
          screenCorner.applyMatrix4(display.matrixWorld).project(camera)
          screenBounds.expandByPoint(projectedCorner.set((screenCorner.x + 1) / 2, (1 - screenCorner.y) / 2))
        }
        const layout = [screenBounds.min.x, screenBounds.min.y,
          screenBounds.max.x - screenBounds.min.x, screenBounds.max.y - screenBounds.min.y]
          .map((value) => (value * 100).toFixed(3) + '%')
        if (layout.join() !== screenLayout) {
          screenLayout = layout.join()
          for (const [index, key] of ['left', 'top', 'width', 'height'].entries())
            stage.style.setProperty('--wtp-' + key, layout[index])
        }
      }
      // Hide the old frame under the live viewer so it cannot show through near the bezel.
      screenMaterial?.color.setHex(progress >= 1 && stage.dataset.wtpMode !== 'texture' ? 0x000000 : 0xffffff)
      renderer.render(scene, camera)
      if (!drawn) {
        drawn = true
        onReady(true)
      }
    }

    function queue() {
      if (!frame && !disposed && !lost && !stage.dataset.mediaCover) frame = requestAnimationFrame(paint)
    }
    const stopOpening = opening.on('change', queue)
    const stopZoom = zoom.on('change', queue)
    const screenMode = new MutationObserver(queue)
    screenMode.observe(stage, { attributes: true, attributeFilter: ['data-wtp-mode', 'data-media-cover'] })

    const resizeAndQueue = () => {
      width = Math.max(1, el.clientWidth)
      height = Math.max(1, el.clientHeight)
      sizeDirty = true
      measure()
      queue()
    }
    const resize = new ResizeObserver(resizeAndQueue)
    resize.observe(el)
    resizeAndQueue()

    function contextLost(event: Event) {
      event.preventDefault()
      lost = true
      onReady(false)
    }
    function contextRestored() {
      lost = false
      drawn = false
      sizeDirty = true
      queue()
    }
    renderer.domElement.addEventListener('webglcontextlost', contextLost)
    renderer.domElement.addEventListener('webglcontextrestored', contextRestored)

    new GLTFLoader().load(
      url,
      (gltf) => {
        if (disposed) {
          release(gltf.scene)
          return
        }
        model = gltf.scene
        hinge = model.getObjectByName('Hinge_Pivot')
        const screen =
          model.getObjectByName('Screen-Dashboard') || model.getObjectByName('ScreenDashboard')
        if (!hinge || !(screen instanceof THREE.Mesh)) {
          onReady(false)
          release(model)
          model = undefined
          return
        }
        display = screen
        openAngle = hinge.rotation.x
        hinge.rotation.x += CLOSED_LID
        const bounds = new THREE.Box3().setFromObject(model)
        modelWidth = Math.max(bounds.getSize(new THREE.Vector3()).x, 0.0001)
        model.position.sub(bounds.getCenter(new THREE.Vector3()))
        pose.add(model)
        hinge.rotation.x = openAngle
        display.geometry.computeBoundingBox()
        scene.updateMatrixWorld(true)
        const normals = display.geometry.attributes.normal
        const normal = new THREE.Vector3()
        for (let index = 0; index < normals.count; index++) {
          normal.add(screenCorner.fromBufferAttribute(normals, index))
        }
        normal.transformDirection(display.matrixWorld)
        if (normal.z < 0) normal.negate()
        uprightOffset = Math.atan2(normal.y, normal.z)
        hinge.rotation.x = openAngle + uprightOffset
        openBounds.setFromObject(model, true).getCenter(openCenter)
        const upright = new THREE.Box3().setFromObject(display, true)
        const screenSize = upright.getSize(new THREE.Vector3())
        fittedWidth = screenSize.x
        fittedHeight = screenSize.y
        hinge.rotation.x = openAngle + CLOSED_LID

        const dashboard = display.material
        const canvas = document.createElement('canvas')
        canvas.width = 800
        canvas.height = 500
        const ctx = canvas.getContext('2d')!
        const updateScreen = (event: Event) => {
          if (disposed || stage.dataset.wtpMode !== 'texture') return
          const source = (event as CustomEvent<HTMLCanvasElement>).detail
          ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
          if (screenTexture) screenTexture.needsUpdate = true
          queue()
        }
        window.addEventListener('wtp-frame', updateScreen)
        screenTexture = new THREE.CanvasTexture(canvas)
        screenTexture.colorSpace = THREE.SRGBColorSpace
        screenTexture.flipY = false
        screenTexture.generateMipmaps = false
        screenTexture.minFilter = THREE.LinearFilter
        const blank = new THREE.MeshBasicMaterial({ map: screenTexture, side: THREE.DoubleSide })
        screenMaterial = blank
        display.material = blank
        restoreDisplay = () => {
          window.removeEventListener('wtp-frame', updateScreen)
          display!.material = dashboard
          for (const material of Array.isArray(blank) ? blank : [blank]) material.dispose()
        }
        measure()
        queue()
      },
      undefined,
      () => {
        if (!disposed) onReady(false)
      },
    )

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      screenMode.disconnect()
      stopOpening()
      stopZoom()
      screenTexture?.dispose()
      renderer.domElement.removeEventListener('webglcontextlost', contextLost)
      renderer.domElement.removeEventListener('webglcontextrestored', contextRestored)
      restoreDisplay?.()
      if (model) release(model)
      renderer.dispose()
      if (desktopPreview) renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [onReady, opening, zoom])
  return <div className="laptop-canvas" ref={host} aria-hidden="true" />
}

