import { memo } from 'react';
import { getAssembly, isAssemblyId } from '@content/raptor-3/assemblies';
import { PAGE_IDS, pageName, type OpenPage, type PageId } from '../pages';
import { AssemblyArticle } from './assembly-article';
import { MaterialsArticle, NotModeledArticle } from './reference-articles';

interface LeafProps {
  page: PageId;
  component: string | null;
  openPage: OpenPage;
}

function TurnPage({ page, openPage }: Pick<LeafProps, 'page' | 'openPage'>) {
  const index = PAGE_IDS.indexOf(page);
  const neighbors = [
    { label: 'Previous', id: PAGE_IDS[index - 1] as PageId | undefined },
    { label: 'Next', id: PAGE_IDS[index + 1] as PageId | undefined },
  ];
  return (
    <nav className="turn-page" aria-label="Previous and next article">
      {neighbors.map(({ label, id }) =>
        id ? (
          <button key={label} type="button" onClick={() => openPage(id)}>
            <small>{label}</small>
            {pageName(id)}
          </button>
        ) : (
          <span key={label} />
        ),
      )}
    </nav>
  );
}

function LeafBody({ page, component, openPage }: LeafProps) {
  if (isAssemblyId(page)) {
    return (
      <AssemblyArticle assembly={getAssembly(page)} component={component} openPage={openPage} />
    );
  }
  return page === 'materials' ? <MaterialsArticle openPage={openPage} /> : <NotModeledArticle />;
}

/** One article. Memoized: while the page scrolls, only the one being read is drawn again. */
export const Leaf = memo(function Leaf({ page, component, openPage }: LeafProps) {
  return (
    <section className="leaf" id={page} data-page={page}>
      <LeafBody page={page} component={component} openPage={openPage} />
      <TurnPage page={page} openPage={openPage} />
    </section>
  );
});
