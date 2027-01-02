import { memo } from 'react';
import { ASSEMBLY_FLOWS } from '@content/raptor-3/flows';
import { MATERIALS, type Material } from '@content/raptor-3/materials';
import type { SourceId } from '@content/raptor-3/sources';
import type { Assembly, Component, FactKind } from '@content/raptor-3/types';
import type { OpenPage } from '../pages';
import { BasisBadge, FlowLegend, References, SourceList } from './note-parts';

const FACT_KIND: Record<FactKind, string> = {
  official: 'Published value',
  estimate: 'Estimate',
  general: 'General value',
  press: 'From the press',
};

interface SectionProps {
  assembly: Assembly;
  sources: SourceId[];
}

interface ComponentNoteProps extends SectionProps {
  note: Component;
  active: boolean;
  openPage: OpenPage;
}

/** Memoized: while the page scrolls, only the two components that change are drawn again. */
const ComponentNote = memo(function ComponentNote({
  assembly,
  sources,
  note,
  active,
  openPage,
}: ComponentNoteProps) {
  return (
    <section data-component={note.id} data-active={active || undefined}>
      <h4>
        <button type="button" aria-pressed={active} onClick={() => openPage(assembly.id, note.id)}>
          {note.name}
        </button>
        <BasisBadge basis={note.basis} />
      </h4>
      <p>
        {note.text} <References ids={note.sources} sources={sources} page={assembly.id} />
      </p>
    </section>
  );
});

function Flow({ assembly }: { assembly: Assembly }) {
  const flow = ASSEMBLY_FLOWS[assembly.id];
  if (!flow) return null;
  return (
    <>
      <FlowLegend runs={flow.runs} />
      <p className="aside">
        Directions follow the full-flow staged combustion cycle. Routes inside the metal are
        estimates. SpaceX has not published them.
      </p>
    </>
  );
}

function Facts({ assembly, sources }: SectionProps) {
  if (!assembly.facts.length) return <p>No public figure was found for this assembly alone.</p>;
  return (
    <dl className="facts">
      {assembly.facts.map((fact) => (
        <div key={fact.label}>
          <dt>
            {fact.label}
            {fact.note ? <small>{fact.note}</small> : null}
          </dt>
          <dd>
            {fact.value}
            <small>
              {FACT_KIND[fact.kind]}{' '}
              <References ids={fact.source} sources={sources} page={assembly.id} />
            </small>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function statementSources({ said }: Material) {
  return said.map((statement) => statement.source);
}

function materialsOf(assembly: Assembly) {
  return MATERIALS.filter((material) => material.assemblies.includes(assembly.id));
}

function Materials({ assembly, sources, openPage }: SectionProps & { openPage: OpenPage }) {
  const materials = materialsOf(assembly);
  if (!materials.length) return null;
  return (
    <>
      <h3>Materials</h3>
      {materials.map((material) => (
        <p key={material.id}>
          <strong>{material.name}.</strong> {material.status}{' '}
          <References ids={statementSources(material)} sources={sources} page={assembly.id} />
        </p>
      ))}
      <p>
        <button type="button" className="text-button" onClick={() => openPage('materials')}>
          Read about materials and superalloys
        </button>
      </p>
    </>
  );
}

function collectSources(assembly: Assembly): SourceId[] {
  return [
    ...new Set([
      ...assembly.facts.map((fact) => fact.source),
      ...assembly.components.flatMap((component) => component.sources ?? []),
      ...materialsOf(assembly).flatMap(statementSources),
      ...assembly.sources,
    ]),
  ];
}

interface AssemblyArticleProps {
  assembly: Assembly;
  /** The component at reading height, when this article is being read. */
  component: string | null;
  openPage: OpenPage;
}

export function AssemblyArticle({ assembly, component, openPage }: AssemblyArticleProps) {
  const sources = collectSources(assembly);
  return (
    <>
      <h2 tabIndex={-1} data-title>
        {assembly.name}
      </h2>
      <Flow assembly={assembly} />
      <h3>Function</h3>
      {assembly.role.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <h3>How it works</h3>
      {assembly.how.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <h3>Place in the cycle</h3>
      <ol className="cycle">
        <li>{assembly.cycle.from}</li>
        <li aria-current="step">{assembly.cycle.here}</li>
        <li>{assembly.cycle.to}</li>
      </ol>
      <p>{assembly.cycle.text}</p>
      <h3>Published figures</h3>
      <Facts assembly={assembly} sources={sources} />
      <Materials assembly={assembly} sources={sources} openPage={openPage} />
      <h3>Components ({assembly.components.length})</h3>
      <p className="aside">The component at reading height is outlined on the model.</p>
      <div className="component-notes">
        {assembly.components.map((note) => (
          <ComponentNote
            key={note.id}
            assembly={assembly}
            sources={sources}
            note={note}
            active={component === note.id}
            openPage={openPage}
          />
        ))}
      </div>
      <h3>Estimates in the model</h3>
      <p>{assembly.model}</p>
      <h3>Sources</h3>
      <SourceList sources={sources} page={assembly.id} />
    </>
  );
}
