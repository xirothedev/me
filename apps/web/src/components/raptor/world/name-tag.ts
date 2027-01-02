import * as THREE from 'three';
import type { Frame } from '../scene/camera';
import type { Engine } from '../scene/engine';
import type { Extra } from '../scene/stage';
import { live } from '../viewer-state';
import { toScreen } from './callouts';

/** Keeps the name of what is being read next to it. */
export function createNameTag(engine: Engine) {
  let measured = '';
  let width = 0;
  return (
    view: Parameters<typeof toScreen>[1],
    frame: Frame,
    extra: Extra,
    explode: number,
  ): void => {
    const { tag } = live;
    if (!tag) return;
    const { focus } = extra;
    const shown = focus && extra.dim > 0.3 ? focus : null;
    tag.style.opacity = shown ? '1' : '0';
    if (!shown) return;
    const open = shown.assembly === extra.opened ? extra.open : 0;
    const { center, height } = engine.bounds(shown, { explode, open });
    const { x } = toScreen(center, view);
    center.y += height / 2;
    const { y } = toScreen(center, view);
    const words = tag.textContent ?? '';
    // Reading a size makes the browser lay the page out, so only once for each name.
    if (words !== measured || !width) {
      measured = words;
      width = tag.offsetWidth;
    }
    const half = width / 2 + 8;
    const left = THREE.MathUtils.clamp(x, frame.x + half, frame.x + frame.width - half);
    const top = THREE.MathUtils.clamp(y - 16, frame.y + 30, frame.y + frame.height);
    tag.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) translate(-50%, -100%)`;
  };
}
