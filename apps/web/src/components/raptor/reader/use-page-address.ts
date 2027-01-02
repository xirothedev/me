import { useEffect } from 'react';
import { isPageId, type OpenPage, type PageId } from '../pages';

const WRITE_DELAY = 900;
const INPUT_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

function addressPage(): PageId | null {
  const name = decodeURIComponent(window.location.hash.slice(1));
  return isPageId(name) ? name : null;
}

/** Opens the article named in the address, and keeps the address on the article being read. */
export function usePageAddress(page: PageId | null, openPage: OpenPage) {
  useEffect(() => {
    const wanted = addressPage();
    if (!wanted) return undefined;
    openPage(wanted);
    // Fonts change the height of everything above the article. Take the place again, unless the
    // reader has already moved.
    const listening = new AbortController();
    const { signal } = listening;
    for (const name of INPUT_EVENTS) {
      window.addEventListener(name, () => listening.abort(), { passive: true, signal });
    }
    document.fonts.ready.then(() => {
      if (signal.aborted) return;
      document.getElementById(wanted)?.scrollIntoView({ block: 'start', behavior: 'instant' });
      listening.abort();
    });
    return () => listening.abort();
  }, [openPage]);

  useEffect(() => {
    // Browsers treat this as a small navigation, so it waits until the page has stayed a moment.
    const timer = window.setTimeout(() => {
      if (addressPage() === page) return;
      window.history.replaceState(window.history.state, '', `#${page ?? 'notes'}`);
    }, WRITE_DELAY);
    return () => window.clearTimeout(timer);
  }, [page]);
}
