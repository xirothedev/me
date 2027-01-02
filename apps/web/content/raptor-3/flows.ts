import type { AssemblyId, FluidId } from './types';

/** What flows through an assembly, and which way. `only` picks the thin feed lines or the main passages where both are near. */
export interface Run {
  fluid: FluidId;
  way: string;
  only?: 'main' | 'feed';
}

export interface AssemblyFlow {
  runs: Run[];
  /** The passage is closed metal that stays in the picture, so the flow is drawn over it. */
  through?: true;
  /** Components that are laid aside when the assembly opens. The flow does not follow them. */
  aside?: string[];
}

export const FLUID_NAME: Record<FluidId, string> = {
  lox: 'LOX',
  methane: 'Liquid CH₄',
  coolant: 'CH₄ coolant',
  'warm-methane': 'CH₄ after cooling',
  'ox-rich': 'Oxygen-rich gas',
  'fuel-rich': 'Fuel-rich gas',
  flame: 'Combustion gas',
};

/** Directions follow the cycle. Routes inside the metal are estimates. */
export const ASSEMBLY_FLOWS: Partial<Record<AssemblyId, AssemblyFlow>> = {
  'ox-inlet': {
    aside: ['studs-nuts-lockwire'],
    runs: [{ fluid: 'lox', way: 'from the vehicle line down to the inducer' }],
  },
  'ox-turbopump': {
    aside: ['shaft', 'retaining-nuts'],
    runs: [
      {
        fluid: 'lox',
        way: 'through the inducer and impeller, down to the preburner',
        only: 'main',
      },
      { fluid: 'ox-rich', way: 'through the turbine blades, down to the main injector' },
    ],
  },
  'ox-preburner': {
    aside: [
      'labyrinth-seal-static',
      'spark-torch-igniters',
      'bolted-port-covers',
      'gimbal-actuator-lugs',
      'main-flange-nuts',
    ],
    runs: [
      { fluid: 'lox', way: 'from the pump down to the injector face', only: 'main' },
      { fluid: 'methane', way: 'a small share, in from the valve block', only: 'feed' },
      { fluid: 'ox-rich', way: 'down to the vanes and the turbine' },
    ],
  },
  'ox-turbine-nozzle': {
    runs: [{ fluid: 'ox-rich', way: 'from the preburner, between the vanes, down to the turbine' }],
  },
  'fuel-inlet': {
    aside: ['flange-bolts'],
    runs: [{ fluid: 'methane', way: 'from the vehicle line down to the inducer', only: 'main' }],
  },
  'fuel-turbopump': {
    aside: ['shaft', 'retaining-nut'],
    runs: [
      { fluid: 'methane', way: 'down through the impellers, out to the volute', only: 'main' },
      { fluid: 'fuel-rich', way: 'up through the turbine blades' },
    ],
  },
  'fuel-pump-housing': {
    aside: ['discharge-bolts-lockwire', 'body-bolts', 'capped-port', 'instrumentation-ports'],
    runs: [
      {
        fluid: 'methane',
        way: 'from the impeller, around the volute, out to the high-pressure duct',
        only: 'main',
      },
    ],
  },
  'methane-duct': {
    through: true,
    aside: ['girth-welds'],
    runs: [
      {
        fluid: 'methane',
        way: 'from the pump housing down to the manifold at the throat',
        only: 'main',
      },
    ],
  },
  'warm-methane-duct': {
    through: true,
    aside: ['access-plugs'],
    runs: [
      {
        fluid: 'warm-methane',
        way: 'from the cooling circuit up to the fuel-rich preburner',
        only: 'main',
      },
    ],
  },
  'fuel-preburner': {
    aside: ['instrumentation-ports'],
    runs: [
      { fluid: 'warm-methane', way: 'in from below, up to the injector face' },
      { fluid: 'lox', way: 'a small share, in from the valve block', only: 'feed' },
      { fluid: 'fuel-rich', way: 'up to the CH₄ turbine' },
    ],
  },
  'fuel-turbine-nozzle': {
    aside: ['labyrinth-seal-static', 'bearing-housing'],
    runs: [{ fluid: 'fuel-rich', way: 'from the preburner, between the vanes, up to the turbine' }],
  },
  'hot-gas-manifold': {
    aside: ['raised-lugs', 'plugs', 'upper-plate', 'lower-plate'],
    runs: [
      { fluid: 'fuel-rich', way: 'from the CH₄ turbine to the space around the main injector' },
      { fluid: 'ox-rich', way: 'straight down inside the liner' },
    ],
  },
  'valve-block': {
    through: true,
    aside: ['upper-bracket', 'harness-connectors', 'small-control-lines', 'valve-block'],
    runs: [
      { fluid: 'lox', way: 'out to the fuel-rich preburner', only: 'feed' },
      { fluid: 'methane', way: 'out to the oxidizer-rich preburner', only: 'feed' },
    ],
  },
  'secondary-lines': {
    through: true,
    aside: ['pressure-sense-lines', 'short-jumpers', 'throat-line'],
    runs: [
      { fluid: 'lox', way: 'from the valve block down to the fuel-rich preburner', only: 'feed' },
      {
        fluid: 'methane',
        way: 'from the valve block up to the oxidizer-rich preburner',
        only: 'feed',
      },
      { fluid: 'warm-methane', way: 'from the nozzle manifold up to the preburner', only: 'feed' },
    ],
  },
  injector: {
    runs: [
      { fluid: 'ox-rich', way: 'top to bottom, in the center tube of each element' },
      { fluid: 'fuel-rich', way: 'in from the sides, through the ring around it' },
    ],
  },
  chamber: {
    aside: ['copper-liner-with-cooling-channels', 'instrumentation-ports', 'upper-flange'],
    runs: [
      { fluid: 'flame', way: 'from the injector down to the throat' },
      { fluid: 'coolant', way: 'in the wall channels, up and down from the throat' },
    ],
  },
  'nozzle-manifold': {
    through: true,
    aside: ['ports-and-plugs'],
    runs: [
      { fluid: 'coolant', way: 'in the wall channels, past the manifold' },
      { fluid: 'warm-methane', way: 'from the manifold back to the preburner', only: 'feed' },
    ],
  },
  nozzle: {
    aside: ['exit-lip-manifold', 'lip-lugs'],
    runs: [
      { fluid: 'flame', way: 'expands and leaves through the exit' },
      { fluid: 'coolant', way: 'in the wall channels, down to the exit' },
    ],
  },
};
