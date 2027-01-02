import type { SourceId } from './sources';

/** Names of the assemblies in the model. Its nodes are called `<assembly>--<component>`. */
export type AssemblyId =
  | 'ox-inlet'
  | 'ox-turbopump'
  | 'ox-preburner'
  | 'ox-turbine-nozzle'
  | 'fuel-inlet'
  | 'fuel-turbopump'
  | 'fuel-pump-housing'
  | 'methane-duct'
  | 'warm-methane-duct'
  | 'fuel-preburner'
  | 'fuel-turbine-nozzle'
  | 'hot-gas-manifold'
  | 'valve-block'
  | 'secondary-lines'
  | 'injector'
  | 'chamber'
  | 'nozzle-manifold'
  | 'nozzle';

export const FLUID_IDS = [
  'lox',
  'methane',
  'coolant',
  'warm-methane',
  'ox-rich',
  'fuel-rich',
  'flame',
] as const;
export type FluidId = (typeof FLUID_IDS)[number];

/** What is known about a component being there on Raptor 3. */
export type Basis = 'published' | 'photo' | 'community' | 'typical';
export type FactKind = 'official' | 'estimate' | 'general' | 'press';
export type Vec3 = [number, number, number];

/** Azimuth, in degrees, that looks straight at the cut plane. */
export const CUT_AZIMUTH = 23.6;

export interface Component {
  id: string;
  name: string;
  basis: Basis;
  text: string;
  /** Hidden by other metal. The reading view opens the cutaway for it. */
  inside?: true;
  sources?: SourceId[];
  /** Meters moved when the assembly opens: x right, y up, z toward the viewer. */
  out: Vec3;
}

export interface Fact {
  label: string;
  value: string;
  note?: string;
  source: SourceId;
  kind: FactKind;
}

export interface Assembly {
  id: AssemblyId;
  name: string;
  /** One line for the list. */
  short: string;
  role: string[];
  how: string[];
  /** Place in the cycle. */
  cycle: { from: string; here: string; to: string; text: string };
  facts: Fact[];
  /** What is estimated in the model. */
  model: string;
  sources: SourceId[];
  /** Meters moved when the whole engine comes apart. */
  explode: Vec3;
  view: { az: number; el: number; cut: 0 | 1 };
  components: Component[];
}
