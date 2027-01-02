import { ICON, Icon } from '@repo/ui';
import { FIRST_ASSEMBLY, PAGE_IDS, pageName, type OpenPage, type PageId } from '../pages';

interface ReadingBarProps {
  page: PageId | null;
  openPage: OpenPage;
  onOpenContents: () => void;
}

/** Names the article and turns pages where the contents do not fit beside the text. */
export function ReadingBar({ page, openPage, onOpenContents }: ReadingBarProps) {
  const index = page ? PAGE_IDS.indexOf(page) : -1;
  const previous = PAGE_IDS[index - 1] as PageId | undefined;
  const next = page ? (PAGE_IDS[index + 1] as PageId | undefined) : FIRST_ASSEMBLY.id;
  return (
    <div className="reading-bar">
      <button type="button" onClick={onOpenContents}>
        Contents
      </button>
      <span>{page ? pageName(page) : 'All assemblies'}</span>
      <button
        type="button"
        aria-label={previous ? `Previous: ${pageName(previous)}` : 'No previous article'}
        disabled={!previous}
        onClick={() => previous && openPage(previous)}
      >
        <Icon icon={ICON.previous} size="lg" strokeWidth={1.75} />
      </button>
      <button
        type="button"
        aria-label={next ? `Next: ${pageName(next)}` : 'No next article'}
        disabled={!next}
        onClick={() => next && openPage(next)}
      >
        <Icon icon={ICON.next} size="lg" strokeWidth={1.75} />
      </button>
    </div>
  );
}
