import * as THREE from 'three';

interface Surface {
  /** Linear color. */
  color: [number, number, number];
  metalness: number;
  roughness: number;
  /** Texture family. The tile repeat is baked into the UVs. */
  texture?: 'coat' | 'cast' | 'mach' | 'mill';
  normalScale?: number;
}

/** One entry for each material name in the model. */
export const SURFACES: Record<string, Surface> = {
  black: { color: [0.0105, 0.0115, 0.013], metalness: 0.3, roughness: 0.38, texture: 'coat' },
  cast: {
    color: [0.026, 0.022, 0.0225],
    metalness: 0.7,
    roughness: 0.44,
    texture: 'cast',
    normalScale: 0.6,
  },
  cast2: {
    color: [0.2, 0.168, 0.145],
    metalness: 0.92,
    roughness: 0.4,
    texture: 'cast',
    normalScale: 0.6,
  },
  raw: {
    color: [0.165, 0.155, 0.146],
    metalness: 1,
    roughness: 0.4,
    texture: 'cast',
    normalScale: 0.5,
  },
  raw2: {
    color: [0.155, 0.14, 0.128],
    metalness: 1,
    roughness: 0.42,
    texture: 'cast',
    normalScale: 0.6,
  },
  steel: { color: [0.47, 0.46, 0.445], metalness: 1, roughness: 0.25, texture: 'mach' },
  steelb: { color: [0.55, 0.548, 0.54], metalness: 1, roughness: 0.17, texture: 'mach' },
  steelg: { color: [0.5, 0.42, 0.32], metalness: 1, roughness: 0.24, texture: 'mach' },
  steeldark: { color: [0.17, 0.16, 0.155], metalness: 1, roughness: 0.34, texture: 'mach' },
  hot: { color: [0.42, 0.36, 0.33], metalness: 1, roughness: 0.3, texture: 'mach' },
  copper: { color: [0.72, 0.38, 0.24], metalness: 1, roughness: 0.3, texture: 'mach' },
  copper2: { color: [0.78, 0.5, 0.34], metalness: 1, roughness: 0.24 },
  liner: { color: [0.36, 0.225, 0.165], metalness: 1, roughness: 0.42, texture: 'mach' },
  tubebright: { color: [0.66, 0.6, 0.5], metalness: 1, roughness: 0.2, texture: 'mach' },
  section: { color: [0.47, 0.49, 0.52], metalness: 0.25, roughness: 0.5, texture: 'mill' },
  bolt: { color: [0.33, 0.33, 0.335], metalness: 1, roughness: 0.28 },
  nut: { color: [0.045, 0.045, 0.05], metalness: 0.9, roughness: 0.34 },
  washer: { color: [0.62, 0.57, 0.42], metalness: 1, roughness: 0.3 },
  gold: { color: [0.62, 0.42, 0.2], metalness: 1, roughness: 0.3 },
  capdark: { color: [0.028, 0.018, 0.018], metalness: 0.3, roughness: 0.45 },
  paint: { color: [0.72, 0.73, 0.72], metalness: 0, roughness: 0.62 },
  wirey: { color: [0.72, 0.48, 0.05], metalness: 0, roughness: 0.5 },
  mark: { color: [0.62, 0.6, 0.57], metalness: 0.6, roughness: 0.55 },
  markk: { color: [0.085, 0.09, 0.095], metalness: 0.2, roughness: 0.62 },
  markd: { color: [0.1, 0.1, 0.1], metalness: 0.4, roughness: 0.5 },
  weld: { color: [0.3, 0.255, 0.215], metalness: 1, roughness: 0.34 },
  weldk: { color: [0.016, 0.017, 0.019], metalness: 0.35, roughness: 0.33 },
  seal_red: { color: [0.48, 0.022, 0.018], metalness: 0, roughness: 0.5 },
  seal_yel: { color: [0.5, 0.55, 0.05], metalness: 0, roughness: 0.5 },
  prime: { color: [0.13, 0.052, 0.04], metalness: 0.25, roughness: 0.62 },
  hole: { color: [0.004, 0.004, 0.005], metalness: 0, roughness: 0.8 },
  ptfe: { color: [0.78, 0.77, 0.73], metalness: 0, roughness: 0.45 },
  conn: { color: [0.055, 0.06, 0.048], metalness: 0.75, roughness: 0.42 },
  braid: { color: [0.03, 0.03, 0.032], metalness: 0.25, roughness: 0.68 },
  tape: { color: [0.012, 0.012, 0.013], metalness: 0, roughness: 0.5 },
  lockwire: { color: [0.62, 0.6, 0.57], metalness: 1, roughness: 0.28 },
  linek: { color: [0.03, 0.031, 0.034], metalness: 0.5, roughness: 0.36 },
  wirew: { color: [0.7, 0.7, 0.68], metalness: 0, roughness: 0.55 },
};
const UV_RANGE = 48;
export const TEXTURE_FILES = [
  'cast-c',
  'cast-n',
  'cast-orm',
  'coat-n',
  'coat-orm',
  'mach-n',
  'mach-orm',
  'mill-n',
  'mill-orm',
] as const;
export type TextureSet = Partial<Record<(typeof TEXTURE_FILES)[number], THREE.Texture>>;

/** Values shared by every engine material. They drive the cut, the exploded view and the pick. */
export const shared = {
  uCut: { value: 0 },
  uExplode: { value: 0 },
  uSweep: { value: new THREE.Color(0.55, 0.8, 1) },
  uGlow: { value: 0 },
  /** Light inside the nozzle while the engine burns outside the cutaway. */
  uMouth: { value: 0 },
  /** How far everything that is not being read steps back, and the color it fades to. */
  uDim: { value: 0 },
  uBack: { value: new THREE.Color() },
  /** How far everything but the open assembly has faded away. */
  uHide: { value: 0 },
};

export function prepareTextures(textures: TextureSet, anisotropy: number) {
  for (const [name, texture] of Object.entries(textures)) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(UV_RANGE, UV_RANGE);
    texture.colorSpace = name.endsWith('-c') ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.anisotropy = anisotropy;
    texture.needsUpdate = true;
  }
}

export function makeMaterial(name: string, textures: TextureSet, front: boolean) {
  const surface = SURFACES[name];
  if (!surface) throw new Error(`No surface for material "${name}".`);
  const material = new THREE.MeshStandardMaterial({
    name,
    color: new THREE.Color(...surface.color),
    metalness: surface.metalness,
    roughness: surface.roughness,
  });
  if (surface.texture) {
    material.normalMap = textures[`${surface.texture}-n`] ?? null;
    material.normalScale.setScalar(surface.normalScale ?? 1);
    material.roughnessMap = textures[`${surface.texture}-orm`] ?? null;
    // The maps are centered on 0.5.
    if (material.roughnessMap) material.roughness = surface.roughness * 2;
    if (surface.texture === 'cast' && textures['cast-c']) {
      material.map = textures['cast-c'];
      material.color.multiplyScalar(1.25);
    }
  }
  const hot = name === 'liner' || name === 'copper';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 ao;\nvarying vec2 vAo;\nvarying vec3 vW;\nvarying float vPick, vOpen;',
      )
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvAo = ao.rg;\nvW = (modelMatrix * batchingMatrix * vec4(transformed, 1.0)).xyz;\nvec4 tag = vec4(getBatchingColor(getIndirectIndex(gl_DrawID)));\nvPick = tag.g; vOpen = tag.b;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec2 vAo; varying vec3 vW; varying float vPick, vOpen;
        uniform float uCut, uExplode, uGlow, uMouth, uDim, uHide; uniform vec3 uSweep, uBack;`,
      )
      // The casting stains are strong up close and read as rust from afar. Keep two fifths of them.
      .replace(
        '#include <map_fragment>',
        '#ifdef USE_MAP\n diffuseColor.rgb *= mix(vec3(0.78), texture2D(map, vMapUv).rgb, 0.4);\n#endif',
      )
      // The color of each piece carries its pick, not a color.
      .replace('#include <color_fragment>', '')
      .replace(
        '#include <clipping_planes_fragment>',
        `
        // a fine grain takes the other assemblies away, so nothing has to be sorted or blended
        if (uHide > 0.001 && vOpen < 0.5 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) < uHide) discard;
        ` +
          (front
            ? `
        float sweep = mix(3.06, -0.12, uCut) - vW.y;
        if (uCut > 0.0005 && sweep < 0.0) discard;`
            : ''),
      )
      .replace(
        '#include <aomap_fragment>',
        `
        float aoV = mix(pow(mix(vAo.r, vAo.g, uCut), 0.62), 1.0, uExplode * 0.75);
        // deep narrow grooves are finer than the shadow map: what hardly sees the sky gets no lamp either
        float deep = mix(smoothstep(0.1, 0.42, aoV), 1.0, uExplode);
        reflectedLight.directDiffuse *= deep; reflectedLight.directSpecular *= deep;
        aoV = mix(0.06, 1.0, aoV);
        reflectedLight.indirectDiffuse *= aoV;
        float aoNV = saturate(dot(geometryNormal, geometryViewDir));
        reflectedLight.indirectSpecular *= computeSpecularOcclusion(aoNV, aoV, material.roughness);
        reflectedLight.directSpecular *= mix(0.35, 1.0, aoV);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        ${front ? 'if (uCut > 0.0005) totalEmissiveRadiance += uSweep * (exp(-sweep * 170.0) * 1.3 + exp(-sweep * 16.0) * 0.05);' : ''}
        ${hot ? 'totalEmissiveRadiance += vec3(1.0, 0.42, 0.13) * uGlow * (exp(-pow((vW.y - 1.56) / 0.2, 2.0)) * 0.75 + smoothstep(0.5, 1.6, vW.y) * 0.22);' : ''}
        ${name === 'liner' ? 'totalEmissiveRadiance += mix(vec3(1.0, 0.72, 0.42), vec3(1.0, 0.93, 0.80), smoothstep(-0.1, 0.9, vW.y)) * uMouth * (1.0 - step(0.5, uCut)) * 2.6;' : ''}`,
      )
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        float stepBack = uDim * (1.0 - vPick);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uBack, stepBack * 0.8);`,
      );
  };
  material.customProgramCacheKey = () => `${hot ? 'hot' : 'std'}-${front}`;
  return material;
}
