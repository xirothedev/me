import type { ChapterId } from './story';
import { CUT_AZIMUTH, FLUID_IDS, type FluidId, type Vec3 } from './types';

export type FlowState = Record<FluidId, number>;

export const NO_FLOW = Object.fromEntries(FLUID_IDS.map((id) => [id, 0])) as FlowState;

/** One camera and scene state. The scroll blends between neighbors. */
export interface Shot {
  az: number;
  el: number;
  dist: number;
  target: Vec3;
  cut: number;
  explode: number;
  fire: number;
  dark: number;
  spin: number;
  flow: FlowState;
  /** Portrait screens pull back and aim elsewhere. */
  tall?: Partial<Pick<Shot, 'az' | 'el' | 'dist' | 'target'>>;
}

const REST = { cut: 0, explode: 0, fire: 0, dark: 0, spin: 0, flow: NO_FLOW };

function flow(state: Partial<FlowState>): FlowState {
  return { ...NO_FLOW, ...state };
}

export const SHOTS: { id: ChapterId; shot: Shot }[] = [
  {
    id: 'overview',
    shot: {
      ...REST,
      az: -18,
      el: 2,
      dist: 8.5,
      target: [0.12, 1.34, 0],
      tall: { dist: 12.2, target: [0.08, 1.42, 0] },
    },
  },
  {
    id: 'specs',
    shot: {
      ...REST,
      az: 4,
      el: 1,
      dist: 9.4,
      target: [0.1, 1.4, 0],
      tall: { dist: 14.2, target: [0.06, 1.22, 0] },
    },
  },
  {
    id: 'shell',
    shot: {
      ...REST,
      az: 34,
      el: -3,
      dist: 4.5,
      target: [0.17, 2.06, 0],
      dark: 0.1,
      tall: { dist: 6.4, target: [0.17, 2.2, 0] },
    },
  },
  {
    id: 'section',
    shot: {
      ...REST,
      az: CUT_AZIMUTH,
      el: 3,
      dist: 8.1,
      target: [0.16, 1.4, 0],
      cut: 1,
      dark: 0.72,
      tall: { dist: 11.4 },
    },
  },
  {
    id: 'turbopumps',
    shot: {
      ...REST,
      az: CUT_AZIMUTH - 3,
      el: 7,
      dist: 3.95,
      target: [0.22, 2.4, 0],
      cut: 1,
      dark: 0.86,
      spin: 1,
      flow: flow({ lox: 1, methane: 1 }),
      tall: { dist: 6, target: [0.2, 2.3, 0] },
    },
  },
  {
    id: 'cooling',
    shot: {
      ...REST,
      az: CUT_AZIMUTH + 5,
      el: 3,
      dist: 5.3,
      target: [0.14, 1.3, 0],
      cut: 1,
      fire: 0.35,
      dark: 0.9,
      spin: 0.8,
      flow: flow({ methane: 1, coolant: 1, 'warm-methane': 0.7 }),
      tall: { dist: 8, target: [0.1, 1.25, 0] },
    },
  },
  {
    id: 'preburners',
    shot: {
      ...REST,
      az: CUT_AZIMUTH + 1,
      el: 5,
      dist: 3.2,
      target: [0.26, 2.08, 0],
      cut: 1,
      fire: 0.5,
      dark: 0.92,
      spin: 1,
      flow: flow({ lox: 0.45, 'warm-methane': 1, 'ox-rich': 1, 'fuel-rich': 1 }),
      tall: { dist: 5.6, target: [0.22, 2.05, 0] },
    },
  },
  {
    id: 'main-chamber',
    shot: {
      ...REST,
      az: CUT_AZIMUTH,
      el: 2,
      dist: 3.1,
      target: [0.03, 1.72, 0],
      cut: 1,
      fire: 1,
      dark: 0.95,
      spin: 1,
      flow: flow({ 'ox-rich': 1, 'fuel-rich': 1, flame: 1, coolant: 0.8 }),
      tall: { dist: 4.6 },
    },
  },
  {
    id: 'exhaust',
    shot: {
      ...REST,
      az: -24,
      el: -7,
      dist: 15,
      target: [0.1, -0.35, 0],
      fire: 1,
      dark: 1,
      spin: 1,
      tall: { dist: 20, target: [0.05, -0.1, 0] },
    },
  },
  {
    id: 'exploded',
    shot: {
      ...REST,
      az: 30,
      el: 5,
      dist: 12.4,
      target: [0.16, 1.93, 0],
      explode: 1,
      dark: 0.55,
      spin: 0.15,
      tall: { dist: 18, target: [0.1, 2.05, 0] },
    },
  },
  {
    id: 'notes',
    shot: {
      ...REST,
      az: 20,
      el: 6,
      dist: 8.9,
      target: [0.12, 1.42, 0],
      spin: 0.2,
      tall: { dist: 18, target: [0.12, 0.96, 0] },
    },
  },
];
