import { useEffect, type RefObject } from 'react';
import { STORY } from '@content/raptor-3/story';
import { storyPosition, type Stop } from './story-position';
import { fitPortrait } from './portrait-fit';
import { live, setViewer } from './viewer-state';

/** The text of a chapter fades while its end passes this part of the window. */
const FADE_FROM = 0.96;
const FADE_TO = 0.76;
/** Height of the soft edge above the text on portrait screens. */
const SOFT_EDGE = 56;
const HEADER = 56;

interface ChapterElements {
  section: HTMLElement;
  /** The last chapter is the reading area and has no panel. */
  panel: HTMLElement | null;
}

function findChapters(root: HTMLElement): ChapterElements[] {
  return STORY.flatMap(({ id }) => {
    const section = root.querySelector<HTMLElement>(`#${id}`);
    return section ? [{ section, panel: section.querySelector<HTMLElement>('[data-panel]') }] : [];
  });
}

/** Measures the chapters and the places of their texts. */
function measure(chapters: ChapterElements[]): Stop[] {
  const tall = window.innerHeight > window.innerWidth;
  live.panels = chapters.flatMap(({ section, panel }) => {
    if (!panel) return [];
    const height = panel.offsetHeight;
    // A chapter whose words do not fit the window scrolls like ordinary text.
    const long = height > window.innerHeight - HEADER * (tall ? 1 : 2);
    section.toggleAttribute('data-long', long);
    return [
      {
        right: panel.offsetLeft + panel.offsetWidth,
        top: tall ? window.innerHeight - height + SOFT_EDGE : (window.innerHeight - height) / 2,
      },
    ];
  });
  // A font that arrived late or a turned phone changes the labels.
  for (const callout of live.callouts) callout.width = undefined;
  return chapters.map(({ section }) => {
    const { top, height } = section.getBoundingClientRect();
    return { top: top + window.scrollY, height };
  });
}

/** Puts the still picture where the model will stand. */
function placeStill(root: HTMLElement) {
  const { innerHeight: height, innerWidth: width } = window;
  const tall = height > width;
  const { y, distance } = tall
    ? fitPortrait(height, 0, live.panels)
    : { y: height / 2, distance: 1 };
  const shift = (y - height * (tall ? 0.33 : 0.5)).toFixed(1);
  root.style.setProperty(
    '--still-place',
    `translateY(${shift}px) scale(${(1 / distance).toFixed(3)})`,
  );
}

function fadePanels(chapters: ChapterElements[], stops: Stop[], scrollY: number, still: boolean) {
  for (const [index, { panel }] of chapters.entries()) {
    if (!panel) continue;
    const end = (stops[index].top + stops[index].height - scrollY) / window.innerHeight;
    const fade = still ? 0 : Math.min(1, Math.max(0, (FADE_FROM - end) / (FADE_FROM - FADE_TO)));
    panel.style.opacity = fade ? (1 - fade).toFixed(3) : '';
    panel.style.visibility = fade === 1 ? 'hidden' : '';
  }
}

/** Links the scroll position to the camera, the texts and the chapter marks. */
export function useStoryScroll(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const chapters = findChapters(root);
    const marks = [...root.querySelectorAll('[data-chapter-mark]')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listening = new AbortController();
    const { signal } = listening;
    let stops: Stop[] = [];
    let current = -1;

    function follow() {
      live.still = reduced.matches;
      live.goal = storyPosition(window.scrollY, stops);
      if (!live.turn.held) live.turn.hurry = true;
      fadePanels(chapters, stops, window.scrollY, live.still);
      const nearest = Math.round(live.goal);
      if (nearest !== current) {
        marks[current]?.removeAttribute('aria-current');
        marks[nearest]?.setAttribute('aria-current', 'true');
        current = nearest;
        setViewer({ chapter: nearest });
      }
      live.requestFrame();
    }

    function remeasure() {
      stops = measure(chapters);
      placeStill(root as HTMLElement);
      follow();
    }

    remeasure();
    live.position = live.goal;
    window.addEventListener('scroll', follow, { passive: true, signal });
    window.addEventListener('resize', remeasure, { signal });
    reduced.addEventListener('change', follow, { signal });
    document.fonts.ready.then(() => {
      if (!signal.aborted) remeasure();
    });
    return () => listening.abort();
  }, [rootRef]);
}
