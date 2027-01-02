'use client';

import { useState, type KeyboardEvent } from 'react';
import { holdTurn, releaseTurn } from './turntable';
import { live } from './viewer-state';

const STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -15,
  ArrowRight: 15,
  PageDown: -90,
  PageUp: 90,
};

/** Turns the engine from the keyboard. It shows when focused, and the engine swings home on blur. */
export function TurnControl() {
  const [degrees, setDegrees] = useState(0);

  function goHome() {
    if (!live.turn.held) return;
    live.turn.hurry = false;
    releaseTurn();
    setDegrees(0);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = STEPS[event.key];
    if (step) {
      event.preventDefault();
      setDegrees(Math.round(holdTurn(live.turn.az + step)));
    } else if (event.key === 'Home' || event.key === 'Escape') {
      event.preventDefault();
      goHome();
    }
  }

  return (
    <div
      className="turn-control"
      role="slider"
      tabIndex={0}
      aria-label="Turn the engine"
      aria-valuemin={-180}
      aria-valuemax={180}
      aria-valuenow={degrees}
      aria-valuetext={`${degrees} degrees`}
      onBlur={goHome}
      onKeyDown={handleKeyDown}
    >
      Left and right arrows turn the engine. Escape puts it back.
    </div>
  );
}
