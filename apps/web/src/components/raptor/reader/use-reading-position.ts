import { useEffect, type RefObject } from 'react';
import { isPageId, type PageId } from '../pages';
import { getViewer, live, setViewer } from '../viewer-state';

/** Articles that only fly past do not turn the model. The next one has to stay this long. */
const SETTLE_TIME = 110;
/** From this width on, the contents stand beside the text. */
export const WIDE_LAYOUT = 1360;

/** While a jump settles, the scroll position does not choose the article. Value in milliseconds. */
export const jumpLock = { until: 0 };

export function readingPatch(page: PageId | null, component: string | null) {
  const keepsFlowOff = getViewer().flow === false;
  return { page, component, explode: 0, fire: false, flow: keepsFlowOff ? false : null };
}

interface ReadingElements {
  root: HTMLElement;
  picture: HTMLElement;
  stage: HTMLElement;
  controls: HTMLElement;
  leaves: HTMLElement[];
}

function findElements(reader: HTMLElement): ReadingElements | null {
  const root = reader.closest<HTMLElement>('.raptor');
  const picture = root?.querySelector<HTMLElement>('.picture');
  const stage = reader.querySelector<HTMLElement>('.stage');
  const controls = reader.querySelector<HTMLElement>('.controls');
  if (!root || !picture || !stage || !controls) return null;
  const leaves = [...reader.querySelectorAll<HTMLElement>('[data-page]')];
  return { root, picture, stage, controls, leaves };
}

/**
 * On portrait screens the text runs under a fixed picture, so the picture moves in front of it
 * and is cut to its window.
 */
function placePicture(picture: HTMLElement, box: DOMRect, tall: boolean) {
  const front = tall && box.top <= 0.5;
  picture.toggleAttribute('data-front', front);
  const bottom = Math.max(0, box.bottom).toFixed(1);
  picture.style.clipPath = front ? `inset(0 0 calc(100% - ${bottom}px) 0)` : '';
}

/** Tells the camera which part of the window is free. */
function updateFrame({ stage, controls }: ReadingElements, box: DOMRect, tall: boolean) {
  const header = tall ? 44 : 64;
  const footer = controls.offsetHeight + 18;
  const side = window.innerWidth >= WIDE_LAYOUT && !tall ? 40 : 0;
  const frame = {
    x: box.left,
    y: header,
    width: box.width - side,
    height: Math.max(80, stage.offsetHeight - footer - header),
  };
  const old = live.frame;
  const same = old && old.x === frame.x && old.width === frame.width && old.height === frame.height;
  if (same) return;
  live.frame = frame;
  live.requestFrame();
}

/** Finds the article and the component at reading height. */
function findReading(leaves: HTMLElement[], line: number) {
  let leaf: HTMLElement | null = null;
  for (const candidate of leaves) {
    if (candidate.getBoundingClientRect().top > line - 40) break;
    leaf = candidate;
  }
  let component: string | null = null;
  for (const note of leaf?.querySelectorAll<HTMLElement>('[data-component]') ?? []) {
    const { top, bottom } = note.getBoundingClientRect();
    if (top <= line && bottom > line - 30) component = note.dataset.component ?? null;
  }
  const page = leaf?.dataset.page ?? '';
  return { page: isPageId(page) ? page : null, component };
}

/** Lets the model follow the article and the component at reading height. */
export function useReadingPosition(readerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const elements = readerRef.current ? findElements(readerRef.current) : null;
    if (!elements) return undefined;
    const { root, picture, stage, leaves } = elements;
    const listening = new AbortController();
    const { signal } = listening;
    let request = 0;
    let timer = 0;
    let passing: { page: PageId | null; since: number } | null = null;

    function schedule() {
      request ||= window.requestAnimationFrame(look);
    }

    function look() {
      request = 0;
      const box = stage.getBoundingClientRect();
      const tall = window.innerHeight > window.innerWidth;
      const wide = window.innerWidth >= WIDE_LAYOUT && !tall;
      placePicture(picture, box, tall);
      updateFrame(elements as ReadingElements, box, tall);
      root.toggleAttribute('data-reading', box.top < (wide ? 1 : 40));
      root.toggleAttribute('data-leaving', box.top < -1);

      const now = performance.now();
      if (now < jumpLock.until || box.top > 80) return;
      const line = tall
        ? box.bottom + (window.innerHeight - box.bottom) * 0.4
        : window.innerHeight * 0.45;
      const { page, component } = findReading(leaves, line);
      if (page === getViewer().page) {
        passing = null;
        setViewer({ component });
        return;
      }
      if (passing?.page !== page) passing = { page, since: now };
      window.clearTimeout(timer);
      const wait = SETTLE_TIME - (now - passing.since);
      if (wait > 0) {
        timer = window.setTimeout(schedule, wait + 10);
        return;
      }
      passing = null;
      live.zoom = 1;
      setViewer({ ...readingPatch(page, component), cut: null });
    }

    /** A hand on the page ends the lock of a jump early. */
    function unlock() {
      jumpLock.until = Math.min(jumpLock.until, performance.now() + 60);
      window.setTimeout(schedule, 80);
    }

    look();
    window.addEventListener('scroll', schedule, { passive: true, signal });
    window.addEventListener('resize', schedule, { signal });
    window.addEventListener('wheel', unlock, { passive: true, signal });
    window.addEventListener('touchmove', unlock, { passive: true, signal });
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    return () => {
      listening.abort();
      observer.disconnect();
      window.cancelAnimationFrame(request);
      window.clearTimeout(timer);
    };
  }, [readerRef]);
}
