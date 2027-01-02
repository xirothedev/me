import { useSyncExternalStore } from 'react';
import type { ChapterId } from '@content/raptor-3/story';
import type { FlameId } from './flames';
import type { PageId } from './pages';
import type { Frame } from './scene/camera';
import type { Focus } from './scene/engine';

export interface ViewerState {
  page: PageId | null;
  component: string | null;
  /** Take the assembly apart while its components are read. */
  split: boolean;
  /** From 0 to 1, or null for whatever the article asks for. */
  cut: number | null;
  explode: number;
  /** null shows the flow of what is being read, true the whole engine in the dark, false none. */
  flow: boolean | null;
  spin: boolean;
  fire: boolean;
  flame: FlameId;
  /** WebGL 2 opened on this device. */
  drawable: boolean;
  status: 'loading' | 'ready' | 'failed';
  progress: number;
  /** Counts scenes: a new one starts from an empty canvas. */
  build: number;
  /** Scenes lost early on. Each one makes the next scene ask less of the graphics chip. */
  losses: number;
  /** Why there is no model, short enough to read off a picture of the screen. */
  failure: string;
  /** The chapter on screen, for the still pictures that stand in for the model. */
  chapter: number;
}

const INITIAL: ViewerState = {
  page: null,
  component: null,
  split: true,
  cut: null,
  explode: 0,
  flow: null,
  spin: true,
  fire: false,
  flame: 'liftoff',
  drawable: false,
  status: 'loading',
  progress: 0,
  build: 0,
  losses: 0,
  failure: '',
  chapter: 0,
};

export interface CalloutTarget {
  element: HTMLElement;
  chapter: ChapterId;
  at: [number, number, number];
  side: 1 | -1;
  length: number;
  /** Width of the words, read once. */
  width?: number;
}

/** Where the text of a chapter stands while its picture is shown, in CSS pixels. */
export interface PanelEdge {
  right: number;
  top: number;
}

interface Turn {
  az: number;
  el: number;
  azSpeed: number;
  elSpeed: number;
  held: boolean;
  /** The page moved on, so the engine swings home faster. */
  hurry: boolean;
}

interface LiveValues {
  /** Place along the story, and where the scroll wants it. */
  position: number;
  goal: number;
  /** Reduced motion. */
  still: boolean;
  zoom: number;
  turn: Turn;
  /** Free part of the window next to the text. */
  frame: Frame | null;
  /** The artifact's outermost element. It carries the tone of the picture. */
  root: HTMLElement | null;
  tag: HTMLElement | null;
  dimensions: SVGSVGElement | null;
  callouts: CalloutTarget[];
  panels: PanelEdge[];
  requestFrame: () => void;
  pickAt: (x: number, y: number) => Focus | null;
  openFocus: (focus: Focus) => void;
}

function initialLiveValues(): LiveValues {
  return {
    position: 0,
    goal: 0,
    still: false,
    zoom: 1,
    turn: { az: 0, el: 0, azSpeed: 0, elSpeed: 0, held: false, hurry: false },
    frame: null,
    root: null,
    tag: null,
    dimensions: null,
    callouts: [],
    panels: [],
    requestFrame: () => {},
    pickAt: () => null,
    openFocus: () => {},
  };
}

/** Values that change on every frame. They stay out of React on purpose. */
export const live = initialLiveValues();

let state = INITIAL;
const listeners = new Set<() => void>();

export function getViewer(): ViewerState {
  return state;
}

/** Gives up on the model. The page goes on with still pictures and says why. */
export function failViewer(step: string, cause?: unknown) {
  const detail = cause instanceof Error ? cause.message || cause.name : cause;
  const failure = (detail ? `${step} (${String(detail)})` : step).slice(0, 140);
  setViewer({ status: 'failed', failure });
}

export function setViewer(patch: Partial<ViewerState>) {
  const keys = Object.keys(patch) as (keyof ViewerState)[];
  if (keys.every((key) => state[key] === patch[key])) return;
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
  live.requestFrame();
}

/** Puts everything back for the next visit after the reader has left the page. */
export function resetViewer() {
  state = INITIAL;
  Object.assign(live, initialLiveValues());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useViewer(): ViewerState {
  return useSyncExternalStore(subscribe, getViewer, () => INITIAL);
}
