import { Fragment } from 'react';
import { getAssembly } from '@content/raptor-3/assemblies';
import { MATERIALS } from '@content/raptor-3/materials';
import { NOT_MODELED } from '@content/raptor-3/not-modeled';
import type { SourceId } from '@content/raptor-3/sources';
import { pageName, type OpenPage } from '../pages';
import { References, SourceList } from './note-parts';

const COPPER_BACKGROUND: SourceId[] = ['grcop', 'flight-15'];

const MATERIAL_SOURCES: SourceId[] = [
  ...new Set([
    ...MATERIALS.flatMap(({ said }) => said.map((statement) => statement.source)),
    ...COPPER_BACKGROUND,
  ]),
];

const NOT_MODELED_SOURCES: SourceId[] = [...new Set(NOT_MODELED.flatMap((entry) => entry.sources))];

export function MaterialsArticle({ openPage }: { openPage: OpenPage }) {
  return (
    <>
      <h2 tabIndex={-1} data-title>
        {pageName('materials')}
      </h2>
      <p>
        SpaceX has developed its own superalloys for Raptor. No source confirms which alloy Raptor 3
        uses, and the compositions have not been published.
      </p>
      {MATERIALS.map((material) => (
        <section key={material.id}>
          <h3>{material.name}</h3>
          <p>
            <strong>{material.status}</strong>
          </p>
          <ul className="statements">
            {material.said.map((statement) => (
              <li key={`${statement.when}-${statement.source}`}>
                <b>
                  {statement.who}, {statement.when}
                </b>
                {statement.what}{' '}
                <References ids={statement.source} sources={MATERIAL_SOURCES} page="materials" />
              </li>
            ))}
          </ul>
          <p>
            {material.why}{' '}
            <References
              ids={material.id === 'copper' ? COPPER_BACKGROUND : undefined}
              sources={MATERIAL_SOURCES}
              page="materials"
            />
          </p>
          <p className="aside">
            On the model:{' '}
            {material.assemblies.map((id, index) => (
              <Fragment key={id}>
                {index > 0 ? ', ' : null}
                <button type="button" className="text-button" onClick={() => openPage(id)}>
                  {getAssembly(id).name}
                </button>
              </Fragment>
            ))}
          </p>
        </section>
      ))}
      <h3>Sources</h3>
      <SourceList sources={MATERIAL_SOURCES} page="materials" />
    </>
  );
}

export function NotModeledArticle() {
  return (
    <>
      <h2 tabIndex={-1} data-title>
        {pageName('not-modeled')}
      </h2>
      <p>
        These parts exist on the engine or on the vehicle, but no public picture shows them clearly
        enough to model. They are left out of the model.
      </p>
      <dl className="definitions" data-stacked>
        {NOT_MODELED.map((entry) => (
          <div key={entry.name}>
            <dt>{entry.name}</dt>
            <dd>
              {entry.text}{' '}
              <References ids={entry.sources} sources={NOT_MODELED_SOURCES} page="not-modeled" />
            </dd>
          </div>
        ))}
      </dl>
      <h3>Sources</h3>
      <SourceList sources={NOT_MODELED_SOURCES} page="not-modeled" />
    </>
  );
}
