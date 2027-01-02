'use client';

import { useEffect, useRef } from 'react';
import { STORY } from '@content/raptor-3/story';
import { live, useViewer } from './viewer-state';

const MEDIA = '/media/raptor-3';

function pictureUrl(shape: 'tall' | 'wide', chapter: number): string {
  return chapter ? `${MEDIA}/stills/${shape}-${chapter}.webp` : `${MEDIA}/poster-${shape}.webp`;
}

/** A still picture of a chapter: the poster while the model loads, and all there is without one. */
export function Still({ chapter }: { chapter: number }) {
  return (
    <picture className="still">
      <source media="(orientation: portrait)" srcSet={pictureUrl('tall', chapter)} />
      <img src={pictureUrl('wide', chapter)} alt="" />
    </picture>
  );
}

/** Without the model the page still turns its pictures. */
export function ChapterStill() {
  const { chapter } = useViewer();
  const { tone } = STORY[chapter];

  useEffect(() => {
    if (live.root) live.root.dataset.tone = tone;
  }, [tone]);

  return <Still key={chapter} chapter={chapter} />;
}

/** Says why there is no model, and offers another try. */
export function ModelNotice() {
  const { status, failure } = useViewer();
  if (status !== 'failed') return null;
  return (
    <div className="model-notice" role="alert">
      <p>
        <b>The 3D model is not available.</b> Still pictures take its place. Reason: {failure}.
      </p>
      <button type="button" className="toggle" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  );
}

const CHECK_TIMES = [0, 300, 1200, 3000, 8000];

/** Lightness of a CSS color from 0 to 1. */
function lightness(color: string): number {
  const [red = 0, green = 0, blue = 0] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return (0.21 * red + 0.72 * green + 0.07 * blue) / 255;
}

/**
 * Dark mode add-ons may paint light grounds dark and leave the words dark too. The probe has fixed
 * colors, so a dark ground on it means that the words have to turn light.
 */
export function RepaintProbe() {
  const probe = useRef<HTMLElement>(null);

  useEffect(() => {
    const check = () => {
      if (!probe.current) return;
      const { backgroundColor, color } = window.getComputedStyle(probe.current);
      const unreadable = lightness(backgroundColor) < 0.5 && lightness(color) < 0.4;
      live.root?.toggleAttribute('data-repainted', unreadable);
    };
    const timers = CHECK_TIMES.map((time) => window.setTimeout(check, time));
    return () => timers.forEach(window.clearTimeout);
  }, []);

  return <i ref={probe} className="repaint-probe" />;
}
