import * as THREE from 'three'
import { applyLivery } from './rasayana-livery.js'

export function createProjectFlight({ scene, camera, controls, anisotropy, render, addContactShadow }) {
  const aircraft = new THREE.Vector3(36, 1.45, -12)
  const angle = new THREE.Vector3(1.05, .18, -.37).normalize()
  const offset = new THREE.Vector3()
  const spherical = new THREE.Spherical()
  const water = pose()
  const air = { target: aircraft.clone(), offset: new THREE.Spherical() }
  let progress = 0
  let started = false
  let radius = .85

  function pose() {
    return {
      target: controls.target.clone(),
      offset: new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),
    }
  }

  function fitAircraft() {
    const vertical = THREE.MathUtils.degToRad(camera.fov / 2)
    const horizontal = Math.atan(Math.tan(vertical) * camera.aspect)
    air.offset.radius = radius * 1.04 / Math.sin(Math.min(vertical, horizontal))
  }

  function preload() {
    if (started) return
    started = true
    void import('./loaders/GLTFLoader.js').then(async ({ GLTFLoader }) => {
      const { scene: model } = await new GLTFLoader().loadAsync('/rasayana/model.glb')
      await applyLivery(model, anisotropy)
      const bounds = new THREE.Box3().setFromObject(model)
      if (bounds.isEmpty()) throw new Error('Geometri Rasayana kosong.')
      const sphere = bounds.getBoundingSphere(new THREE.Sphere())
      model.position.copy(aircraft).sub(sphere.center)
      scene.add(model)
      addContactShadow(aircraft.x, aircraft.z, 1.55, 1.18, undefined, scene)
      radius = sphere.radius
      resize()
      render()
    }).catch(error => console.error('Gagal memuat Rasayana:', error))
  }

  air.offset.setFromVector3(angle)
  fitAircraft()

  function move(next) {
    const cross = next > 0 && next < 1
    if (next === progress) return
    if (progress === 0) Object.assign(water, pose())
    if (progress === 1) Object.assign(air, pose())
    progress = next
    controls.enabled = !cross
    // Lead the framing before the dolly closes in so the plane enters from the right.
    const travel = 1 - Math.pow(1 - next, 1.45)
    controls.target.lerpVectors(water.target, air.target, travel)
    controls.target.y += 1.1 * Math.sin(Math.PI * next)
    const dolly = THREE.MathUtils.smoothstep(next, .20, 1)
    const turn = THREE.MathUtils.smoothstep(next, 0, .88)
    const heading = THREE.MathUtils.euclideanModulo(air.offset.theta - water.offset.theta + Math.PI, 2 * Math.PI) - Math.PI
    spherical.set(
      THREE.MathUtils.lerp(water.offset.radius, air.offset.radius, dolly),
      THREE.MathUtils.lerp(water.offset.phi, air.offset.phi, turn),
      water.offset.theta + heading * turn,
    )
    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical))
    controls.update()
    render()
  }

  function resize() {
    fitAircraft()
    if (progress !== 1) return
    offset.copy(camera.position).sub(controls.target).setLength(air.offset.radius)
    camera.position.copy(controls.target).add(offset)
    controls.update()
  }

  return { preload, move, resize }
}
