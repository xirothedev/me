import * as THREE from 'three';
import type { FlameId } from '../flames';

interface Look {
  /** Meters between shock diamonds. */
  cell: number;
  /** How fast the plume opens. */
  wide: number;
  /** Strength of the diamonds. */
  core: number;
  /** Orange streaks of a fuel-rich start. */
  amber: number;
  /** Violet skin. */
  shell: number;
  /** Body of the column. */
  haze: number;
  /** How fast it fades with distance. */
  fall: number;
  /** 0 is violet, 1 is a pinkish white. */
  pale: number;
}

/** Set by eye from short clips of Starship flights 15 and 16. */
const LOOKS: Record<FlameId, Look> = {
  liftoff: {
    cell: 1.12,
    wide: 0.03,
    core: 1,
    amber: 0.6,
    shell: 0.85,
    haze: 0.5,
    fall: 0.17,
    pale: 0.35,
  },
  ascent: {
    cell: 2.1,
    wide: 0.11,
    core: 0.16,
    amber: 0.05,
    shell: 0.16,
    haze: 0.14,
    fall: 0.5,
    pale: 1,
  },
  landing: {
    cell: 1.04,
    wide: 0.012,
    core: 0.5,
    amber: 0.05,
    shell: 0.5,
    haze: 0.14,
    fall: 0.5,
    pale: 0.16,
  },
};
const LOOK_KEYS = Object.keys(LOOKS.liftoff) as (keyof Look)[];
const LENGTH = 7.2;
const RADIUS = 2.1;

/** A small ray march through an analytic density with shock diamonds. A look, not a flow simulation. */
export function createPlume(steps: number) {
  const uniforms = {
    uT: { value: 0 },
    uF: { value: 0 },
    uCamL: { value: new THREE.Vector3() },
    uA: { value: new THREE.Vector4() },
    uB: { value: new THREE.Vector4() },
  };
  const look: Look = { ...LOOKS.liftoff };
  const geometry = new THREE.CylinderGeometry(RADIUS + 0.05, RADIUS + 0.05, LENGTH + 1.5, 32, 1);
  geometry.translate(0, -(LENGTH + 1.5) / 2 + 1.5, 0);
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader:
      'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; uniform float uT, uF; uniform vec3 uCamL; uniform vec4 uA, uB;
      float h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){
        float cell = uA.x, wide = uA.y, gCore = uA.z, amber = uA.w, gShell = uB.x, haze = uB.y, fade = uB.z, pale = uB.w;
        vec3 ro = uCamL, rd = normalize(vP - ro);
        float R = ${RADIUS.toFixed(2)}; float a = dot(rd.xz, rd.xz), b = dot(ro.xz, rd.xz), c = dot(ro.xz, ro.xz) - R*R, D = b*b - a*c; if (D < 0.) discard;
        float s = sqrt(D); float t0 = max((-b - s) / a, 0.), t1 = (-b + s) / a; float ta = (.0 - ro.y) / rd.y, tb = (-${LENGTH.toFixed(1)} - ro.y) / rd.y; t0 = max(t0, min(ta, tb)); t1 = min(t1, max(ta, tb)); if (t1 <= t0) discard;
        float dt = (t1 - t0) / ${steps}.; float t = t0 + dt * fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.23))) * 43758.5 + uT * 7.);
        vec3 col = vec3(0.); float T = 1.;
        for (int i = 0; i < ${steps}; i++) {
          vec3 p = ro + rd * t; float z = -p.y; float ph = z / cell;
          float w = .615 - .085 * (1. - cos(min(ph, 7.) * 6.2831)) * .5 * exp(-ph * .32) * (1. - pale) + wide * z + wide * 2.4 * sqrt(z + .02) * pale;
          float tur = n(vec3(p.x * 5., p.y * 1.9 + uT * 22., p.z * 5.)) - .5, fine = n(vec3(p.x * 15., p.y * 2.2 + uT * 36., p.z * 15.)) - .5;
          float r = length(p.xz) + (tur * .07 + fine * .03) * (.22 + z * .55);
          float edge = smoothstep(w, w - .20 - z * .06, r), shell = exp(-pow((r - w + .04) / (.030 + .030 * z + .16 * pale * z * wide * 8.), 2.)) * (.75 + fine * .9);
          // the first diamond sits about one bell width below the exit: a bright point that opens upwards and downwards into a long drop
          float q = ph - .62, id = floor(q), fr = q - id; float rad = mix(.035, .22, smoothstep(0., .55, fr)) * smoothstep(1.08, .55, fr) * (1. + id * .10) + .02;
          float core = step(0., q) * exp(-pow(r / rad, 2.) * 1.5) * smoothstep(.0, .18, fr) * smoothstep(1., .50, fr) * exp(-id * .50) * (1. + fine * .9);
          float trail = step(0., q) * exp(-pow(r / (rad * 2.1), 2.)) * exp(-id * .4) * .16;
          // orange streaks that keep their place around the axis, seen on all engines while the vehicle leaves the pad
          float an = atan(p.z, p.x), st = n(vec3(cos(an) * 3.2, p.y * .35 + uT * 3., sin(an) * 3.2)); float streak = smoothstep(.46, .86, st) * smoothstep(w, w * .55, r) * smoothstep(w * .12, w * .5, r) * smoothstep(.1, 1.3, z);
          float rim = exp(-z * 1.5) * exp(-pow((r - w + .03) / .035, 2.));
          float fall = exp(-z * fade) * smoothstep(${LENGTH.toFixed(1)}, ${LENGTH.toFixed(1)} - 2.8, z) * smoothstep(R, R - .5, r), body = smoothstep(.05, 1.1, z);
          vec3 violet = mix(vec3(.36, .20, .92), vec3(.74, .60, .84), pale), lilac = mix(vec3(.60, .20, .78), vec3(.86, .66, .80), pale);
          float inn = smoothstep(w, w - .12, r);
          vec3 e = violet * shell * gShell * .42 * mix(.25, 1., body) + lilac * edge * haze * .17 * body * (1. + tur * 1.6)
                 + vec3(.86, .62, 1.) * (core * 3.4 + trail * .9) * inn * gCore + vec3(1., .42, .07) * streak * amber * .42 + vec3(1., .36, .16) * rim * (.20 + amber * .35);
          e *= fall * uF; float dens = (edge * .05 * haze + core * .9 * inn * gCore + streak * amber * .12 + pale * edge * .05) * uF * fall;
          col += T * e * dt * 2.0; T *= exp(-dens * dt * .9); t += dt;
        }
        gl_FragColor = vec4(col, (1. - T) * .85);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = -5;
  mesh.frustumCulled = false;
  const toLocal = new THREE.Matrix4();
  return {
    mesh,
    /** Returns true while one kind of flame is still turning into another. */
    update(time: number, fire: number, camera: THREE.Camera, flame: FlameId, blend: number) {
      mesh.visible = fire > 0.002;
      const goal = LOOKS[flame];
      for (const key of LOOK_KEYS) look[key] += (goal[key] - look[key]) * blend;
      uniforms.uA.value.set(look.cell, look.wide, look.core, look.amber + (1 - fire) * 1.2);
      uniforms.uB.value.set(look.shell, look.haze, look.fall, look.pale);
      uniforms.uT.value = time % 60;
      uniforms.uF.value = fire * (0.94 + 0.06 * Math.sin(time * 31));
      toLocal.copy(mesh.matrixWorld).invert();
      uniforms.uCamL.value.copy(camera.position).applyMatrix4(toLocal);
      return LOOK_KEYS.some((key) => Math.abs(goal[key] - look[key]) > 0.01);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

/** The glare a camera sees around the burning mouth and the first bright cells. */
export function createGlare() {
  const uniforms = { uF: { value: 0 }, uCell: { value: 1 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    // The card stands on the engine axis and turns around it, so it keeps its place along the plume.
    vertexShader: `varying vec2 vP; void main(){ vP = vec2(position.x * 5., position.y * 7. - 1.6); vec3 c = (modelMatrix * vec4(0., vP.y, 0., 1.)).xyz; vec3 s = normalize(cross(vec3(0., 1., 0.), cameraPosition - c)); gl_Position = projectionMatrix * viewMatrix * vec4(c + s * vP.x, 1.); }`,
    fragmentShader: `varying vec2 vP; uniform float uF, uCell;
      void main(){
        float mouth = exp(-(vP.x * vP.x * .9 + (vP.y + .05) * (vP.y + .05) * 2.6));
        float cells = exp(-(vP.x * vP.x * 1.1 + pow(vP.y + uCell, 2.) * .55));
        vec2 e = smoothstep(vec2(2.5, 3.5), vec2(1.5, 2.2), abs(vec2(vP.x, vP.y + 1.6)));
        vec3 c = (vec3(1., .74, .52) * mouth * .17 + vec3(.56, .46, 1.) * cells * .085) * e.x * e.y * uF;
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  mesh.visible = false;
  return {
    mesh,
    update(strength: number, flame: FlameId) {
      uniforms.uF.value = strength * (flame === 'ascent' ? 0.6 : 1);
      uniforms.uCell.value = LOOKS[flame].cell;
      mesh.visible = strength > 0.002;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
