import { type Assembly } from '../types';

export const secondaryLines: Assembly = {
  id: 'secondary-lines',
  name: 'Secondary lines',
  short: 'The small lines between the other assemblies',
  role: [
    'Feed a little oxygen to the fuel-rich side and a little CH₄ to the oxygen-rich side, and carry igniter gas, purge gas and pressure signals.',
  ],
  how: [
    'Each preburner needs both propellants, so there are always two lines that cross between the oxygen side and the fuel side.',
    'Musk said that the secondary flow paths of Raptor 3 are built into the engine. Far fewer pipes are visible than on Raptor 1 and 2.',
  ],
  cycle: {
    from: 'Both turbopumps',
    here: 'Secondary lines',
    to: 'Both preburners',
    text: 'They do not carry the main flow, but neither preburner can burn without them.',
  },
  facts: [
    {
      label: 'Secondary flow paths',
      value: 'integrated throughout the engine',
      source: 'musk-2024',
      kind: 'official',
    },
  ],
  model: 'The larger pipes follow photos. What flows in each one is inferred from the cycle.',
  sources: ['musk-2024', 'potter', 'photos'],
  explode: [-0.52, 0, 0.3],
  view: { az: 22, el: 0, cut: 0 },
  components: [
    {
      id: 'methane-feed-ox-rich-side',
      name: 'Methane feed, oxygen-rich side',
      basis: 'photo',
      text: 'Two bright, curved pipes from the valve block up to the cast oxygen body. In the model they feed CH₄ to the oxidizer-rich preburner.',
      out: [0, 0.18, 0.04],
    },
    {
      id: 'lox-feed-fuel-rich-side',
      name: 'LOX feed, fuel-rich side',
      basis: 'photo',
      text: 'A black pipe from below the drum valve to the fuel-rich preburner.',
      out: [0.16, 0.02, 0.08],
    },
    {
      id: 'throat-line',
      name: 'Throat line',
      basis: 'photo',
      text: 'A thin pipe around the chamber throat. It may feed the auxiliary ring at the throat. No source confirms it.',
      out: [-0.06, 0, 0.16],
    },
    {
      id: 'manifold-link',
      name: 'Manifold link',
      basis: 'photo',
      text: 'A pipe with a ribbed joint in the middle. It links the nozzle manifold to the methane elbow.',
      out: [0.08, -0.12, 0.1],
    },
    {
      id: 'rear-methane-line',
      name: 'Rear methane line',
      basis: 'photo',
      text: 'A pipe around the back of the engine that returns the CH₄ from the nozzle to the preburner.',
      out: [-0.05, 0, -0.24],
    },
    {
      id: 'short-jumpers',
      name: 'Short jumpers',
      basis: 'photo',
      text: 'Short pipes that link the inlet manifold to the auxiliary ring above it.',
      out: [-0.16, -0.02, 0.06],
    },
    {
      id: 'pressure-sense-lines',
      name: 'Pressure sense lines',
      basis: 'typical',
      text: 'Very thin pipes that carry pressure to the sensors. Their routes in the model are illustrative.',
      sources: ['ssme'],
      out: [-0.2, 0.14, 0.1],
    },
  ],
};
