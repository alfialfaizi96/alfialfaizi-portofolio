import * as THREE from 'three'

export function createCameraFocus(renderer) {
  const depth = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType)
  const target = new THREE.WebGLRenderTarget(1, 1, {
    depthTexture: depth,
    samples: Math.min(2, renderer.capabilities.maxSamples),
  })
  const size = new THREE.Vector2()
  const uniforms = {
    sceneColor: { value: target.texture },
    sceneDepth: { value: depth },
    texel: { value: new THREE.Vector2() },
    clipRange: { value: new THREE.Vector2() },
    focusDistance: { value: 0 },
    aperture: { value: 0 },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 imageUV;
      void main() {
        imageUV = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      #include <packing>
      varying vec2 imageUV;
      uniform sampler2D sceneColor;
      uniform sampler2D sceneDepth;
      uniform vec2 texel;
      uniform vec2 clipRange;
      uniform float focusDistance;
      uniform float aperture;

      const vec2 taps[16] = vec2[16](
        vec2(-.17, -.17), vec2(.17, -.17), vec2(-.17, .17), vec2(.17, .17),
        vec2(-.50, -.17), vec2(.50, -.17), vec2(-.50, .17), vec2(.50, .17),
        vec2(-.17, -.50), vec2(.17, -.50), vec2(-.17, .50), vec2(.17, .50),
        vec2(-.65, -.65), vec2(.65, -.65), vec2(-.65, .65), vec2(.65, .65)
      );

      float defocus(vec2 uv) {
        float depthValue = texture2D(sceneDepth, uv).r;
        float distanceToCamera = -perspectiveDepthToViewZ(depthValue, clipRange.x, clipRange.y);
        return smoothstep(.58, 4.2, abs(distanceToCamera - focusDistance));
      }

      void main() {
        vec4 center = texture2D(sceneColor, imageUV);
        float blur = defocus(imageUV);
        float radius = aperture * blur;
        if (radius > .65) {
          vec3 sum = center.rgb;
          float total = 1.0;
          for (int i = 0; i < 16; i++) {
            vec2 sampleUV = clamp(imageUV + taps[i] * texel * radius, texel * .5, 1.0 - texel * .5);
            // Keep the sharp aircraft from bleeding into blurred background pixels.
            float depthWeight = smoothstep(blur * .52, blur * .96, defocus(sampleUV));
            float weight = depthWeight * (1.0 - dot(taps[i], taps[i]) * .60);
            sum += texture2D(sceneColor, sampleUV).rgb * weight;
            total += weight;
          }
          center.rgb = mix(center.rgb, sum / total, smoothstep(.65, 1.4, radius));
        }
        gl_FragColor = center;
        #include <colorspace_fragment>
      }
    `,
  })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  const pass = new THREE.Scene()
  pass.add(quad)
  const screenCamera = new THREE.Camera()

  return {
    draw(scene, camera, point, amount) {
      renderer.getDrawingBufferSize(size)
      target.setSize(size.x, size.y)
      uniforms.texel.value.set(1 / size.x, 1 / size.y)
      uniforms.clipRange.value.set(camera.near, camera.far)
      uniforms.focusDistance.value = camera.position.distanceTo(point)
      uniforms.aperture.value = amount * 9 * renderer.getPixelRatio()

      const previous = renderer.getRenderTarget()
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(previous)
      renderer.render(pass, screenCamera)
    },
    dispose() {
      target.dispose()
      quad.geometry.dispose()
      material.dispose()
    },
  }
}
