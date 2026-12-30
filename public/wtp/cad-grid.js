import * as THREE from 'three'

const chunkSize = 80
const chunkRadius = 2
const gridOriginX = .5
const side = chunkRadius * 2 + 1

export function createCadGrid(major, minor) {
  const geometry = new THREE.PlaneGeometry(chunkSize, chunkSize).rotateX(-Math.PI / 2)
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      majorColor: { value: new THREE.Color(major) },
      minorColor: { value: new THREE.Color(minor) },
      gridOriginX: { value: gridOriginX },
      // Even on a chunk boundary the strip extends 160 units in each direction.
      fadeEnd: { value: chunkRadius * chunkSize - 8 },
    },
    vertexShader: `
      varying vec2 ground;
      void main() {
        vec4 local = instanceMatrix * vec4(position, 1.0);
        ground = (modelMatrix * local).xz;
        gl_Position = projectionMatrix * modelViewMatrix * local;
      }
    `,
    fragmentShader: `
      uniform vec3 majorColor;
      uniform vec3 minorColor;
      uniform float gridOriginX;
      uniform float fadeEnd;
      varying vec2 ground;

      float gridLine(vec2 cell, float width) {
        vec2 pixel = max(fwidth(cell), vec2(0.0001));
        vec2 gap = abs(fract(cell + 0.5) - 0.5);
        vec2 line = 1.0 - smoothstep(vec2(0.0), pixel * width, gap);
        line *= 1.0 - smoothstep(vec2(0.28), vec2(0.55), pixel);
        return max(line.x, line.y);
      }

      void main() {
        vec2 coord = ground - vec2(gridOriginX, 0.0);
        float fine = gridLine(coord, 0.90);
        float coarse = gridLine(coord / 10.0, 1.15);
        float distanceXZ = length(ground - cameraPosition.xz);
        float fade = 1.0 - smoothstep(fadeEnd * 0.42, fadeEnd, distanceXZ);
        float alpha = max(fine * 0.77, coarse * 0.90) * fade;
        if (alpha < 0.003) discard;
        gl_FragColor = vec4(mix(minorColor, majorColor, coarse), alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })

  const mesh = new THREE.InstancedMesh(geometry, material, side * side)
  const tile = new THREE.Matrix4()
  let index = 0
  for (let z = -chunkRadius; z <= chunkRadius; z++) {
    for (let x = -chunkRadius; x <= chunkRadius; x++) {
      mesh.setMatrixAt(index++, tile.makeTranslation(x * chunkSize, 0, z * chunkSize))
    }
  }

  mesh.position.set(gridOriginX, -.015, 0)
  mesh.renderOrder = -1
  mesh.frustumCulled = false
  mesh.instanceMatrix.needsUpdate = true

  function follow(position) {
    // Snap only between chunks. World-space lines stay fixed when tiles recycle.
    mesh.position.x = gridOriginX + Math.round((position.x - gridOriginX) / chunkSize) * chunkSize
    mesh.position.z = Math.round(position.z / chunkSize) * chunkSize
  }

  function setColors(major, minor) {
    material.uniforms.majorColor.value.setHex(major)
    material.uniforms.minorColor.value.setHex(minor)
  }

  return { mesh, follow, setColors }
}
