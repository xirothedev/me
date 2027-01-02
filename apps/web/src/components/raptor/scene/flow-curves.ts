import * as THREE from 'three';
import { ASSEMBLY_IDS } from '@content/raptor-3/assemblies';
import { ASSEMBLY_FLOWS } from '@content/raptor-3/flows';
import type { FluidId } from '@content/raptor-3/types';
import type { Engine } from './engine';

/** Points on each curve. The exporter writes exactly this many. */
export const SAMPLES = 48;

/** A center line inside a passage, exported with the model. */
export interface FlowCurve {
  fluid: FluidId;
  length: number;
  weight: number;
  speed: number;
  /** x, y, z and the radius of the passage. */
  points: [number, number, number, number][];
}

const SMOOTHING = 4;
const FADE_DISTANCE = 0.07;

/** The thin feed lines, told from the main passages by how little goes through them. */
function isFeed(curve: FlowCurve): boolean {
  if (curve.fluid === 'lox') return curve.points[0][1] < 2.5;
  if (curve.fluid === 'methane') return curve.weight === 0.25;
  return curve.fluid === 'warm-methane' && curve.weight === 0.3;
}

/** Positions and radii of all curves, one row each. */
export function createCurveTexture(curves: FlowCurve[]): THREE.DataTexture {
  const data = new Float32Array(curves.length * SAMPLES * 4);
  for (const [row, curve] of curves.entries()) {
    for (const [index, point] of curve.points.entries()) {
      data.set(point, (row * SAMPLES + index) * 4);
    }
  }
  const texture = new THREE.DataTexture(
    data,
    SAMPLES,
    curves.length,
    THREE.RGBAFormat,
    THREE.FloatType,
  );
  texture.needsUpdate = true;
  return texture;
}

/** Averages over the neighbors, so a line bends from one component to the next instead of breaking. */
function smoothAt(travel: THREE.Vector3[], index: number, out: THREE.Vector3): THREE.Vector3 {
  out.set(0, 0, 0);
  let total = 0;
  for (let step = -SMOOTHING; step <= SMOOTHING; step += 1) {
    const weight = Math.exp((-step * step) / 7);
    total += weight;
    out.addScaledVector(travel[THREE.MathUtils.clamp(index + step, 0, SAMPLES - 1)], weight);
  }
  return out.divideScalar(total);
}

/**
 * For every assembly and every point of every curve: how far it moves with the opened metal (xyz)
 * and how much of it is shown (w).
 */
export function createTravelTexture(curves: FlowCurve[], engine: Engine): THREE.DataTexture {
  const data = new Uint16Array(ASSEMBLY_IDS.length * curves.length * SAMPLES * 4);
  const half = THREE.DataUtils.toHalfFloat;
  const point = new THREE.Vector3();
  const smooth = new THREE.Vector3();
  for (const [assemblyIndex, id] of ASSEMBLY_IDS.entries()) {
    const runs = ASSEMBLY_FLOWS[id]?.runs ?? [];
    const box = engine.assemblyBox(id);
    for (const [curveIndex, curve] of curves.entries()) {
      const shown = runs.some(
        (run) =>
          run.fluid === curve.fluid && (!run.only || (run.only === 'feed') === isFeed(curve)),
      );
      if (!shown) continue;
      const places = curve.points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
      const travel = places.map((place) => engine.travelAt(id, place));
      const row = assemblyIndex * curves.length + curveIndex;
      for (let index = 0; index < SAMPLES; index += 1) {
        const visible = Math.max(
          0,
          1 - box.distanceToPoint(point.copy(places[index])) / FADE_DISTANCE,
        );
        const { x, y, z } = smoothAt(travel, index, smooth);
        data.set([half(x), half(y), half(z), half(visible)], (row * SAMPLES + index) * 4);
      }
    }
  }
  const texture = new THREE.DataTexture(
    data,
    SAMPLES,
    ASSEMBLY_IDS.length * curves.length,
    THREE.RGBAFormat,
    THREE.HalfFloatType,
  );
  texture.needsUpdate = true;
  return texture;
}
