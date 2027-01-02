import { CUT_AZIMUTH, type Assembly } from '../types';

export const nozzleManifold: Assembly = {
  id: 'nozzle-manifold',
  name: 'Nozzle coolant manifold',
  short: 'Gathers CH₄ from the channels in the nozzle wall',
  role: [
    'Connects the nozzle cooling circuit to the secondary lines at the upper part of the nozzle.',
  ],
  how: [
    'The channels in the nozzle wall are many and small. The manifold gathers or splits their flow so that every channel carries nearly the same amount.',
  ],
  cycle: {
    from: 'Nozzle cooling channels',
    here: 'Manifold',
    to: 'Warm methane duct',
    text: 'One branch of the regenerative cooling circuit.',
  },
  facts: [],
  model: 'The outside follows photos. The flow direction is an assumption.',
  sources: ['photos', 'musk-copper'],
  explode: [0, -0.22, 0],
  view: { az: CUT_AZIMUTH, el: 8, cut: 1 },
  components: [
    {
      id: 'manifold-ring',
      name: 'Manifold ring',
      basis: 'photo',
      text: 'The black ring around the upper nozzle, one piece with the jacket.',
      out: [0, 0.08, 0],
    },
    {
      id: 'inner-wall',
      name: 'Inner wall',
      basis: 'published',
      text: 'The copper layer as it continues from the chamber into the nozzle.',
      inside: true,
      sources: ['musk-copper'],
      out: [0, -0.2, 0],
    },
    {
      id: 'ports-and-plugs',
      name: 'Ports and plugs',
      basis: 'photo',
      text: 'Small plugs around the ring, some with a yellow ring.',
      out: [0, 0.16, 0.14],
    },
  ],
};
