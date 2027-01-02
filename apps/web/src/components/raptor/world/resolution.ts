import type * as THREE from 'three';
import { live } from '../viewer-state';

const SLOW_FRAME = 1 / 38;
const LOWEST = 0.75;

/** Draws fewer pixels once frames have come slowly for a while. */
export function createResolution(renderer: THREE.WebGLRenderer) {
  let slowness = 0;
  let quiet = 0;
  let wanted: number | null = null;
  return {
    /** Call before a picture is drawn: a new size empties the canvas. */
    apply() {
      if (wanted === null) return;
      renderer.setPixelRatio(wanted);
      wanted = null;
    },
    /** The change itself costs a frame, so it waits until the picture rests. */
    observe(
      seconds: number,
      { moving, paced, more }: Record<'moving' | 'paced' | 'more', boolean>,
    ) {
      if (more && !paced && seconds < 0.5) {
        slowness = slowness * 0.96 + (seconds > SLOW_FRAME ? 0.04 : 0);
      }
      quiet = moving ? 0 : quiet + seconds;
      const ratio = renderer.getPixelRatio();
      if (slowness <= 0.75 || ratio <= LOWEST || (more && quiet < 0.3)) return;
      slowness = 0;
      wanted = Math.max(LOWEST, ratio - 0.25);
      live.requestFrame();
    },
  };
}
