import type { FluidId } from '@content/raptor-3/types';

/** Lights in the dark hall. */
export const FLUID_NIGHT: Record<FluidId, string> = {
  lox: '#58b4ff',
  methane: '#3fe0c0',
  coolant: '#3fe0c0',
  'warm-methane': '#c9e65a',
  'ox-rich': '#a79bff',
  'fuel-rich': '#ff8d3f',
  flame: '#ffd9a0',
};

/** The same colors, deep enough to read on a light picture. */
export const FLUID_DAY: Record<FluidId, string> = {
  lox: '#0f6fd0',
  methane: '#07856f',
  coolant: '#07856f',
  'warm-methane': '#6c8500',
  'ox-rich': '#6a4fe0',
  'fuel-rich': '#d4560a',
  flame: '#d98a1c',
};
