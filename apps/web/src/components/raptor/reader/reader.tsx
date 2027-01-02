'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { getAssembly, isAssemblyId } from '@content/raptor-3/assemblies';
import { ASSEMBLY_FLOWS } from '@content/raptor-3/flows';
import { PAGE_IDS, type OpenPage } from '../pages';
import { getViewer, live, setViewer, useViewer } from '../viewer-state';
import { Contents } from './contents';
import { Leaf } from './leaf';
import { ModelControls, ZoomControls } from './model-controls';
import { FlowLegend } from './note-parts';
import { OverviewArticle } from './overview-article';
import { ReadingBar } from './reading-bar';
import { usePageAddress } from './use-page-address';
import { jumpLock, readingPatch, useReadingPosition } from './use-reading-position';

const JUMP_TIME = 250;

/** The model's own window, with its name tag, legend and controls. */
function Stage() {
  const { page, component, flow, fire, explode, status } = useViewer();
  const tag = useRef<HTMLDivElement>(null);
  const assembly = isAssemblyId(page) ? getAssembly(page) : null;
  const note = assembly?.components.find(({ id }) => id === component);
  const name = note?.name ?? assembly?.name;
  const runs = assembly ? ASSEMBLY_FLOWS[assembly.id]?.runs : undefined;
  const flowing = flow === null && !fire && !explode && status === 'ready';

  useEffect(() => {
    live.tag = tag.current;
    return () => {
      live.tag = null;
    };
  }, []);

  return (
    <div className="stage">
      <div ref={tag} className="name-tag" aria-hidden="true">
        {name}
      </div>
      <p className="sr-only" role="status">
        {name ? `Outlined on the model: ${name}` : null}
      </p>
      {runs && flowing ? (
        <div className="stage-legend" aria-hidden="true">
          <FlowLegend runs={runs} compact />
        </div>
      ) : null}
      <ZoomControls />
      <ModelControls />
    </div>
  );
}

/** Scrolls to an article or a component. The place to stop at is scroll-margin-top in the CSS. */
function jumpTo(page: string, component: string | null) {
  const leaf = document.getElementById(page);
  const note = component
    ? leaf?.querySelector<HTMLElement>(`[data-component="${CSS.escape(component)}"]`)
    : null;
  const title = note
    ? note.querySelector('button')
    : leaf?.querySelector<HTMLElement>('[data-title]');
  (note ?? leaf)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  title?.focus({ preventScroll: true });
}

interface ReaderProps {
  /** The introduction of the reading area. */
  children: ReactNode;
  /** Shown above the contents on wide screens. */
  header: ReactNode;
}

/** Contents, articles and model side by side. The model follows what is being read. */
export function Reader({ children, header }: ReaderProps) {
  const { page, component } = useViewer();
  const [contentsOpen, setContentsOpen] = useState(false);
  const reader = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);

  const openPage = useCallback<OpenPage>((target, targetComponent = null) => {
    drawer.current?.close();
    jumpLock.until = performance.now() + JUMP_TIME;
    live.zoom = 1;
    const sameArticle = target === getViewer().page;
    setViewer({
      ...readingPatch(target, targetComponent),
      ...(sameArticle ? {} : { cut: null }),
    });
    jumpTo(target, targetComponent);
  }, []);

  useEffect(() => {
    live.openFocus = (focus) => {
      const sameArticle = focus.assembly === getViewer().page;
      openPage(focus.assembly, sameArticle ? focus.component : null);
    };
    return () => {
      live.openFocus = () => {};
    };
  }, [openPage]);

  useReadingPosition(reader);
  usePageAddress(page, openPage);

  function openContents() {
    setContentsOpen(true);
    drawer.current?.showModal();
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <section ref={reader} id="notes" className="reader" aria-label="Component notes">
      <aside className="contents-column">
        <div>
          {header}
          <Contents page={page} component={component} openPage={openPage} />
        </div>
      </aside>
      <Stage />
      <ReadingBar page={page} openPage={openPage} onOpenContents={openContents} />
      <article className="articles">
        <div className="leaf">
          <OverviewArticle openPage={openPage}>{children}</OverviewArticle>
        </div>
        {PAGE_IDS.map((id) => (
          <Leaf key={id} page={id} component={page === id ? component : null} openPage={openPage} />
        ))}
      </article>
      <dialog
        ref={drawer}
        className="contents-drawer"
        aria-label="Contents"
        onClose={() => setContentsOpen(false)}
        onClick={closeOnBackdrop}
      >
        <div>
          <button type="button" className="toggle" onClick={() => drawer.current?.close()}>
            Close
          </button>
          {contentsOpen ? <Contents page={page} component={component} openPage={openPage} /> : null}
        </div>
      </dialog>
    </section>
  );
}
