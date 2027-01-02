import { type Assembly } from '../types';

export const valveBlock: Assembly = {
  id: 'valve-block',
  name: 'Valve block',
  short: 'Opens, closes and meters the propellants',
  role: [
    'Opens and closes the propellants, sets the start sequence, and meters the mixture, which sets the thrust level.',
  ],
  how: [
    'Raptor 2 merged many separate valves into valve plates. Raptor 3 goes further in that direction, but SpaceX has not published the number of valves or how they connect.',
    'On the Space Shuttle main engine, two preburner oxidizer valves set the thrust together, and a coolant valve splits the fuel flow. Raptor needs the same functions, though the layout may differ.',
  ],
  cycle: {
    from: 'Both turbopumps',
    here: 'Valve block',
    to: 'Both preburners',
    text: 'Sits on the secondary propellant lines between the two sides.',
  },
  facts: [
    {
      label: 'Controller and sensors',
      value: 'inside the engine, under its thermal protection',
      source: 'spacex-v3',
      kind: 'official',
    },
  ],
  model: 'The shapes follow photos. The valve names and the connections inside are guesses.',
  sources: ['dodd', 'ssme', 'spacex-v3', 'photos', 'potter'],
  explode: [0.1, 0.34, 0.84],
  view: { az: 12, el: 2, cut: 0 },
  components: [
    {
      id: 'valve-block',
      name: 'Valve block',
      basis: 'photo',
      text: 'Stacked metal plates joined with socket-head screws. A window shows two round plugs inside.',
      sources: ['dodd'],
      out: [0, 0, 0],
    },
    {
      id: 'upper-bracket',
      name: 'Upper bracket',
      basis: 'photo',
      text: 'A small L-shaped block on top, held by three screws with red stripes.',
      out: [-0.06, 0.16, 0],
    },
    {
      id: 'pilot-valves',
      name: 'Pilot valves',
      basis: 'photo',
      text: 'Two cylinders that point down at an angle. They look like solenoid valves that feed control gas to the larger valves. Their real function has not been published.',
      out: [-0.02, -0.16, 0.1],
    },
    {
      id: 'drum-valve',
      name: 'Drum valve',
      basis: 'photo',
      text: 'A cylinder with a twelve-bolt cover. In the model it sits on the CH₄ line to the oxidizer-rich preburner.',
      out: [0.2, 0.02, 0.06],
    },
    {
      id: 'lower-valve-body',
      name: 'Lower valve body',
      basis: 'photo',
      text: 'The block that joins the drum valve to the line going down.',
      out: [0.18, -0.16, 0],
    },
    {
      id: 'harness-connectors',
      name: 'Harness and connectors',
      basis: 'photo',
      text: 'Signal and power wires. Photos show some wires and plugs around the valve block. The routes of the long bundles are illustrative.',
      sources: ['spacex-v3'],
      out: [0, 0.3, 0.06],
    },
    {
      id: 'small-control-lines',
      name: 'Small control lines',
      basis: 'typical',
      text: 'They carry control gas or liquid. In the community diagrams Raptor 1 used helium to move some valves, and Raptor 3 has no helium lines.',
      sources: ['potter'],
      out: [-0.2, -0.06, 0.06],
    },
  ],
};
