import type { ReactNode } from 'react';
import { ASSEMBLY_GROUPS, BASIS } from '@content/raptor-3/assemblies';
import type { Basis } from '@content/raptor-3/types';
import { FIRST_ASSEMBLY, REFERENCE_PAGES, type OpenPage, type PageId } from '../pages';
import { BasisBadge } from './note-parts';

interface PageCardsProps {
  pages: readonly { id: PageId; name: string; short: string }[];
  openPage: OpenPage;
}

function PageCards({ pages, openPage }: PageCardsProps) {
  return (
    <ul className="page-cards">
      {pages.map(({ id, name, short }) => (
        <li key={id}>
          <button type="button" onClick={() => openPage(id)}>
            <strong>{name}</strong>
            <span>{short}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The first page of the reading area: how to read the labels, and everything there is to read. */
export function OverviewArticle({
  children,
  openPage,
}: {
  children: ReactNode;
  openPage: OpenPage;
}) {
  return (
    <>
      {children}
      <p>
        <button type="button" className="start" onClick={() => openPage(FIRST_ASSEMBLY.id)}>
          Start with the first one: {FIRST_ASSEMBLY.name}
        </button>
      </p>
      <h3>What the labels mean</h3>
      <dl className="definitions">
        {(Object.keys(BASIS) as Basis[]).map((basis) => (
          <div key={basis}>
            <dt>
              <BasisBadge basis={basis} />
            </dt>
            <dd>{BASIS[basis].meaning}</dd>
          </div>
        ))}
      </dl>
      <p className="aside">
        The engraved text and painted lines on the model are illustrative. They are not SpaceX
        markings.
      </p>
      <h3>All assemblies</h3>
      {ASSEMBLY_GROUPS.map((group) => (
        <section key={group.id}>
          <h4>{group.name}</h4>
          <PageCards pages={group.assemblies} openPage={openPage} />
        </section>
      ))}
      <h4>Reference</h4>
      <PageCards pages={REFERENCE_PAGES} openPage={openPage} />
    </>
  );
}
