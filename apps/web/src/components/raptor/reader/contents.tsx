'use client';

import { useDeferredValue, useEffect, useId, useRef, useState } from 'react';
import { ASSEMBLIES, ASSEMBLY_GROUPS, COMPONENT_COUNT } from '@content/raptor-3/assemblies';
import type { Assembly, AssemblyId } from '@content/raptor-3/types';
import { REFERENCE_PAGES, type OpenPage, type PageId } from '../pages';
import { searchNotes } from './search';

interface ContentsProps {
  page: PageId | null;
  component: string | null;
  openPage: OpenPage;
}

type Results = Map<AssemblyId, string[]> | null;

function countLabel(results: Results): string {
  if (!results) return `${ASSEMBLIES.length} assemblies, ${COMPONENT_COUNT} components`;
  const count = [...results.values()].reduce((sum, hits) => sum + Math.max(1, hits.length), 0);
  if (!count) return 'No results. Try a shorter word.';
  return count === 1 ? '1 result' : `${count} results`;
}

function AssemblyRow({
  assembly,
  hits,
  page,
  component,
  openPage,
}: ContentsProps & { assembly: Assembly; hits: string[] | undefined }) {
  const active = page === assembly.id;
  const searching = hits !== undefined;
  const shown = assembly.components.filter(({ id }) => (searching ? hits.includes(id) : active));
  return (
    <li>
      <button
        type="button"
        aria-current={active && !component ? 'page' : undefined}
        data-active={active || undefined}
        onClick={() => openPage(assembly.id)}
      >
        {assembly.name}
      </button>
      {shown.length ? (
        <ul>
          {shown.map(({ id, name }) => (
            <li key={id}>
              <button
                type="button"
                aria-current={active && component === id ? 'true' : undefined}
                onClick={() => openPage(assembly.id, id)}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

/** Keeps the row of what is being read in view inside the list, without moving the page. */
function revealCurrent(list: HTMLElement) {
  const row = list.querySelector<HTMLElement>('[aria-current]');
  if (!row) return;
  const box = list.getBoundingClientRect();
  const { top, bottom } = row.getBoundingClientRect();
  if (top < box.top + 12) list.scrollTop += top - box.top - 90;
  else if (bottom > box.bottom - 40) list.scrollTop += bottom - box.bottom + 120;
}

/** The list of all articles, with a search field. */
export function Contents({ page, component, openPage }: ContentsProps) {
  const [text, setText] = useState('');
  const results = searchNotes(useDeferredValue(text));
  const list = useRef<HTMLDivElement>(null);
  const inputId = useId();

  const current = component ?? page;
  useEffect(() => {
    if (!current) return undefined;
    const request = window.requestAnimationFrame(() => {
      if (list.current) revealCurrent(list.current);
    });
    return () => window.cancelAnimationFrame(request);
  }, [current]);

  return (
    <div ref={list} className="contents">
      <label htmlFor={inputId}>Find an assembly or a component</label>
      <input
        id={inputId}
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="For example: bearing"
        autoComplete="off"
      />
      <p className="contents-count" role="status">
        {countLabel(results)}
      </p>
      {ASSEMBLY_GROUPS.map((group) => {
        const assemblies = group.assemblies.filter(({ id }) => !results || results.has(id));
        if (!assemblies.length) return null;
        return (
          <section key={group.id}>
            <h3>{group.name}</h3>
            <ul>
              {assemblies.map((assembly) => (
                <AssemblyRow
                  key={assembly.id}
                  assembly={assembly}
                  hits={results?.get(assembly.id)}
                  page={page}
                  component={component}
                  openPage={openPage}
                />
              ))}
            </ul>
          </section>
        );
      })}
      {results ? null : (
        <section>
          <h3>Reference</h3>
          <ul>
            {REFERENCE_PAGES.map(({ id, name }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={page === id ? 'page' : undefined}
                  data-active={page === id || undefined}
                  onClick={() => openPage(id)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
