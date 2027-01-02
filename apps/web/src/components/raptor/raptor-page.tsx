import { FLUID_NAME } from '@content/raptor-3/flows';
import { meta } from '@content/raptor-3/meta';
import { SOURCES, type Source } from '@content/raptor-3/sources';
import { STORY, type Chapter } from '@content/raptor-3/story';
import { ArticleMeta } from '@/components/site/article-meta';
import { SiteFooter } from '@/components/site/site-footer';
import { EnginePicture } from './engine-picture';
import { FlamePicker } from './flame-picker';
import { FLUID_NIGHT } from './fluid-colors';
import { Reader } from './reader/reader';
import { ModelNotice } from './stand-in';
import { TurnControl } from './turn-control';
import './raptor.css';

const CHAPTERS = STORY.slice(0, -1);
const NOTES = STORY[STORY.length - 1];

function Words({ chapter }: { chapter: Chapter }) {
  const { title, body, facts, hint, foot, legend } = chapter;
  const Title = chapter === STORY[0] ? 'h1' : 'h2';
  return (
    <>
      <Title>{title}</Title>
      {body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {facts ? (
        <dl>
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {hint ? <p className="hint">{hint}</p> : null}
      {foot ? <p className="foot">{foot}</p> : null}
      {legend ? (
        <ul className="fluids">
          {legend.map((fluid) => (
            <li key={fluid}>
              <i style={{ background: FLUID_NIGHT[fluid] }} />
              {FLUID_NAME[fluid]}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function Scope() {
  const sources: Source[] = Object.values(SOURCES);
  return (
    <section className="scope" aria-label="Scope and sources">
      <div>
        <h2>Scope and accuracy</h2>
        <p>
          The outside follows public photos and the overall size that SpaceX publishes. Pumps,
          turbines, the injector, cooling channels and wall thickness are estimates from how the
          cycle works, because SpaceX has not published drawings.
        </p>
        <p>
          Rotor speed, flow speed and the colors of the propellants are display choices. The exhaust
          is matched by eye to clips of Starship Flights 15 and 16. Both stages on those flights
          used Raptor 3.
        </p>
        <p>
          This is an independent learning project with no connection to SpaceX. The model is an
          illustration. Do not use it to design or make parts.
        </p>
      </div>
      <div>
        <h2>Sources</h2>
        <ul>
          {sources.map(({ name, url, date, note }) => (
            <li key={`${name}-${date}`}>
              {url ? (
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {name}
                </a>
              ) : (
                <strong>{name}</strong>
              )}
              <span>
                {date}. {note}.
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "Raptor 3, Cut Open": a Blog told over one 3D model, then a reading area for its components. */
export function RaptorPage() {
  return (
    <div className="raptor" data-tone={STORY[0].tone}>
      <EnginePicture />
      <header className="top">
        <ArticleMeta meta={meta} />
        <a href="#notes" className="jump">
          {NOTES.nav}
        </a>
      </header>
      <TurnControl />
      <ModelNotice />
      <nav className="chapter-marks" aria-label="Chapters">
        {STORY.map(({ id, nav }) => (
          <a key={id} href={`#${id}`} data-chapter-mark>
            <span>{nav}</span>
            <i />
          </a>
        ))}
      </nav>
      <main id="main" className="story">
        {CHAPTERS.map((chapter) => (
          <section key={chapter.id} id={chapter.id} className="chapter" data-tone={chapter.tone}>
            <div>
              <div className="words" data-panel>
                <Words chapter={chapter} />
                {chapter.id === 'exhaust' ? <FlamePicker /> : null}
              </div>
            </div>
          </section>
        ))}
        <Reader
          header={
            <div className="author">
              <ArticleMeta meta={meta} />
            </div>
          }
        >
          <Words chapter={NOTES} />
        </Reader>
      </main>
      <div className="ending px-page sm:py-page pt-10 pb-5">
        <Scope />
        <SiteFooter />
      </div>
    </div>
  );
}
