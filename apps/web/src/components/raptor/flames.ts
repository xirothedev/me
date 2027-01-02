export const FLAME_IDS = ['liftoff', 'ascent', 'landing'] as const;
export type FlameId = (typeof FLAME_IDS)[number];

export const FLAME_NAME: Record<FlameId, string> = {
  liftoff: 'Liftoff',
  ascent: 'High altitude',
  landing: 'Landing',
};
