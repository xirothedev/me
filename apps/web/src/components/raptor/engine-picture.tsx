'use client';

import { useEffect, useRef } from 'react';
import { SHOTS } from '@content/raptor-3/shots';
import { STORY } from '@content/raptor-3/story';
import { dropModelDownload, startModelDownload } from './model-download';
import { ChapterStill, RepaintProbe, Still } from './stand-in';
import { attachTurntable } from './turntable';
import { useStoryScroll } from './use-story-scroll';
import {
  failViewer,
  live,
  resetViewer,
  setViewer,
  useViewer,
  type CalloutTarget,
} from './viewer-state';

const CALLOUTS = STORY.flatMap((chapter) =>
  (chapter.callouts ?? []).map((callout) => ({ ...callout, chapter: chapter.id })),
);
const DEFAULT_LINE = 50;
/** Chapters before this one ignore taps on the model. */
const FIRST_TAP_POSITION = SHOTS.length - 2.3;

/** The 3D code arrives in its own file, only on this page and only where WebGL 2 works. */
function loadWorld() {
  return import('./world/world');
}

function canDraw(): boolean {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}

function Callouts() {
  const list = useRef<HTMLDivElement>(null);
  const dimensions = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const elements = [...(list.current?.children ?? [])] as HTMLElement[];
    live.callouts = CALLOUTS.map((callout, index): CalloutTarget => ({
      element: elements[index],
      chapter: callout.chapter,
      at: callout.at,
      side: callout.side === 'left' ? -1 : 1,
      length: callout.length ?? DEFAULT_LINE,
    }));
    live.dimensions = dimensions.current;
    return () => {
      live.callouts = [];
      live.dimensions = null;
    };
  }, []);

  return (
    <>
      <div ref={list}>
        {CALLOUTS.map((callout) => (
          <div
            key={`${callout.chapter}-${callout.text}`}
            className="callout"
            data-wide={callout.wideOnly}
          >
            <i />
            <span>{callout.text}</span>
          </div>
        ))}
      </div>
      <svg ref={dimensions} className="dimensions">
        {[
          { label: '2.9 m', anchor: 'start' as const },
          { label: '1.3 m', anchor: 'middle' as const },
        ].map(({ label, anchor }) => (
          <g key={label}>
            <line />
            <line />
            <line />
            <text textAnchor={anchor}>{label}</text>
          </g>
        ))}
      </svg>
    </>
  );
}

function World() {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let world: { dispose: () => void } | null = null;
    let left = false;
    async function open() {
      const { createWorld } = await loadWorld();
      if (!left && container.current) world = createWorld(container.current);
    }
    open().catch((error: unknown) => {
      console.error(error);
      if (!left) failViewer('the 3D code did not start', error);
    });
    return () => {
      left = true;
      world?.dispose();
    };
  }, []);

  return <div ref={container} className="canvas" />;
}

function Progress({ progress }: { progress: number }) {
  return (
    <div className="progress">
      <span>Loading the 3D model: {Math.round(progress * 100)}%</span>
      <i style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}

/** The fixed 3D picture behind the text. The text around it says everything the picture shows. */
export function EnginePicture() {
  const picture = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement | null>(null);
  const { drawable, status, progress, build } = useViewer();

  useEffect(() => {
    root.current = picture.current?.closest<HTMLElement>('.raptor') ?? null;
    live.root = root.current;
    if (canDraw()) {
      startModelDownload();
      setViewer({ drawable: true });
    } else {
      failViewer('this browser did not open WebGL 2');
    }
    return () => {
      dropModelDownload();
      resetViewer();
    };
  }, []);

  useStoryScroll(root);

  useEffect(() => {
    if (!picture.current) return undefined;
    return attachTurntable(picture.current, (x, y) => {
      if (live.position < FIRST_TAP_POSITION) return;
      const focus = live.pickAt(x, y);
      if (focus) live.openFocus(focus);
    });
  }, []);

  return (
    <div ref={picture} className="picture" aria-hidden="true" data-status={status}>
      {status === 'failed' ? <ChapterStill /> : <Still chapter={0} />}
      {drawable && status !== 'failed' ? <World key={build} /> : null}
      <RepaintProbe />
      <Callouts />
      {status === 'loading' ? <Progress progress={progress} /> : null}
    </div>
  );
}
