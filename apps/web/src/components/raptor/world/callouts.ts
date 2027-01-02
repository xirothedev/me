import * as THREE from 'three';
import { STORY } from '@content/raptor-3/story';
import type { Vec3 } from '@content/raptor-3/types';
import { live, type CalloutTarget } from '../viewer-state';

const { clamp } = THREE.MathUtils;
const SPECS_CHAPTER = STORY.findIndex((chapter) => chapter.id === 'specs');
const CHAPTER_INDEX = new Map(STORY.map((chapter, index) => [chapter.id, index]));
const TICK = 7;
const GAP = 8;

interface View {
  camera: THREE.Camera;
  width: number;
  height: number;
  tall: boolean;
}

interface Row {
  left: number;
  right: number;
  y: number;
}

const projected = new THREE.Vector3();

export function toScreen(at: THREE.Vector3 | Vec3, { camera, width, height }: View) {
  if (at instanceof THREE.Vector3) projected.copy(at);
  else projected.set(...at);
  projected.project(camera);
  return { x: (projected.x * 0.5 + 0.5) * width, y: (0.5 - projected.y * 0.5) * height };
}

/** Labels show while their chapter stands still. */
function presence(chapter: number): number {
  return clamp(1 - (Math.abs(live.position - chapter) - 0.14) / 0.1, 0, 1);
}

function layOut(callout: CalloutTarget, width: number, view: View) {
  const { x, y } = toScreen(callout.at, view);
  const { side } = callout;
  // Lines are measured on a 900 px high picture and grow with it, clear of the metal.
  let length = callout.length * (view.height / 900);
  let above = false;
  if (view.tall) {
    // On phones the line gets shorter first, then the words go above the point.
    const room = (side > 0 ? view.width - x : x) - width - 18;
    above = room < 12;
    length = above ? 30 : Math.min(40, callout.length, room);
  }
  const end = x + side * (length + GAP);
  const left = above
    ? clamp(x - width / 2, 12, view.width - width - 12)
    : Math.min(end, end + side * width);
  return { x, y, length, above, left, right: left + width, row: above ? y - length - 14 : y };
}

type Layout = ReturnType<typeof layOut>;

/** A name that would leave the window, touch the text or cover another name is left out. */
function fits({ x, y, left, right, row }: Layout, chapter: number, taken: Row[], view: View) {
  if (left < 4 || right > view.width - 4 || row < 48 || y > view.height - 10) return false;
  const panel = live.panels[chapter];
  if (panel) {
    const covered = view.tall ? y > panel.top - 8 : left < panel.right + 12 && y > panel.top - 12;
    if (covered) return false;
  }
  return !taken.some(
    (other) =>
      Math.abs(other.y - row) < 22 &&
      other.left < Math.max(right, x) + 6 &&
      other.right > Math.min(left, x) - 6,
  );
}

function placeCallout(callout: CalloutTarget, taken: Row[], view: View) {
  const { style, dataset } = callout.element;
  const chapter = CHAPTER_INDEX.get(callout.chapter) ?? 0;
  const opacity = presence(chapter);
  style.visibility = 'hidden';
  if (opacity <= 0) return;
  callout.width ||= callout.element.querySelector('span')?.offsetWidth ?? 0;
  const layout = layOut(callout, callout.width, view);
  if (!fits(layout, chapter, taken, view)) return;
  const { x, y, length, above, left, right, row } = layout;
  taken.push({ left: Math.min(left, x), right: Math.max(right, x), y: row });
  style.visibility = 'visible';
  style.opacity = String(opacity);
  style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  style.setProperty('--line-length', `${Math.round(length)}px`);
  style.setProperty('--words-left', `${Math.round(left - x)}px`);
  if (above) dataset.side = 'above';
  else dataset.side = callout.side > 0 ? 'right' : 'left';
}

interface Point {
  x: number;
  y: number;
}

function drawDimension(group: Element, from: Point, to: Point, upright: boolean) {
  const dx = upright ? TICK : 0;
  const dy = upright ? 0 : TICK;
  const segments = [
    [from, to],
    ...[from, to].map(({ x, y }) => [
      { x: x - dx, y: y - dy },
      { x: x + dx, y: y + dy },
    ]),
  ];
  for (const [index, line] of [...group.querySelectorAll('line')].entries()) {
    const [start, end] = segments[index];
    line.setAttribute('x1', start.x.toFixed(1));
    line.setAttribute('y1', start.y.toFixed(1));
    line.setAttribute('x2', end.x.toFixed(1));
    line.setAttribute('y2', end.y.toFixed(1));
  }
  const text = group.querySelector('text');
  text?.setAttribute('x', String((from.x + to.x) / 2 + (upright ? 12 : 0)));
  text?.setAttribute('y', String((from.y + to.y) / 2 + (upright ? 5 : 26)));
}

/** Height and diameter of the engine, drawn beside it. */
function placeDimensions(view: View) {
  const { dimensions } = live;
  if (!dimensions) return;
  const opacity = presence(SPECS_CHAPTER);
  dimensions.style.opacity = String(opacity);
  dimensions.style.visibility = opacity > 0 ? 'visible' : 'hidden';
  if (opacity <= 0) return;
  const [height, diameter] = dimensions.querySelectorAll('g');
  const x = view.tall ? -0.8 : 1.02;
  drawDimension(height, toScreen([x, 2.9, 0], view), toScreen([x, 0, 0], view), true);
  drawDimension(diameter, toScreen([-0.65, -0.1, 0], view), toScreen([0.65, -0.1, 0], view), false);
}

/** Labels over the picture of the story. */
export function placeCallouts(view: View) {
  const taken: Row[] = [];
  for (const callout of live.callouts) placeCallout(callout, taken, view);
  placeDimensions(view);
}
