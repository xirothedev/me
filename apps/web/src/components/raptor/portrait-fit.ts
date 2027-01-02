import type { PanelEdge } from './viewer-state';

const HEADER = 44;
/** Shares of the window height: the room the shots are framed for, and the middle of the engine. */
const USUAL_ROOM = 0.56;
const USUAL_CENTER = 0.33;
const LEAST_ROOM = 0.34;

/**
 * Where the engine stands above the text on portrait screens, and how far the camera steps back.
 * A short window gets a smaller engine, not a covered one. At the usual shape of a phone the
 * camera stays where the shot wants it.
 */
export function fitPortrait(height: number, position: number, panels: PanelEdge[]) {
  const usual = USUAL_ROOM * height;
  const last = panels.length - 1;
  if (last < 0) return { y: USUAL_CENTER * height, distance: 1 };
  const index = Math.min(last, Math.floor(position));
  const progress = Math.min(1, Math.max(0, (position - index - 0.17) / 0.66));
  const from = panels[index].top;
  const to = panels[Math.min(last, index + 1)].top;
  const room = from + (to - from) * progress - HEADER;
  const free = Math.min(usual, Math.max(LEAST_ROOM * height, room));
  const share = free / usual;
  const offset = (USUAL_CENTER * height - HEADER - usual / 2) * share;
  return { y: HEADER + free / 2 + offset, distance: 1 / share };
}
