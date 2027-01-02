import { type Assembly } from '../types';

export const methaneDuct: Assembly = {
  id: 'methane-duct',
  name: 'High-pressure methane duct',
  short: 'Takes CH₄ from the pump down to the cooling manifold',
  role: [
    'Carries CH₄ from the pump outlet down to the manifold around the throat, where the cooling circuit starts.',
  ],
  how: [
    'This is the largest external pipe on Raptor 3. It holds nearly the full pump pressure, so its wall is thick and its bends are wide.',
  ],
  cycle: {
    from: 'Methane pump housing',
    here: 'High-pressure duct',
    to: 'Coolant inlet manifold',
    text: 'In the model, all of the CH₄ goes through this pipe.',
  },
  facts: [],
  model:
    'The route and outer diameter follow photos. That all of the CH₄ goes through this pipe is an assumption.',
  sources: ['photos', 'nsf-r3'],
  explode: [0.34, 0, 0.72],
  view: { az: 30, el: -2, cut: 0 },
  components: [
    {
      id: 'duct',
      name: 'Duct',
      basis: 'photo',
      text: 'The black pipe that curves from the pump outlet down below the chamber throat. The text on it is invented.',
      out: [0.02, 0.06, 0.06],
    },
    {
      id: 'girth-welds',
      name: 'Girth welds',
      basis: 'photo',
      text: 'The weld where the pipe meets the manifold is clear in photos. The three welds along the pipe are estimates.',
      sources: ['potter'],
      out: [-0.03, -0.04, -0.03],
    },
  ],
};
