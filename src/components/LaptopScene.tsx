import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const MODEL_URL = new URL('../assets/screen-Dashboard.glb', import.meta.url).href

const DEG = Math.PI / 360
const CLOSED_LID = 200 * DEG
const OPEN_LID = 20 * DEG

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

const smootherstep = (value: number) => {
  const t = clamp01(value)
  return t * t * t * (t * (t * 6 - 15) + 10)
}

const easeOutCubic = (value: number) => 1 - Math.pow(1 - clamp01(value), 3)

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function quadraticBezier(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  t: number,
) {
  const u = 1 - t

  return new THREE.Vector3(
    u * u * a.x + 2 * u * t * b.x + t * t * c.x,
    u * u * a.y + 2 * u * t * b.y + t * t * c.y,
    u * u * a.z + 2 * u * t * b.z + t * t * c.z,
  )
}

/*
 * ------------------------------------------------------------------
 * EASY WEB-LIKE POSITION / SIZE CONTROLS
 *
 * x / y are expressed like CSS viewport coordinates:
 *   x = 0vw   -> left edge
 *   x = 50vw  -> screen center
 *   x = 100vw -> right edge
 *
 * y is also expressed in vw so every scene can be edited with the
 * same unit. It behaves like a screen coordinate:
 *   y = 0vw   -> top
 *   y = 50vw  -> center
 *   y = 100vw -> bottom
 *
 * size is the desired visible laptop width in vw.
 *
 * These values are intentionally centralized so you only need to edit
 * this section when tuning the laptop composition.
 * ------------------------------------------------------------------
 */
const LAPTOP_LAYOUT = {
  scene1: {
    start: { x: 100, y: 40, z: -1.5, size: 1 },
    control: { x: 70, y: 35, z: -0.45 },
    settle: { x: 40, y: 50, z: 0.0, size: 38 },
  },

  scene2: {
    hero: { x: 40, y: 60, z: 0.30, size: 42 },
  },

  scene3: {
    hero: { x: 40, y: 60, z: 0.20, size: 42 },
  },

  scene4: {
    control: { x: 7, y: 33, z: -0.35 },
    end: { x: -20, y: 25, z: -1.4, size: 24 },
  },
} as const

type LayoutPoint = {
  x: number
  y: number
  z: number
}

function LaptopModel({
  scrollProgress,
}: {
  scrollProgress: MotionValue<number>
}) {
  const gltf = useLoader(GLTFLoader, MODEL_URL)
  const model = useMemo(() => gltf.scene.clone(true), [gltf.scene])
  const groupRef = useRef<THREE.Group>(null)

  const { camera, size: viewport } = useThree()
  const hingeRef = useRef<THREE.Object3D | null>(null)

  const currentPosition = useRef(new THREE.Vector3(2.75, 0.38, -1.35))
  const targetPosition = useRef(new THREE.Vector3())
  const targetQuaternion = useRef(new THREE.Quaternion())

  const currentScale = useRef(2.75)
  const targetScale = useRef(2.75)

  const initialHingeRotation = useRef(new THREE.Euler())
  const initialised = useRef(false)

  /*
   * Measure the source model once so "size: 42vw" means approximately
   * 42% of the visible browser width regardless of the GLB's native scale.
   */
  const modelBaseWidth = useMemo(() => {
    const box = new THREE.Box3().setFromObject(model)
    const dimensions = box.getSize(new THREE.Vector3())

    return Math.max(dimensions.x, 0.0001)
  }, [model])

  /*
   * Convert browser-style vw coordinates into the Three.js world space
   * visible at the current camera distance.
   */
  const visibleWorldWidth = (cameraZ: number) => {
    const perspectiveCamera = camera as THREE.PerspectiveCamera
    const fovRadians = THREE.MathUtils.degToRad(perspectiveCamera.fov)

    const visibleWorldHeight =
      2 * Math.tan(fovRadians / 2) * cameraZ

    const aspect =
      viewport.height > 0
        ? viewport.width / viewport.height
        : 1

    return visibleWorldHeight * aspect
  }

  const screenPosition = (
    point: LayoutPoint,
    cameraZ: number,
  ) => {
    const worldWidth = visibleWorldWidth(cameraZ)

    /*
     * CSS-like screen coordinates:
     * x=50vw is center.
     * y=50vw is center.
     */
    return new THREE.Vector3(
      ((point.x - 50) / 100) * worldWidth,
      ((50 - point.y) / 100) * worldWidth,
      point.z,
    )
  }

  const widthFromVw = (
    widthVw: number,
    cameraZ: number,
  ) => {
    const worldWidth = visibleWorldWidth(cameraZ)

    return (widthVw / 100) * worldWidth
  }

  const scaleFromVw = (
    widthVw: number,
    cameraZ: number,
  ) => {
    const desiredWorldWidth =
      widthFromVw(widthVw, cameraZ)

    return desiredWorldWidth / modelBaseWidth
  }

  const entranceStart = useMemo(
    () =>
      new THREE.Vector3(
        2.85,
        0.5,
        -1.5,
      ),
    [],
  )

  const entranceControl = useMemo(
    () =>
      new THREE.Vector3(
        0.95,
        1.1,
        -0.15,
      ),
    [],
  )

  const exitStart = useMemo(
    () =>
      new THREE.Vector3(
        0.0,
        0.0,
        0.0,
      ),
    [],
  )

  useEffect(() => {
    const hinge =
      model.getObjectByName(
        'Hinge_Pivot',
      )

    if (!hinge) {
      console.warn(
        'LaptopScene: Hinge_Pivot was not found in screen-Dashboard.glb',
      )
      return
    }

    hingeRef.current = hinge
    initialHingeRotation.current.copy(
      hinge.rotation,
    )

    initialised.current = true
  }, [model])

  useFrame((_, delta) => {
    const group = groupRef.current
    const hinge = hingeRef.current

    if (
      !group ||
      !hinge ||
      !initialised.current
    ) {
      return
    }

    const p = clamp01(
      scrollProgress.get(),
    )

    /*
     * Five scroll chapters:
     * 1) closed entrance
     * 2) open
     * 3) open / hero hold
     * 4) close
     * 5) closed exit
     *
     * These percentages are intentionally simple to tune.
     * Scene 3 is the dedicated OPEN → OPEN hero hold.
     */
    const entranceEndProgress = 0.24
    const openEndProgress = 0.46
    const holdEndProgress = 0.70
    const closeEndProgress = 0.84

    let lidAngle = CLOSED_LID
    let rotationY = 0
    let rotationZ = 0
    let position = targetPosition.current
    let scale = targetScale.current
    let cameraZ = 6.2

    /*
     * --------------------------------------------------------------
     * SCENE 1 — CLOSED ENTRANCE
     * --------------------------------------------------------------
     */
    if (p <= entranceEndProgress) {
      const t = smootherstep(p / entranceEndProgress)
      const travel = easeOutCubic(t)

      const start = screenPosition(
        LAPTOP_LAYOUT.scene1.start,
        cameraZ,
      )

      const control = screenPosition(
        LAPTOP_LAYOUT.scene1.control,
        cameraZ,
      )

      const settle = screenPosition(
        LAPTOP_LAYOUT.scene1.settle,
        cameraZ,
      )

      position = quadraticBezier(
        start,
        control,
        settle,
        t,
      )

      /* One controlled tumble only during the entrance. */
      rotationY = lerp(
        -34 * DEG,
        0,
        travel,
      )

      rotationZ = lerp(
        18 * DEG,
        0,
        travel,
      )

      const scene1Size = lerp(
        LAPTOP_LAYOUT.scene1.start.size,
        LAPTOP_LAYOUT.scene1.settle.size,
        travel,
      )

      scale = scaleFromVw(
        scene1Size,
        cameraZ,
      )

      cameraZ = lerp(
        6.2,
        6.05,
        travel,
      )
    }

    /*
     * --------------------------------------------------------------
     * SCENE 2 — CLOSED → OPEN
     * --------------------------------------------------------------
     */
    else if (p <= openEndProgress) {
      const t = smootherstep(
        (p - entranceEndProgress) /
          (openEndProgress - entranceEndProgress),
      )

      const hero = LAPTOP_LAYOUT.scene2.hero

      /* Move into the final hero position while opening. */
      position = screenPosition(
        hero,
        cameraZ,
      )

      /* Preserve the user's exact lid-angle values. */
      lidAngle = lerp(
        CLOSED_LID,
        OPEN_LID,
        t,
      )

      const heroSize = lerp(
        LAPTOP_LAYOUT.scene1.settle.size,
        LAPTOP_LAYOUT.scene2.hero.size,
        easeOutCubic(t),
      )

      cameraZ = lerp(
        6.05,
        5.55,
        easeOutCubic(t),
      )

      position = screenPosition(
        hero,
        cameraZ,
      )

      scale = scaleFromVw(
        heroSize,
        cameraZ,
      )

      /* A restrained product-shot presentation tilt only. */
      rotationY = lerp(
        0,
        -3.5 * DEG,
        t,
      )

      rotationZ = lerp(
        0,
        0.6 * DEG,
        t,
      )
    }

    /*
     * --------------------------------------------------------------
     * SCENE 3 — OPEN → OPEN / HERO HOLD
     * --------------------------------------------------------------
     * The laptop stays open, large, sharp and stationary here.
     * This is the dedicated Apple-style showcase window.
     */
    else if (p <= holdEndProgress) {
      const t = smootherstep(
        (p - openEndProgress) /
          (holdEndProgress - openEndProgress),
      )

      const hero = LAPTOP_LAYOUT.scene2.hero

      position = screenPosition(
        hero,
        5.55,
      )

      lidAngle = OPEN_LID

      scale = scaleFromVw(
        LAPTOP_LAYOUT.scene2.hero.size,
        5.55,
      )

      cameraZ = 5.55

      /* Keep the hero presentation stable; no autonomous animation. */
      rotationY = -3.5 * DEG
      rotationZ = 0.6 * DEG
    }

    /*
     * --------------------------------------------------------------
     * SCENE 4 — OPEN → CLOSED
     * --------------------------------------------------------------
     */
    else if (p <= closeEndProgress) {
      const t = smootherstep(
        (p - holdEndProgress) /
          (closeEndProgress - holdEndProgress),
      )

      const hero = LAPTOP_LAYOUT.scene3.hero

      cameraZ = lerp(
        5.55,
        5.9,
        easeOutCubic(t),
      )

      position = screenPosition(
        hero,
        cameraZ,
      )

      lidAngle = lerp(
        OPEN_LID,
        CLOSED_LID,
        t,
      )

      scale = scaleFromVw(
        LAPTOP_LAYOUT.scene3.hero.size,
        cameraZ,
      )

      rotationY = lerp(
        -3.5 * DEG,
        0,
        t,
      )

      rotationZ = lerp(
        0.6 * DEG,
        0,
        t,
      )
    }

    /*
     * --------------------------------------------------------------
     * SCENE 5 — CLOSED EXIT
     * --------------------------------------------------------------
     */
    else {
      const t = smootherstep(
        (p - closeEndProgress) /
          (1 - closeEndProgress),
      )

      const travel = easeOutCubic(t)

      const start = screenPosition(
        {
          x: LAPTOP_LAYOUT.scene3.hero.x,
          y: LAPTOP_LAYOUT.scene3.hero.y,
          z: LAPTOP_LAYOUT.scene3.hero.z,
        },
        cameraZ,
      )

      const control = screenPosition(
        LAPTOP_LAYOUT.scene4.control,
        cameraZ,
      )

      const end = screenPosition(
        {
          x: LAPTOP_LAYOUT.scene4.end.x,
          y: LAPTOP_LAYOUT.scene4.end.y,
          z: LAPTOP_LAYOUT.scene4.end.z,
        },
        cameraZ,
      )

      position = quadraticBezier(
        start,
        control,
        end,
        travel,
      )

      /* The entire exit is forced CLOSED. */
      lidAngle = CLOSED_LID

      rotationY = lerp(
        0,
        -26 * DEG,
        travel,
      )

      rotationZ = lerp(
        0,
        -14 * DEG,
        travel,
      )

      const exitSize = lerp(
        LAPTOP_LAYOUT.scene3.hero.size,
        LAPTOP_LAYOUT.scene4.end.size,
        travel,
      )

      scale = scaleFromVw(
        exitSize,
        cameraZ,
      )

      cameraZ = lerp(
        5.9,
        6.2,
        travel,
      )
    }

    targetPosition.current.copy(
      position,
    )

    targetScale.current =
      scale

    const damping =
      1 -
      Math.exp(
        -18 * delta,
      )

    currentPosition.current.lerp(
      targetPosition.current,
      damping,
    )

    currentScale.current =
      THREE.MathUtils.lerp(
        currentScale.current,
        targetScale.current,
        damping,
      )

    const desiredEuler =
      new THREE.Euler(
        rotationY,
        0,
        rotationZ,
        'XYZ',
      )

    targetQuaternion.current.setFromEuler(
      desiredEuler,
    )

    group.quaternion.slerp(
      targetQuaternion.current,
      damping,
    )

    group.position.copy(
      currentPosition.current,
    )

    group.scale.setScalar(
      currentScale.current,
    )

    camera.position.z =
      THREE.MathUtils.lerp(
        camera.position.z,
        cameraZ,
        damping,
      )

    /*
     * Hinge_Pivot remains the ONLY lid controller.
     * Your CLOSED_LID and OPEN_LID values are preserved.
     */
    hinge.rotation.copy(
      initialHingeRotation.current,
    )

    hinge.rotation.x +=
      lidAngle
  })

  return (
    <group ref={groupRef}>
      <primitive
        object={model}
      />
    </group>
  )
}

export default function LaptopScene({
  scrollProgress,
}: {
  scrollProgress: MotionValue<number>
}) {
  /*
   * Blur follows the same presentation logic:
   * far → blurred
   * approaching → sharp
   * hero → sharp
   * exit → blurred
   *
   * No opacity fade is applied.
   */
  const blur =
    useTransform(
      scrollProgress,
      [
        0,
        0.06,
        0.24,
        0.84,
        1,
      ],
      [
        '10px',
        '4px',
        '0px',
        '0px',
        '12px',
      ],
    )

  return (
    <motion.div
      className="h-full w-full overflow-visible"
      style={{
        filter: blur,
      }}
    >
      <Canvas
        gl={{
          alpha: true,
          antialias: true,
        }}
        dpr={[1, 2]}
        camera={{
          position: [
            0,
            0.15,
            6.2,
          ],
          fov: 35,
          near: 0.1,
          far: 100,
        }}
        style={{
          background:
            'transparent',
        }}
      >
        <ambientLight
          intensity={1.35}
        />

        <directionalLight
          position={[
            3,
            5,
            5,
          ]}
          intensity={2.2}
        />

        <directionalLight
          position={[
            -4,
            2,
            1,
          ]}
          intensity={0.8}
        />

        <LaptopModel
          scrollProgress={
            scrollProgress
          }
        />
      </Canvas>
    </motion.div>
  )
}