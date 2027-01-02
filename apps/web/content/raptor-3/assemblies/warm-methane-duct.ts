import { CUT_AZIMUTH, type Assembly } from '../types';

export const warmMethaneDuct: Assembly = {
  id: 'warm-methane-duct',
  name: 'Warm methane duct',
  short: 'Takes the heated CH₄ to the preburner',
  role: [
    'Gathers the CH₄ that leaves the cooling circuit and carries it up to the fuel-rich preburner.',
  ],
  how: [
    'CH₄ enters the circuit as a very cold liquid and leaves much warmer. The heat from the chamber wall goes back into the cycle instead of being lost. That is why it is called regenerative cooling.',
  ],
  cycle: {
    from: 'Cooling circuit',
    here: 'Warm methane duct',
    to: 'Fuel-rich preburner',
    text: 'Closes the loop that the fuel makes around the thrust chamber.',
  },
  facts: [],
  model: 'Position and curve follow photos. The function is inferred from the cycle.',
  sources: ['photos', 'wiki-cycle'],
  explode: [0.56, -0.24, 0],
  view: { az: CUT_AZIMUTH, el: 2, cut: 1 },
  components: [
    {
      id: 'elbow-duct',
      name: 'Elbow duct',
      basis: 'photo',
      text: 'A large elbow that narrows from below the preburner toward the chamber throat.',
      out: [0, 0, 0],
    },
    {
      id: 'access-plugs',
      name: 'Access plugs',
      basis: 'photo',
      text: 'Round plugs on the outside of the elbow. They may be inspection ports or ports used in manufacturing.',
      out: [0.14, 0.03, 0.14],
    },
  ],
};
