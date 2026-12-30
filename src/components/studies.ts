import * as T from 'three'

export function buildStudy(index: number) {
  const group = new T.Group()
  const metal = (color: number, metallic = 0.4, roughness = 0.36) =>
    new T.MeshStandardMaterial({ color, metalness: metallic, roughness })
  const steel = metal(0xc1d5df, 0.73),
    navy = metal(0x284559),
    blue = metal(0x277fa8),
    white = metal(0xe1e9e6, 0.12)
  const gold = metal(0xda994b),
    red = metal(0xeb7253),
    rubber = metal(0x25343b, 0.08, 0.75)
  const used = [steel, navy, blue, white, gold, red, rubber]
  function mesh(geo: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number) {
    const obj = new T.Mesh(geo, mat)
    obj.position.set(x, y, z)
    group.add(obj)
    return obj
  }
  function box(w: number, h: number, d: number, x: number, y: number, z: number, m = steel) {
    return mesh(new T.BoxGeometry(w, h, d), m, x, y, z)
  }
  function cyl(top: number, bottom: number, h: number, x: number, y: number, z: number, m = steel) {
    return mesh(new T.CylinderGeometry(top, bottom, h, 36), m, x, y, z)
  }
  function ball(r: number, x: number, y: number, z: number, m = steel) {
    return mesh(new T.SphereGeometry(r, 24, 16), m, x, y, z)
  }
  type XYZ = [number, number, number]
  function pipe(points: XYZ[], radius: number, m = steel) {
    for (let i = 1; i < points.length; i++) {
      const a = new T.Vector3(...points[i - 1]),
        b = new T.Vector3(...points[i]),
        axis = b.clone().sub(a)
      const tube = cyl(radius, radius, axis.length(), 0, 0, 0, m)
      tube.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
      tube.position.addVectors(a, b).multiplyScalar(0.5)
    }
    for (const p of points.slice(1, -1)) ball(radius, ...p, m)
  }
  function plate(text: string, sub: string, w: number, h: number, x: number, y: number, z: number) {
    const c = document.createElement('canvas')
    c.width = 640
    c.height = 256
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#10313c'
    ctx.fillRect(0, 0, 640, 256)
    ctx.fillStyle = '#a3e7d9'
    ctx.font = 'bold 68px monospace'
    ctx.fillText(text, 36, 115)
    ctx.fillStyle = '#e6f1e9'
    ctx.font = '38px monospace'
    ctx.fillText(sub, 38, 199)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    const mat = new T.MeshBasicMaterial({ map: tex })
    mesh(new T.PlaneGeometry(w, h), mat, x, y, z)
  }
  if (index === 0) {
    box(2.52, 0.14, 1.62, 0, 0.09, 0, navy)
    for (const x of [-1.04, 1.04])
      for (const z of [-0.61, 0.61]) {
        cyl(0.095, 0.095, 0.18, x, 0.23, z, gold)
        cyl(0.078, 0.078, 0.055, x, 0.36, z, steel)
      }
    box(1.94, 0.2, 1.17, 0, 0.33, 0, blue)
    box(1.62, 1.02, 0.86, -0.12, 0.88, -0.05, white)
    box(1.15, 0.48, 0.03, -0.15, 1.02, 0.393, rubber)
    plate('T / RH', 'NPK   SENSOR', 1.02, 0.38, -0.15, 1.02, 0.412)
    for (let i = 0; i < 8; i++) box(0.071, 0.13, 0.028, -0.61 + i * 0.132, 0.64, 0.394, navy)
    for (let i = 0; i < 6; i++) box(0.055, 0.008, 0.41, -0.5 + i * 0.155, 1.394, -0.05, rubber)
    cyl(0.078, 0.09, 0.15, 0.49, 1.465, -0.18, gold)
    pipe(
      [
        [0.75, 0.68, -0.06],
        [0.99, 0.68, -0.06],
        [1.17, 0.68, 0.16],
        [1.17, 0.88, 0.36],
      ],
      0.037,
      red,
    )
    pipe(
      [
        [0.78, 0.59, 0.06],
        [1.03, 0.59, 0.06],
        [1.24, 0.59, 0.23],
        [1.24, 0.88, 0.36],
      ],
      0.034,
      rubber,
    )
    cyl(0.105, 0.105, 0.48, 1.2, 1.07, 0.36, steel)
    for (let i = 0; i < 4; i++) cyl(0.108, 0.108, 0.022, 1.2, 0.96 + i * 0.075, 0.36, rubber)
  } else if (index === 1) {
    box(3.5, 0.13, 2.12, 0, 0.1, 0, navy)
    for (const [x, z, r, h] of [
      [-0.91, -0.16, 0.55, 1.04],
      [0.39, -0.43, 0.4, 1.35],
      [1.11, 0.3, 0.32, 0.86],
    ]) {
      cyl(r, r, h, x, 0.25 + h / 2, z, white)
      cyl(r * 0.98, r, 0.11, x, 0.25 + h + 0.055, z, steel)
      cyl(r * 0.62, r * 0.96, 0.115, x, 0.25 + h + 0.15, z, steel)
      cyl(0.09, 0.09, 0.11, x, 0.25 + h + 0.255, z, blue)
      for (const f of [0.23, 0.77]) cyl(r + 0.015, r + 0.015, 0.036, x, 0.25 + h * f, z, steel)
      for (const sx of [-1, 1]) cyl(0.055, 0.065, 0.2, x + sx * r * 0.6, 0.215, z, steel)
    }
    pipe(
      [
        [-1.42, 0.32, 0.3],
        [-1.42, 0.86, 0.3],
        [-1.42, 0.86, 0.68],
        [-0.14, 0.86, 0.68],
        [-0.14, 1.36, 0.68],
        [0.38, 1.36, 0.68],
        [0.38, 1.36, -0.07],
      ],
      0.066,
      blue,
    )
    pipe(
      [
        [0.77, 0.51, -0.43],
        [1.11, 0.51, -0.43],
        [1.11, 0.51, -0.02],
      ],
      0.063,
      blue,
    )
    pipe(
      [
        [-0.94, 0.46, 0.34],
        [-0.94, 0.46, 0.88],
        [0.78, 0.46, 0.88],
        [0.78, 0.34, 0.61],
      ],
      0.055,
      steel,
    )
    for (const x of [-0.78, 0.11]) {
      cyl(0.085, 0.085, 0.125, x, 0.94, 0.68, gold)
      const wheel = mesh(new T.TorusGeometry(0.12, 0.024, 12, 28), red, x, 1.02, 0.68)
      wheel.rotation.x = Math.PI / 2
      box(0.22, 0.029, 0.032, x, 1.02, 0.68, red)
    }
    for (let i = 0; i < 6; i++) box(0.27, 0.025, 0.04, -0.98, 0.4 + i * 0.14, 0.43, steel)
    for (const x of [-1.126, -0.835]) box(0.028, 0.92, 0.035, x, 0.78, 0.43, steel)
  } else {
    const s = 0.88
    const corners: XYZ[] = []
    for (const x of [-s, s])
      for (const y of [-s, s]) for (const z of [-s, s]) corners.push([x, y, z])
    for (let i = 0; i < corners.length; i++) {
      ball(0.165, ...corners[i], gold)
      for (const b of corners.slice(i + 1))
        if (corners[i].filter((v, k) => v !== b[k]).length === 1)
          pipe([corners[i], b], 0.025, steel)
    }
    const faces: XYZ[] = [
      [s, 0, 0],
      [-s, 0, 0],
      [0, s, 0],
      [0, -s, 0],
      [0, 0, s],
      [0, 0, -s],
    ]
    const geo = new T.OctahedronGeometry(s)
    const crystal = new T.MeshPhysicalMaterial({
      color: 0x5cc3d5,
      transparent: true,
      opacity: 0.23,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.25,
    })
    mesh(geo, crystal, 0, 0, 0)
    for (const p of faces) {
      pipe([[0, 0, 0], p], 0.035, steel)
      ball(0.129, ...p, red)
    }
    ball(0.245, 0, 0, 0, blue)
  }
  const bounds = new T.Box3().setFromObject(group),
    center = bounds.getCenter(new T.Vector3()),
    size = bounds.getSize(new T.Vector3())
  const root = new T.Group()
  group.position.copy(center).multiplyScalar(-1)
  root.add(group)
  root.scale.setScalar(3.05 / Math.max(size.x, size.y, size.z))
  return {
    root,
    dispose() {
      const mats = new Set<T.Material>(used)
      group.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) mats.add(m)
        }
      })
      for (const m of mats) {
        if ('map' in m && m.map instanceof T.Texture) m.map.dispose()
        m.dispose()
      }
    },
  }
}
