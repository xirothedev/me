import * as THREE from 'three';

interface Lamp {
  at: [number, number, number];
  size: [number, number, number];
  light: number;
  color?: number;
  /** Share of its light that stays on in the dark hall. */
  dark?: number;
}

const WALLS: [color: number, light: number][] = [
  [0xaab4bd, 0.34],
  [0xb9bdbd, 0.3],
  [0x596068, 0.2],
  [0x9a9a96, 0.36],
  [0xaeb4b8, 0.34],
  [0xa4a9ac, 0.3],
];

const LAMPS: Lamp[] = [
  ...[0, 1, 2, 3, 4].flatMap((column) =>
    [0, 1, 2].map((row): Lamp => ({
      at: [-8 + column * 4, 7.1, -6 + row * 6],
      size: [0.42, 0.06, 3.4],
      light: 15,
      color: 0xfff6ea,
    })),
  ),
  // Roof beams and posts, dark on purpose.
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((beam): Lamp => ({
    at: [-9 + beam * 2.25, 6.5, 0],
    size: [0.16, 0.5, 18],
    light: 0.03,
    dark: 1,
  })),
  ...[0, 1, 2, 3].map((post): Lamp => ({
    at: [-9 + post * 6, 2, -8.6],
    size: [0.5, 6, 0.2],
    light: 0.03,
    dark: 1,
  })),
  { at: [-10.8, 2.6, 2.5], size: [0.1, 4.6, 3.2], light: 5.2, color: 0xcfe3ff, dark: 0.55 },
  { at: [10.8, 2.4, -3], size: [0.1, 3.4, 2.2], light: 3, color: 0xffe6c8 },
  { at: [2.5, 2.2, 8.8], size: [5.5, 2.6, 0.1], light: 1.5, color: 0xdfeaf2 },
  { at: [-5.5, 3.2, 8.7], size: [0.5, 5.5, 0.1], light: 7.5, dark: 0.5 },
  { at: [6.5, 3.4, 8.7], size: [0.35, 5.2, 0.1], light: 5.5, color: 0xfff2e2, dark: 0.35 },
  { at: [0, 2.2, -8.8], size: [14, 0.5, 0.1], light: 1.6, color: 0xe8f0f6 },
];

/**
 * A test hall made of plain boxes, used only to light the metal. It becomes an environment map in
 * the browser, so no photo or HDR file is downloaded.
 */
function buildHall(dark: boolean): THREE.Scene {
  const hall = new THREE.Scene();
  const walls = WALLS.map(
    ([color, light]) =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(light * (dark ? 0.16 : 1)),
        side: THREE.BackSide,
      }),
  );
  const room = new THREE.Mesh(new THREE.BoxGeometry(22, 9, 18), walls);
  room.position.y = 3.2;
  hall.add(room);
  const box = new THREE.BoxGeometry(1, 1, 1);
  for (const lamp of LAMPS) {
    const color = new THREE.Color(lamp.color ?? 0xffffff);
    color.multiplyScalar(lamp.light * (dark ? (lamp.dark ?? 0.2) : 1));
    const mesh = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(...lamp.at);
    mesh.scale.set(...lamp.size);
    hall.add(mesh);
  }
  return hall;
}

function disposeHall(hall: THREE.Scene) {
  hall.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const mesh = object as THREE.Mesh;
    mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) material.dispose();
  });
}

export function bakeLighting(renderer: THREE.WebGLRenderer, lite: boolean) {
  const generator = new THREE.PMREMGenerator(renderer);
  const bake = (dark: boolean) => {
    const hall = buildHall(dark);
    const target = generator.fromScene(hall, 0.012, 0.1, 60, { size: lite ? 256 : 512 });
    disposeHall(hall);
    return target;
  };
  const day = bake(false);
  const night = bake(true);
  generator.dispose();
  return {
    day: day.texture,
    night: night.texture,
    dispose() {
      day.dispose();
      night.dispose();
    },
  };
}

/** Seamless studio: a dome and a floor that fade into each other, plus a soft contact shadow. */
export function createStudio() {
  const uniforms = {
    uDark: { value: 0 },
    uFire: { value: 0 },
    uShade: { value: 1 },
    uFloor: { value: -0.34 },
  };
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    uniforms,
    vertexShader:
      'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vP; uniform float uDark, uFire, uShade, uFloor;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec3 d = normalize(vP - cameraPosition);
        float up = d.y;
        vec3 day = mix(vec3(.690,.725,.740), vec3(.845,.872,.882), smoothstep(-.35,.10,up)); day = mix(day, vec3(.63,.675,.695), smoothstep(.1,.75,up));
        vec3 ngt = mix(vec3(.032,.047,.057), vec3(.058,.084,.101), smoothstep(-.45,.06,up)); ngt = mix(ngt, vec3(.018,.027,.034), smoothstep(.06,.7,up));
        vec3 c = mix(day, ngt * 1.45, smoothstep(0., .9, uDark)); c *= c;
        if (d.y < 0.) {                                                     // where the eye ray meets the floor
          vec3 f = cameraPosition + d * ((uFloor - cameraPosition.y) / d.y);
          float r = length(f.xz * vec2(1., 1.));
          float fade = exp(-r * .22);
          c *= mix(1., mix(.985, 1.35, uDark), fade);
          float sh = .62 * exp(-pow(r / .74, 2.) * 1.2) + .26 * exp(-r * r * .35);
          c *= 1. - sh * uShade * mix(1., .75, uDark);
          c += vec3(1., .52, .26) * uFire * (.55 * exp(-r * 1.1) + .05 * exp(-r * .28));
        }
        c += vec3(1., .5, .25) * uFire * .002;
        c += (h(gl_FragCoord.xy) - .5) / 220.;
        gl_FragColor = vec4(max(c, 0.), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 20), material);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  return {
    dome,
    uniforms,
    dispose() {
      dome.geometry.dispose();
      material.dispose();
    },
  };
}
