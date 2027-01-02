import * as THREE from 'three';
import { NO_FLOW, type Shot } from '@content/raptor-3/shots';
import { FLUID_IDS, type AssemblyId } from '@content/raptor-3/types';
import type { FlameId } from '../flames';
import { buildEngine, ease, type Focus } from './engine';
import { createGlare, createPlume } from './exhaust';
import type { FlowCurve } from './flow-curves';
import { createFlowLights, createGhostDuct, type LocalFlow } from './flow-lights';
import { createOutline } from './outline';
import { createShadowKeeper } from './shadow-keeper';
import { bakeLighting, createStudio } from './studio';
import { shared, type TextureSet } from './surfaces';

const { lerp, smoothstep } = THREE.MathUtils;

/** Vertical field of view in degrees. */
export const FOV = 24;
/** Height of the gimbal joint in meters. */
const PIVOT = new THREE.Vector3(0, 2.75, 0);
const UP = new THREE.Vector3(0, 1, 0);
const KEY_FROM = new THREE.Vector3(-3.2, 6.4, 4.2);
const RIM_FROM = new THREE.Vector3(4, 2.5, -5);
const BACK_DAY = new THREE.Color(0.75, 0.785, 0.8);
const BACK_NIGHT = new THREE.Color(0.085, 0.113, 0.13);
const LINE_DAY = new THREE.Color().setStyle('#0b6f95', THREE.LinearSRGBColorSpace);
const LINE_NIGHT = new THREE.Color().setStyle('#7fd0f0', THREE.LinearSRGBColorSpace);

/** What the reader and the hand add on top of a shot. */
export interface Extra {
  /** Radians the hand has turned the engine. */
  turn: number;
  /** The assembly that stands open. It may still be closing while the next one is read. */
  opened: AssemblyId | null;
  open: number;
  /** The picture glides to another part, so the shadow waits until it has arrived. */
  glide: boolean;
  focus: Focus | null;
  dim: number;
  flame: FlameId;
  /** Reduced motion: nothing moves by itself. */
  still: boolean;
  /** The assembly whose own flow is shown, and how much of it. */
  flow: AssemblyId | null;
  flowing: number;
}

export const NO_EXTRA: Extra = {
  turn: 0,
  opened: null,
  open: 0,
  glide: false,
  focus: null,
  dim: 0,
  flame: 'liftoff',
  still: false,
  flow: null,
  flowing: 0,
};

/** `lights`: only small lights run through a still engine, which needs fewer pictures a second. */
export type Motion = 'rest' | 'lights' | 'moving';

export function configureRenderer(renderer: THREE.WebGLRenderer) {
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
}

function focusKey(focus: Focus | null): string {
  return focus ? `${focus.assembly}/${focus.component ?? ''}` : '';
}

/** Everything in the 3D scene, without the page around it. */
export function buildStage(
  renderer: THREE.WebGLRenderer,
  model: THREE.Object3D,
  textures: TextureSet,
  { lite, anisotropy }: { lite: boolean; anisotropy: number },
) {
  const scene = new THREE.Scene();
  const curves = model.userData.curves as FlowCurve[];
  const engine = buildEngine(model, textures, anisotropy);
  const lighting = bakeLighting(renderer, lite);
  const studio = createStudio();
  const lights = createFlowLights(curves, engine, lite ? 7000 : 16000);
  const duct = createGhostDuct(curves);
  const plume = createPlume(lite ? 26 : 44);
  const glare = createGlare();
  const outline = createOutline(lite);
  const shadow = createShadowKeeper(lite);

  // The flame hangs on the same pivot as the engine, so both lean together when it gimbals.
  const craft = new THREE.Group().add(engine.root, plume.mesh, glare.mesh);
  const { key } = shadow;
  const rim = new THREE.DirectionalLight(0x9cc4ff, 0.9);
  const nozzleGlow = new THREE.PointLight(0xff8a4a, 0, 9, 1.6);
  nozzleGlow.position.set(0, -0.9, 0);
  const throatGlow = new THREE.PointLight(0xffb070, 0, 2.6, 1.8);
  throatGlow.position.set(0, 1.7, 0.02);
  scene.add(craft, studio.dome, lights.points, duct.mesh);
  scene.add(key, key.target, rim, nozzleGlow, throatGlow);

  const lineColor = new THREE.Color();
  const pivoted = new THREE.Vector3();
  let shownFocus = '';
  let lean = 0;

  /** Small steering movements, as the last engine makes before the catch. */
  function gimbal(time: number, delta: number, strength: number) {
    lean += (strength - lean) * Math.min(1, delta * 3);
    craft.rotation.set(
      Math.sin(time * 1.25) * 0.045 * lean,
      0,
      Math.sin(time * 0.83 + 1) * 0.05 * lean,
    );
    craft.position.copy(PIVOT).sub(pivoted.copy(PIVOT).applyEuler(craft.rotation));
    craft.updateMatrixWorld();
  }

  /** Fixed lamps: the engine behaves like a piece on a turntable in front of them. */
  function lightScene(dark: number, turn: number) {
    const night = dark > 0.5;
    scene.environment = night ? lighting.night : lighting.day;
    scene.environmentIntensity = night
      ? lerp(3.2, 3, (dark - 0.5) * 2)
      : lerp(0.92, 0.55, dark * 2);
    scene.environmentRotation.set(0, turn, 0);
    key.position.copy(KEY_FROM).applyAxisAngle(UP, turn);
    rim.position.copy(RIM_FROM).applyAxisAngle(UP, turn);
    key.intensity = lerp(2.1, 2, dark);
    rim.intensity = lerp(0.5, 3, dark);
    shared.uBack.value.copy(BACK_DAY).lerp(BACK_NIGHT, smoothstep(dark, 0.1, 0.8));
    lineColor.copy(LINE_DAY).lerp(LINE_NIGHT, smoothstep(dark, 0.3, 0.6));
  }

  function localFlow(shot: Shot, extra: Extra): LocalFlow | null {
    if (!extra.flow || !extra.flowing) return null;
    return {
      assembly: extra.flow,
      strength: extra.flowing * (1 - shot.explode),
      open: extra.opened === extra.flow ? ease(extra.open) : 0,
      daylight: 1 - smoothstep(shot.dark, 0.15, 0.6),
      cut: shot.cut,
    };
  }

  return {
    scene,
    engine,
    update(
      shot: Shot,
      time: number,
      delta: number,
      camera: THREE.PerspectiveCamera,
      pixelHeight: number,
      extra: Extra = NO_EXTRA,
    ): Motion {
      const wanted = focusKey(extra.focus);
      if (wanted !== shownFocus) {
        shownFocus = wanted;
        engine.setFocus(extra.focus);
      }
      engine.setCut(shot.cut);
      engine.setExplode(shot.explode);
      engine.setOpen(extra.opened, extra.open);
      shared.uDim.value = extra.dim;
      lightScene(shot.dark, extra.turn);

      const whole = (1 - shot.explode) * (1 - extra.open);
      const cutaway = smoothstep(shot.cut, 0.35, 1) * whole;
      engine.setGlow(shot.fire * cutaway);
      const visibleSpin = smoothstep(Math.max(shot.cut, shot.explode), 0.2, 0.8);
      const turning = engine.tick(delta, shot.spin * visibleSpin * (1 - extra.open), extra.still);

      const flow = { ...NO_FLOW };
      for (const id of FLUID_IDS) flow[id] = shot.flow[id] * cutaway;
      lights.update(time, pixelHeight, flow, localFlow(shot, extra));
      duct.setStrength(cutaway * flow.methane);

      const exhaust =
        shot.fire * (1 - smoothstep(shot.cut, 0, 0.6)) * whole * smoothstep(shot.dark, 0.9, 1);
      gimbal(time, delta, extra.flame === 'landing' && !extra.still ? exhaust : 0);
      engine.setMouthLight(exhaust);
      glare.update(exhaust * (0.95 + 0.05 * Math.sin(time * 27)), extra.flame);
      const blend = extra.still ? 1 : Math.min(1, delta * 4);
      const changing = plume.update(time, exhaust, camera, extra.flame, blend) && exhaust > 0;
      nozzleGlow.intensity = exhaust * 26 * (0.93 + 0.07 * Math.sin(time * 23));
      throatGlow.intensity = shot.fire * cutaway * 2.4;

      studio.uniforms.uDark.value = shot.dark;
      studio.uniforms.uFire.value = exhaust;
      studio.uniforms.uFloor.value = -0.34 - exhaust * 5;
      studio.uniforms.uShade.value = whole * (1 - exhaust) * (1 - extra.dim * 0.7);

      const posed = shadow.update(renderer, {
        cut: shot.cut,
        explode: shot.explode,
        open: extra.open,
        turn: extra.turn,
        glide: extra.glide,
      });
      if (posed || turning || changing || exhaust > 0.002) return 'moving';
      return lights.points.visible ? 'lights' : 'rest';
    },
    draw(camera: THREE.PerspectiveCamera, extra: Extra = NO_EXTRA) {
      engine.flush(renderer, scene, camera);
      renderer.render(scene, camera);
      if (extra.focus) outline.draw(renderer, engine, camera, extra.dim, lineColor);
    },
    dispose() {
      for (const part of [engine, lighting, studio, lights, duct, plume, glare, outline, shadow]) {
        part.dispose();
      }
      for (const texture of Object.values(textures)) texture.dispose();
    },
  };
}

export type Stage = ReturnType<typeof buildStage>;
