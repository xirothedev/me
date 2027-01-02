import * as THREE from 'three';
import { ASSEMBLY_IDS } from '@content/raptor-3/assemblies';
import { ASSEMBLY_FLOWS } from '@content/raptor-3/flows';
import type { FlowState } from '@content/raptor-3/shots';
import { FLUID_IDS, type AssemblyId } from '@content/raptor-3/types';
import { FLUID_DAY, FLUID_NIGHT } from '../fluid-colors';
import type { Engine } from './engine';
import { createCurveTexture, createTravelTexture, SAMPLES, type FlowCurve } from './flow-curves';

/** The flow of the one assembly that is being read. */
export interface LocalFlow {
  assembly: AssemblyId;
  strength: number;
  open: number;
  /** 1 in the light hall, 0 in the dark one. */
  daylight: number;
  cut: number;
}

const VISIBLE = 0.004;

/** Small repeatable random numbers, so every visit sees the same picture. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function scatterLights(curves: FlowCurve[], count: number): THREE.BufferGeometry {
  const random = createRandom(7);
  const shares = curves.map((curve) => curve.length * curve.weight);
  const total = shares.reduce((sum, share) => sum + share, 0);
  // Start along the curve, angle around it, radius inside the passage.
  const position = new Float32Array(count * 3);
  // Row of the curve, speed, size, twist.
  const info = new Float32Array(count * 4);
  const fluid = new Float32Array(count);
  let row = 0;
  let filled = shares[0];
  for (let index = 0; index < count; index += 1) {
    while (((index + 0.5) / count) * total > filled && row < curves.length - 1) {
      row += 1;
      filled += shares[row];
    }
    const curve = curves[row];
    position.set([random(), random() * Math.PI * 2, Math.sqrt(random())], index * 3);
    info.set(
      [
        (row + 0.5) / curves.length,
        (curve.speed / curve.length) * (0.75 + random() * 0.5),
        0.6 + random() * 0.9,
        random(),
      ],
      index * 4,
    );
    fluid[index] = FLUID_IDS.indexOf(curve.fluid);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('info', new THREE.BufferAttribute(info, 4));
  geometry.setAttribute('fluid', new THREE.BufferAttribute(fluid, 1));
  return geometry;
}

/** Thousands of small lights that run along the curves of the model. Everything moves on the GPU. */
export function createFlowLights(curves: FlowCurve[], engine: Engine, count: number) {
  const geometry = scatterLights(curves, count);
  const uniforms = {
    uMap: { value: createCurveTexture(curves) },
    uNear: { value: createTravelTexture(curves, engine) },
    uTime: { value: 0 },
    uPx: { value: 800 },
    uOn: { value: new Float32Array(FLUID_IDS.length) },
    uCol: { value: FLUID_IDS.map((id) => new THREE.Color(FLUID_NIGHT[id])) },
    uInk: {
      value: FLUID_IDS.map((id) =>
        new THREE.Color().setStyle(FLUID_DAY[id], THREE.LinearSRGBColorSpace),
      ),
    },
    uPart: { value: -1 },
    uOpen: { value: 0 },
    uDay: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    // Light adds up in the dark and covers on a light ground. The alpha written below says which.
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `
      uniform sampler2D uNear; uniform float uPart, uOpen, uDay; uniform vec3 uInk[${FLUID_IDS.length}];
      attribute vec4 info; attribute float fluid; uniform sampler2D uMap; uniform float uTime, uPx; uniform float uOn[${FLUID_IDS.length}]; uniform vec3 uCol[${FLUID_IDS.length}];
      varying vec3 vC, vR; varying float vA;
      vec4 at(float t){ float x = clamp(t, 0., 1.) * ${SAMPLES - 1}.; float i = floor(x); vec4 a = texture2D(uMap, vec2((i + .5) / ${SAMPLES}., info.x)); vec4 b = texture2D(uMap, vec2((min(i + 1., ${SAMPLES - 1}.) + .5) / ${SAMPLES}., info.x)); return mix(a, b, x - i); }
      vec4 near(float t){ if (uPart < 0.) return vec4(0., 0., 0., 1.); float x = clamp(t, 0., 1.) * ${SAMPLES - 1}., i = floor(x), y = (uPart + info.x) / ${ASSEMBLY_IDS.length}.; return mix(texture2D(uNear, vec2((i + .5) / ${SAMPLES}., y)), texture2D(uNear, vec2((min(i + 1., ${SAMPLES - 1}.) + .5) / ${SAMPLES}., y)), x - i); }
      void main(){
        int k = int(fluid + .5); float on = 0.; vec3 col = vec3(0.), rim = vec3(0.);
        for (int i = 0; i < ${FLUID_IDS.length}; i++) if (i == k) { on = uOn[i]; col = uCol[i]; rim = uInk[i]; }
        float t = fract(position.x + uTime * info.y * .55);
        vec4 a = at(t), b = at(t + .02), c0 = at(t - .02), here = near(t);
        on *= here.w;
        a.xyz += here.xyz * uOpen; b.xyz += near(t + .02).xyz * uOpen; c0.xyz += near(t - .02).xyz * uOpen;
        vec3 d = normalize(b.xyz - c0.xyz + 1e-5), u = normalize(cross(d, abs(d.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), v = cross(d, u);
        float ang = position.y + uTime * (.6 + info.w) * .8;
        vec3 p = a.xyz + (u * cos(ang) + v * sin(ang)) * position.z * a.w;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = on < .004 ? 0. : clamp(info.z * uPx * .021 / -mv.z * (k == ${FLUID_IDS.indexOf('flame')} ? 2.6 : 1.) * (k == ${FLUID_IDS.indexOf('coolant')} ? .75 : 1.), 2.2, 46.);
        vC = col; vR = rim; vA = on * smoothstep(0., .05, t) * smoothstep(1., .93, t) * (k == ${FLUID_IDS.indexOf('flame')} ? mix(.085, .15, uDay) : .85);
        if (on < .004) gl_Position = vec4(2., 2., 2., 1.);
      }`,
    // A pale core in a deep rim reads on light metal and in a dark bore.
    fragmentShader: `varying vec3 vC, vR; varying float vA; uniform float uDay; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float core = exp(-r * r * 9.), halo = pow(1. - r, 2.); vec3 night = (vC * (halo * .55 + core) + vec3(core * .35)) * vA; float a = smoothstep(1., .6, r) * vA; vec3 day = mix(pow(vC, vec3(.4545)), vR, smoothstep(.3, .75, r)) * a; gl_FragColor = mix(vec4(night, 0.), vec4(day, a), uDay); }`,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 5;
  return {
    points,
    /** Shows the flows of the story, or those of the one assembly that is being read. */
    update(time: number, pixelHeight: number, story: FlowState, local: LocalFlow | null) {
      const reading = local && local.strength > VISIBLE ? local : null;
      const flow = reading ? ASSEMBLY_FLOWS[reading.assembly] : undefined;
      let brightest = 0;
      for (const [index, id] of FLUID_IDS.entries()) {
        const here = flow?.runs.some((run) => run.fluid === id) ? (reading?.strength ?? 0) : 0;
        const value = flow ? here : story[id];
        uniforms.uOn.value[index] = value;
        brightest = Math.max(brightest, value);
      }
      points.visible = brightest > VISIBLE;
      uniforms.uTime.value = time;
      uniforms.uPx.value = pixelHeight;
      uniforms.uPart.value = flow && reading ? ASSEMBLY_IDS.indexOf(reading.assembly) : -1;
      uniforms.uOpen.value = flow && reading ? reading.open : 0;
      uniforms.uDay.value = flow && reading ? reading.daylight : 0;
      // A closed pipe stays in the picture, so what runs inside is drawn over it.
      material.depthTest = !(flow && reading && (flow.through || reading.cut < 0.5));
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      uniforms.uMap.value.dispose();
      uniforms.uNear.value.dispose();
    },
  };
}

/** Glass outline of the methane duct. It leaves with the front half, but the flow still needs it. */
export function createGhostDuct(curves: FlowCurve[]) {
  const [duct] = curves
    .filter((curve) => curve.fluid === 'methane')
    .toSorted((a, b) => b.length * b.weight - a.length * a.weight);
  const path = new THREE.CatmullRomCurve3(
    duct.points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  const uniforms = { uA: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader:
      'varying vec3 vN, vV; varying float vX; void main(){ vX = uv.x; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader:
      'varying vec3 vN, vV; varying float vX; uniform float uA; void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(vec3(.55, .78, .86) * (pow(f, 3.) * .5 + .018) * uA * smoothstep(1., .9, vX), 1.); }',
  });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(path, 90, 0.0565, 28), material);
  mesh.renderOrder = 4;
  return {
    mesh,
    setStrength(strength: number) {
      uniforms.uA.value = strength;
      mesh.visible = strength > 0.01;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
