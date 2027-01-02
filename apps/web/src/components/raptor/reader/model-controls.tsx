'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { ICON, Icon } from '@repo/ui';
import { getAssembly, isAssemblyId } from '@content/raptor-3/assemblies';
import { ASSEMBLY_FLOWS } from '@content/raptor-3/flows';
import { FLAME_IDS, FLAME_NAME, type FlameId } from '../flames';
import { live, setViewer, useViewer, type ViewerState } from '../viewer-state';

const ZOOM_IN = 0.8;
const ZOOM_OUT = 1.25;
const NEAREST = 0.35;
const FARTHEST = 1.8;

function zoomBy(factor: number) {
  live.zoom = Math.max(NEAREST, Math.min(FARTHEST, live.zoom * factor));
  live.requestFrame();
}

function resetModel() {
  live.zoom = 1;
  setViewer({ cut: null, explode: 0, flow: null, spin: true, fire: false, split: true });
}

interface ToggleProps {
  on: boolean;
  /** What a press changes. */
  change: Partial<ViewerState>;
  children: ReactNode;
}

function Toggle({ on, change, children }: ToggleProps) {
  const { status } = useViewer();
  return (
    <button
      type="button"
      className="toggle"
      aria-pressed={on}
      disabled={status !== 'ready'}
      onClick={() => setViewer(change)}
    >
      {children}
    </button>
  );
}

interface SliderProps {
  label: string;
  /** From 0 to 1. */
  value: number;
  onChange: (value: number) => void;
}

function Slider({ label, value, onChange }: SliderProps) {
  const { status } = useViewer();
  return (
    <label className="slider">
      {label}
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(value * 100)}
        disabled={status !== 'ready'}
        onChange={(event) => onChange(Number(event.target.value) / 100)}
      />
    </label>
  );
}

export function ZoomControls() {
  const { status } = useViewer();
  return (
    <div className="zoom" role="group" aria-label="Model size">
      <button
        type="button"
        aria-label="Zoom in"
        disabled={status !== 'ready'}
        onClick={() => zoomBy(ZOOM_IN)}
      >
        <Icon icon={ICON.plus} size="lg" strokeWidth={1.75} />
      </button>
      <button
        type="button"
        aria-label="Zoom out"
        disabled={status !== 'ready'}
        onClick={() => zoomBy(ZOOM_OUT)}
      >
        <Icon icon={ICON.minus} size="lg" strokeWidth={1.75} />
      </button>
    </div>
  );
}

function FlowToggle() {
  const { page, flow, fire, explode } = useViewer();
  if (isAssemblyId(page) && ASSEMBLY_FLOWS[page]) {
    const on = flow === null && !fire && !explode;
    return (
      <Toggle on={on} change={on ? { flow: false } : { flow: null, explode: 0, fire: false }}>
        Propellants
      </Toggle>
    );
  }
  const change = flow ? { flow: null, cut: null } : { flow: true, cut: 1, explode: 0, fire: false };
  return (
    <Toggle on={flow === true} change={change}>
      Propellants
    </Toggle>
  );
}

function flameChange(viewer: ViewerState, flame: FlameId): Partial<ViewerState> {
  if (viewer.fire && viewer.flame === flame) return { fire: false };
  return { fire: true, flame, cut: 0, explode: 0, flow: null };
}

/** Closes the panel like a menu: on a press beside it and on Escape. */
function useMenuDismiss() {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    window.addEventListener(
      'pointerdown',
      ({ target }) => {
        const inside = target instanceof Node && menu.current?.contains(target);
        if (menu.current?.open && !inside) menu.current.open = false;
      },
      { signal },
    );
    window.addEventListener(
      'keydown',
      ({ key }) => {
        if (key !== 'Escape' || !menu.current?.open) return;
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
      },
      { signal },
    );
    return () => listening.abort();
  }, []);
  return menu;
}

export function ModelControls() {
  const viewer = useViewer();
  const menu = useMenuDismiss();
  const exhaustLabel = useId();
  const assembly = isAssemblyId(viewer.page) ? getAssembly(viewer.page) : null;
  const cutaway = viewer.cut === null ? assembly?.view.cut === 1 : viewer.cut > 0.5;
  return (
    <div className="controls" role="toolbar" aria-label="Model controls">
      <Toggle on={cutaway} change={{ cut: cutaway ? 0 : 1, fire: false }}>
        Cutaway
      </Toggle>
      {assembly ? (
        <Toggle on={viewer.split} change={{ split: !viewer.split }}>
          Separate parts
        </Toggle>
      ) : null}
      <details ref={menu} className="more">
        <summary>More</summary>
        <div>
          <Slider
            label="Depth of the cut"
            value={viewer.cut ?? (cutaway ? 1 : 0)}
            onChange={(cut) => setViewer({ cut, fire: false })}
          />
          <Slider
            label="Take the whole engine apart"
            value={viewer.explode}
            onChange={(explode) => setViewer({ explode, fire: false, flow: null })}
          />
          <div className="button-row">
            <FlowToggle />
            <Toggle on={viewer.spin} change={{ spin: !viewer.spin }}>
              Spinning rotors
            </Toggle>
          </div>
          <div className="button-row" role="group" aria-labelledby={exhaustLabel}>
            <span id={exhaustLabel}>Exhaust</span>
            {FLAME_IDS.map((flame) => (
              <Toggle
                key={flame}
                on={viewer.fire && viewer.flame === flame}
                change={flameChange(viewer, flame)}
              >
                {FLAME_NAME[flame]}
              </Toggle>
            ))}
          </div>
          <button
            type="button"
            className="toggle"
            disabled={viewer.status !== 'ready'}
            onClick={resetModel}
          >
            Reset the model
          </button>
        </div>
      </details>
    </div>
  );
}
