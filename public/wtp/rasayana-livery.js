import * as THREE from 'three';

export async function applyLivery(model, anisotropy) {
  const loader = new THREE.TextureLoader();
  const [right, top, left] = await Promise.all(
    [1, 2, 3].map(number => loader.loadAsync(`/rasayana/ipt-assets/ipt-image-${number}.png`)),
  );
  for (const texture of [right, top, left]) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(anisotropy, 8);
  }

  model.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh) || !(mesh.material instanceof THREE.MeshStandardMaterial)) return;
    const material = mesh.material;
    material.color.set(0xffffff);
    material.onBeforeCompile = shader => {
      shader.uniforms.liveryRight = { value: right };
      shader.uniforms.liveryTop = { value: top };
      shader.uniforms.liveryLeft = { value: left };
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        '#include <common>\nvarying vec3 liveryPosition;\nvarying vec3 liveryNormal;',
      ).replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nliveryPosition = position;\nliveryNormal = normal;',
      );
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 liveryPosition;
        varying vec3 liveryNormal;
        uniform sampler2D liveryRight;
        uniform sampler2D liveryTop;
        uniform sampler2D liveryLeft;
      `).replace('#include <color_fragment>', `#include <color_fragment>
        vec3 n = normalize(liveryNormal);
        float lengthUV = (37.0 - liveryPosition.z) / 96.92547;
        float spanUV = (liveryPosition.x + 69.99666) / 139.99332;
        vec4 topDecal = texture2D(liveryTop, vec2(lengthUV, spanUV));
        float topWeight = smoothstep(0.02, 0.48, n.y) * topDecal.a;
        diffuseColor.rgb = mix(diffuseColor.rgb, topDecal.rgb, topWeight);

        float sideHeight = 1.0 - ((15.12506 - liveryPosition.y) / 16.47243) * (399.0 / 544.0);
        vec4 sideDecal = n.x > 0.0
          ? texture2D(liveryRight, vec2(lengthUV, sideHeight))
          : texture2D(liveryLeft, vec2(1.0 - lengthUV, sideHeight));
        float fuselage = 1.0 - smoothstep(5.0, 6.2, abs(liveryPosition.x));
        float sideWeight = fuselage * smoothstep(0.35, 0.72, abs(n.x)) * sideDecal.a;
        diffuseColor.rgb = mix(diffuseColor.rgb, sideDecal.rgb, sideWeight);
      `);
    };
  });
  return [right, top, left];
}
