'use client';

import { FLAME_IDS, FLAME_NAME } from './flames';
import { setViewer, useViewer } from './viewer-state';

/** The three looks of the exhaust, next to the chapter that explains it. */
export function FlamePicker() {
  const { flame } = useViewer();
  return (
    <div className="button-row" role="group" aria-label="Phase of flight">
      {FLAME_IDS.map((id) => (
        <button
          key={id}
          type="button"
          className="toggle"
          aria-pressed={flame === id}
          onClick={() => setViewer({ flame: id })}
        >
          {FLAME_NAME[id]}
        </button>
      ))}
    </div>
  );
}
