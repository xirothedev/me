import type { CSSProperties } from 'react';
import { BASIS } from '@content/raptor-3/assemblies';
import { FLUID_NAME, type Run } from '@content/raptor-3/flows';
import { getSource, type SourceId } from '@content/raptor-3/sources';
import type { Basis } from '@content/raptor-3/types';
import { FLUID_DAY, FLUID_NIGHT } from '../fluid-colors';
import type { PageId } from '../pages';

export function BasisBadge({ basis }: { basis: Basis }) {
  return (
    <span className="basis" data-basis={basis}>
      {BASIS[basis].label}
    </span>
  );
}

interface ReferencesProps {
  ids: SourceId | SourceId[] | undefined;
  /** All sources of the page, in the order of its list. */
  sources: SourceId[];
  page: PageId;
}

function sourceAnchor(page: PageId, id: SourceId): string {
  return `source-${page}-${id}`;
}

/** Small numbers that lead to the list of sources under the article. */
export function References({ ids, sources, page }: ReferencesProps) {
  if (!ids?.length) return null;
  const list = typeof ids === 'string' ? [ids] : ids;
  return (
    <span className="references">
      {list.map((id) => {
        const number = sources.indexOf(id) + 1;
        return (
          <a
            key={id}
            href={`#${sourceAnchor(page, id)}`}
            aria-label={`Source ${number}: ${getSource(id).name}`}
          >
            {number}
          </a>
        );
      })}
    </span>
  );
}

export function SourceName({ id }: { id: SourceId }) {
  const { name, url } = getSource(id);
  if (!url) return <strong>{name}</strong>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {name}
    </a>
  );
}

export function SourceList({ sources, page }: { sources: SourceId[]; page: PageId }) {
  return (
    <ol className="source-list">
      {sources.map((id) => {
        const { date, note, excerpt } = getSource(id);
        return (
          <li key={id} id={sourceAnchor(page, id)} tabIndex={-1}>
            <SourceName id={id} />, {date}. {note}.
            {excerpt ? ' Read through a search excerpt, because the post would not open.' : null}
          </li>
        );
      })}
    </ol>
  );
}

function fluidStyle({ fluid }: Run): CSSProperties {
  return {
    '--fluid-night': FLUID_NIGHT[fluid],
    '--fluid-day': FLUID_DAY[fluid],
  } as CSSProperties;
}

/** What runs through an assembly: the color on the model, the name, and the way it goes. */
export function FlowLegend({ runs, compact }: { runs: Run[]; compact?: boolean }) {
  return (
    <ul className="flow-legend">
      {runs.map((run) => (
        <li key={`${run.fluid}-${run.only ?? 'all'}`}>
          <i style={fluidStyle(run)} />
          <b>{FLUID_NAME[run.fluid]}</b>
          {compact ? null : ` ${run.way}`}
        </li>
      ))}
    </ul>
  );
}
