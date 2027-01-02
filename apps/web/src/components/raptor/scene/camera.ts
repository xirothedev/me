import * as THREE from 'three';
import { NO_FLOW, SHOTS, type FlowState, type Shot } from '@content/raptor-3/shots';
import { FLUID_IDS, type Vec3 } from '@content/raptor-3/types';
import { CHAPTER_HOLD } from '../story-position';

const { clamp, degToRad, lerp, smootherstep } = THREE.MathUtils;

/** Free part of the window for the engine, in CSS pixels. */
export interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}

function resolveShot(shot: Shot, tall: boolean): Shot {
  return tall && shot.tall ? { ...shot, ...shot.tall } : shot;
}

export function mixShots(from: Shot, to: Shot, t: number): Shot {
  const flow: FlowState = { ...NO_FLOW };
  for (const id of FLUID_IDS) flow[id] = lerp(from.flow[id], to.flow[id], t);
  const target: Vec3 = [
    lerp(from.target[0], to.target[0], t),
    lerp(from.target[1], to.target[1], t),
    lerp(from.target[2], to.target[2], t),
  ];
  return {
    az: lerp(from.az, to.az, t),
    el: lerp(from.el, to.el, t),
    dist: lerp(from.dist, to.dist, t),
    target,
    cut: lerp(from.cut, to.cut, t),
    explode: lerp(from.explode, to.explode, t),
    fire: lerp(from.fire, to.fire, t),
    dark: lerp(from.dark, to.dark, t),
    spin: lerp(from.spin, to.spin, t),
    flow,
  };
}

/** The shot at a position along the story. Each chapter holds still for a while, then moves on. */
export function shotAt(position: number, tall: boolean): Shot {
  const last = SHOTS.length - 1;
  const place = clamp(position, 0, last);
  const index = Math.min(Math.floor(place), last - 1);
  const t = clamp((place - index - CHAPTER_HOLD / 2) / (1 - CHAPTER_HOLD), 0, 1);
  return mixShots(
    resolveShot(SHOTS[index].shot, tall),
    resolveShot(SHOTS[index + 1].shot, tall),
    smootherstep(t, 0, 1),
  );
}

const target = new THREE.Vector3();

export function placeCamera(camera: THREE.PerspectiveCamera, shot: Shot) {
  const az = degToRad(shot.az);
  const el = degToRad(shot.el);
  target.set(...shot.target);
  camera.position
    .set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    .multiplyScalar(shot.dist)
    .add(target);
  camera.lookAt(target);
}

/** Moves the optical center to the middle of the free part without bending the perspective. */
export function aimCamera(
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  centerX: number,
  centerY: number,
) {
  camera.setViewOffset(width, height, width / 2 - centerX, height / 2 - centerY, width, height);
}

/** Distance at which something of this size fills most of the free part. */
export function fitDistance(
  size: { width: number; height: number },
  frame: Frame,
  windowHeight: number,
  fov: number,
  fill: number,
): number {
  const scale = windowHeight / (2 * Math.tan(degToRad(fov) / 2));
  return Math.max(
    (size.width * scale) / (frame.width * fill),
    (size.height * scale) / (frame.height * fill),
  );
}
