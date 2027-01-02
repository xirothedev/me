import type { FluidId, Vec3 } from './types';

export type ChapterId =
  | 'overview'
  | 'specs'
  | 'shell'
  | 'section'
  | 'turbopumps'
  | 'cooling'
  | 'preburners'
  | 'main-chamber'
  | 'exhaust'
  | 'exploded'
  | 'notes';

/** A label that points at a place on the model. */
export interface Callout {
  text: string;
  at: Vec3;
  side?: 'left';
  /** Line length in pixels on a 900 px high window. */
  length?: number;
  wideOnly?: true;
}

export interface Chapter {
  id: ChapterId;
  nav: string;
  title: string;
  body: string[];
  facts?: { label: string; value: string }[];
  /** Where the figures come from. */
  foot?: string;
  hint?: string;
  legend?: FluidId[];
  callouts?: Callout[];
  /** Ink on the light hall, or light ink after the lamps go down. */
  tone: 'light' | 'dark';
}

/** A point on the cut plane: r meters right of the chamber axis, y meters above the nozzle exit. */
function onCut(r: number, y: number): Vec3 {
  return [r * 0.916, y, r * -0.4];
}

/** Distance between the chamber axis and the methane turbopump axis, in meters. */
const FUEL_AXIS = 0.524;

export const STORY: Chapter[] = [
  {
    id: 'overview',
    nav: 'Overview',
    tone: 'light',
    title: 'Raptor 3, Cut Open',
    body: [
      'SpaceX’s engine burns liquid oxygen (LOX) and liquid methane (CH₄) in a full-flow staged combustion cycle. This 3D model shows 18 assemblies with 99 components, a lengthwise cut, and the paths of the propellants.',
    ],
    hint: 'Drag sideways to turn the engine. Let go and it swings back.',
  },
  {
    id: 'specs',
    nav: 'Specifications',
    tone: 'light',
    title: 'The published numbers',
    body: ['The sea-level version. A Super Heavy booster carries 33 of them.'],
    facts: [
      { label: 'Sea-level thrust', value: '250 tf' },
      { label: 'Mass', value: '1,525 kg' },
      { label: 'Thrust to weight', value: '≈ 164' },
      { label: 'Propellants', value: 'LOX and CH₄' },
      { label: 'Height', value: '2.9 m' },
      { label: 'Diameter', value: '1.3 m' },
    ],
    foot: 'Source: SpaceX. Thrust to weight is computed from the first two values.',
  },
  {
    id: 'shell',
    nav: 'The shell',
    tone: 'light',
    title: 'The plumbing moved into the walls',
    body: [
      'Most flow paths and sensors sit inside the walls instead of outside. The walls are regeneratively cooled, so the engine does not need the separate heat shield that earlier versions carried.',
    ],
    facts: [
      { label: 'Raptor 2 mass', value: '1,630 kg' },
      { label: 'Raptor 3 mass', value: '1,525 kg' },
    ],
    foot: 'Source: SpaceX.',
    callouts: [
      { text: 'LOX inlet', at: [0.1, 2.84, 0.05] },
      { text: 'CH₄ inlet', at: [0.56, 2.42, -0.18], length: 34 },
      { text: 'Valve block', at: [0.24, 2.2, 0.28], side: 'left', length: 180, wideOnly: true },
      { text: 'Methane duct', at: [0.42, 1.74, 0.46], side: 'left', length: 212, wideOnly: true },
    ],
  },
  {
    id: 'section',
    nav: 'The cut',
    tone: 'dark',
    title: 'A cut through both pump shafts',
    body: [
      'The LOX turbopump sits above the main chamber on the same axis. The CH₄ turbopump stands beside it and connects through the hot gas manifold. Light gray marks solid metal on the cut face.',
      'Wall thickness, blade shapes and the number of cooling channels are illustrative. SpaceX has not published drawings.',
    ],
    callouts: [
      { text: 'LOX turbopump', at: onCut(0.12, 2.62), side: 'left', length: 108 },
      { text: 'CH₄ turbopump', at: onCut(FUEL_AXIS + 0.1, 2.3), length: 62 },
      {
        text: 'Main chamber',
        at: onCut(0.1, 1.72),
        side: 'left',
        length: 118,
        wideOnly: true,
      },
      { text: 'Throat', at: onCut(0.11, 1.4), length: 146 },
      { text: 'Nozzle', at: onCut(0.5, 0.45) },
    ],
  },
  {
    id: 'turbopumps',
    nav: 'Turbopumps',
    tone: 'dark',
    title: 'Two turbopumps',
    body: [
      'Each turbopump has a pump and a turbine on one shaft. Each turbine runs on gas rich in the same propellant that its pump moves, so the shaft does not need an interpropellant seal between fuel and oxygen.',
    ],
    facts: [{ label: 'Chamber pressure', value: '330 to 350 bar' }],
    foot: 'A community estimate. SpaceX has not confirmed it for Raptor 3.',
    legend: ['lox', 'methane'],
    callouts: [
      { text: 'LOX impeller', at: onCut(-0.1, 2.53), side: 'left', length: 92 },
      { text: 'LOX turbine', at: onCut(-0.12, 2.25), side: 'left', length: 84 },
      { text: 'CH₄ impellers', at: onCut(FUEL_AXIS + 0.05, 2.29), length: 78 },
      { text: 'CH₄ turbine', at: onCut(FUEL_AXIS + 0.05, 1.905), length: 80 },
    ],
  },
  {
    id: 'cooling',
    nav: 'Cooling',
    tone: 'dark',
    title: 'The fuel cools the wall first',
    body: [
      'Liquid CH₄ flows in channels between two layers of the wall and takes heat from the flame before it enters the preburner. In the model the flow enters at the throat, where heat flux peaks. It then splits, up the chamber and down the nozzle.',
    ],
    facts: [{ label: 'Flame temperature, CH₄ with oxygen', value: '≈ 3,500 K' }],
    foot: 'A typical value in CH₄ chamber simulations (Zhukov, 2019), not a Raptor 3 measurement.',
    legend: ['coolant', 'warm-methane'],
    callouts: [
      { text: 'Cooling channels', at: onCut(0.43, 0.78), length: 60 },
      { text: 'Coolant inlet manifold', at: onCut(0.27, 1.4), length: 158 },
    ],
  },
  {
    id: 'preburners',
    nav: 'Preburners',
    tone: 'dark',
    title: 'Two preburners, two mixtures',
    body: [
      'The oxidizer-rich preburner burns nearly all of the LOX with a little CH₄. The fuel-rich one does the opposite. Both mixtures are far from balanced, which keeps the gas cool enough for the turbines.',
      'All of the turbine gas goes on to the main chamber and none is dumped overboard. That is what full-flow means.',
    ],
    facts: [{ label: 'O₂/CH₄ mass ratio', value: '≈ 3.6' }],
    foot: 'For the whole engine, from Wikipedia.',
    legend: ['ox-rich', 'fuel-rich', 'warm-methane'],
    callouts: [
      { text: 'Oxidizer-rich', at: onCut(-0.11, 2.4), side: 'left', length: 108 },
      { text: 'Fuel-rich', at: onCut(FUEL_AXIS + 0.07, 1.76), length: 52 },
    ],
  },
  {
    id: 'main-chamber',
    nav: 'Main chamber',
    tone: 'dark',
    title: 'Gas meets gas in the main chamber',
    body: [
      'The model uses coaxial injector elements. Oxygen-rich gas flows in the center tube and fuel-rich gas in the ring around it. Gas reacts with gas faster than liquid sprays do, so the chamber can be shorter.',
      'The flow reaches Mach 1 at the throat and keeps accelerating in the nozzle.',
    ],
    legend: ['ox-rich', 'fuel-rich', 'flame'],
    callouts: [
      { text: 'Coaxial injector', at: onCut(-0.13, 1.97), side: 'left', length: 136 },
      { text: 'Throat', at: onCut(-0.11, 1.42), side: 'left', length: 124 },
    ],
  },
  {
    id: 'exhaust',
    nav: 'Exhaust',
    tone: 'dark',
    title: 'The exhaust and its Mach disks',
    body: [
      'CH₄ and oxygen leave almost no soot, so the exhaust is nearly transparent with a violet tint. When the pressure at the exit is below the air pressure, shock waves squeeze the plume into a chain of Mach disks. Higher up the air thins, the plume widens, and the bright cells fade.',
      'Color and cell spacing are matched by eye to clips of Flights 15 and 16. This is not a flow simulation.',
    ],
    callouts: [{ text: 'Mach disk', at: [0.08, -1.15, 0], length: 120 }],
  },
  {
    id: 'exploded',
    nav: 'Taken apart',
    tone: 'dark',
    title: 'The 18 assemblies, taken apart',
    body: [
      'Each assembly moves along its own axis or to the side. This is not a disassembly procedure. On the real engine, many of these parts are 3D-printed in one piece.',
    ],
  },
  {
    id: 'notes',
    nav: 'Component notes',
    tone: 'light',
    title: 'Notes on every component',
    body: [
      'Pick an assembly to read what it does, how it works, the published figures, and each component inside. The part you are reading keeps its color and gets an outline on the model. The rest fades back.',
    ],
  },
];
