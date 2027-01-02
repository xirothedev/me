import type * as THREE from 'three';
import { SHOTS } from '@content/raptor-3/shots';
import type { ChapterId } from '@content/raptor-3/story';
import { placeCamera, shotAt } from '../scene/camera';
import { NO_EXTRA, type Extra, type Stage } from '../scene/stage';

/** One picture of every kind that the page can show. */
const SCENES: [ChapterId, Partial<Extra>][] = [
  ['overview', {}],
  ['section', {}],
  ['turbopumps', {}],
  ['exhaust', {}],
  ['notes', { focus: { assembly: 'ox-turbopump', component: null }, dim: 1 }],
  [
    'notes',
    {
      focus: { assembly: 'ox-turbopump', component: 'shaft' },
      dim: 1,
      opened: 'ox-turbopump',
      open: 1,
    },
  ],
  ['notes', {}],
];

/**
 * The graphics driver finishes a shader only when it first draws with it. This draws each kind of
 * picture once, unseen and one a frame, so nothing stalls while the reader scrolls.
 */
export async function rehearse(
  stage: Stage,
  camera: THREE.PerspectiveCamera,
  pixelHeight: number,
  nextFrame: () => Promise<void>,
) {
  for (const [chapter, patch] of SCENES) {
    // One picture per frame on purpose.
    // oxlint-disable-next-line no-await-in-loop
    await nextFrame();
    const shot = shotAt(
      SHOTS.findIndex((entry) => entry.id === chapter),
      false,
    );
    const extra = { ...NO_EXTRA, ...patch };
    placeCamera(camera, shot);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    stage.update(shot, 1, 0.016, camera, pixelHeight, extra);
    stage.draw(camera, extra);
  }
  stage.engine.tick(1, 0, true);
}
