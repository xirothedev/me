import { live } from './viewer-state';

const DEGREES_PER_PIXEL = 0.45;
const TILT_PER_PIXEL = 0.25;
const DRAG_THRESHOLD = 6;
const MAX_SPEED = 320;

function wrap(degrees: number): number {
  return ((((degrees + 180) % 360) + 360) % 360) - 180;
}

/** Lets go. The engine takes the short way back to where the page wants it. */
export function releaseTurn() {
  const { turn } = live;
  turn.az = wrap(turn.az);
  turn.azSpeed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, turn.azSpeed));
  turn.held = false;
  live.requestFrame();
}

/** Turns the engine to an angle and holds it there. Returns the angle from -180 to 180. */
export function holdTurn(degrees: number): number {
  const { turn } = live;
  turn.held = true;
  turn.azSpeed = 0;
  turn.elSpeed = 0;
  turn.az = degrees;
  live.requestFrame();
  return wrap(degrees);
}

/** Lets a hand turn the engine. Vertical swipes stay with the page, and a short press is a tap. */
export function attachTurntable(
  element: HTMLElement,
  onTap: (x: number, y: number) => void,
): () => void {
  const { turn } = live;
  let pointer: number | null = null;
  let x = 0;
  let y = 0;
  let distance = 0;
  let last = 0;
  let turning = false;

  function press(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    x = event.clientX;
    y = event.clientY;
    last = event.timeStamp;
    distance = 0;
    turning = false;
  }

  function move(event: PointerEvent) {
    if (event.pointerId !== pointer) return;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (!turning) {
      distance = Math.max(distance, Math.hypot(dx, dy));
      if (distance < DRAG_THRESHOLD) return;
      turning = true;
      turn.held = true;
      turn.hurry = false;
      element.dataset.turning = '';
      element.setPointerCapture(pointer);
    }
    const seconds = Math.max(8, event.timeStamp - last) / 1000;
    const step = -dx * DEGREES_PER_PIXEL;
    turn.az += step;
    turn.azSpeed = turn.azSpeed * 0.6 + (step / seconds) * 0.4;
    if (event.pointerType === 'mouse') {
      turn.el = Math.max(-32, Math.min(50, turn.el + dy * TILT_PER_PIXEL));
      turn.elSpeed = 0;
    }
    x = event.clientX;
    y = event.clientY;
    last = event.timeStamp;
    live.requestFrame();
  }

  function end(event: PointerEvent) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    if (turning) {
      if (event.timeStamp - last > 90) turn.azSpeed = 0;
      releaseTurn();
    } else if (event.type === 'pointerup' && distance < DRAG_THRESHOLD) {
      onTap(event.clientX, event.clientY);
    }
    turning = false;
    delete element.dataset.turning;
  }

  const listening = new AbortController();
  const { signal } = listening;
  element.addEventListener('pointerdown', press, { signal });
  element.addEventListener('pointermove', move, { signal });
  element.addEventListener('pointerup', end, { signal });
  element.addEventListener('pointercancel', end, { signal });
  element.addEventListener('lostpointercapture', end, { signal });
  return () => listening.abort();
}

/** A critically damped spring toward 0. */
function swing(place: number, speed: number, pace: number, delta: number): [number, number] {
  const change = speed + pace * place;
  const decay = Math.exp(-pace * delta);
  return [(place + change * delta) * decay, (speed - pace * change * delta) * decay];
}

/** One step of the way home. Returns true while the engine still moves. */
export function settleTurn(delta: number, still: boolean): boolean {
  const { turn } = live;
  if (turn.held) return false;
  const home = Math.abs(turn.az) < 0.02 && Math.abs(turn.el) < 0.02 && Math.abs(turn.azSpeed) < 0.5;
  if (still || home) {
    Object.assign(turn, { az: 0, el: 0, azSpeed: 0, elSpeed: 0 });
    return false;
  }
  const pace = turn.hurry ? 13 : 5.2;
  [turn.az, turn.azSpeed] = swing(turn.az, turn.azSpeed, pace, delta);
  [turn.el, turn.elSpeed] = swing(turn.el, turn.elSpeed, pace, delta);
  return true;
}
