import { CUT_AZIMUTH, type Assembly } from '../types';

export const fuelInlet: Assembly = {
  id: 'fuel-inlet',
  name: 'Methane inlet',
  short: 'Connects the vehicle CH₄ line to the pump',
  role: [
    'Carries liquid methane (CH₄) from the vehicle into the fuel pump. It sits off the engine axis.',
  ],
  how: [
    'When the engine gimbals, this inlet moves along an arc, so the vehicle line needs a flexible section or a joint. That part belongs to the vehicle and is not in the model.',
  ],
  cycle: {
    from: 'CH₄ tank',
    here: 'CH₄ inlet',
    to: 'CH₄ inducer',
    text: 'The entry point for all of the fuel.',
  },
  facts: [],
  model: 'Diameter measured from photos.',
  sources: ['photos'],
  explode: [0.5, 0.74, 0],
  view: { az: CUT_AZIMUTH, el: 12, cut: 1 },
  components: [
    {
      id: 'inlet-stub',
      name: 'Inlet stub',
      basis: 'photo',
      text: 'A short, bright pipe with one weld ring around the middle.',
      out: [0, 0.14, 0],
    },
    {
      id: 'flange-bolts',
      name: 'Flange bolts',
      basis: 'photo',
      text: 'The model has 20 bolts. The real number is hard to count in photos.',
      out: [0, 0.07, 0],
    },
    {
      id: 'inlet-flange',
      name: 'Inlet flange',
      basis: 'photo',
      text: 'Joins the inlet stub to the pump cover on the low-pressure side.',
      out: [0, 0, 0],
    },
  ],
};
