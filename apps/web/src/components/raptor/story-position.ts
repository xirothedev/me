/** Share of a chapter's height during which its picture stands still. */
export const CHAPTER_HOLD = 0.34;

/** Where a chapter sits on the page, in pixels. */
export interface Stop {
  top: number;
  height: number;
}

/** Position along the story, from 0 to the last chapter, for a scroll offset. */
export function storyPosition(offset: number, stops: Stop[]): number {
  const last = stops.length - 1;
  let index = 0;
  while (index < last && stops[index + 1].top <= offset) index += 1;
  const { top, height } = stops[index];
  const progress = height ? (offset - top) / height : 0;
  const position = index + (index < last ? progress - CHAPTER_HOLD / 2 : 0);
  return Math.min(last, Math.max(0, position));
}
