import { CUT_AZIMUTH, type Assembly } from '../types';

export const fuelTurbineNozzle: Assembly = {
  id: 'fuel-turbine-nozzle',
  name: 'Fuel turbine nozzle',
  short: 'Turns the fuel-rich gas into the turbine blades',
  role: [
    'Turns the fuel-rich gas into the CH₄ turbine blades and shields the bearings from the hot flow.',
  ],
  how: [
    'The center cone spreads the rising gas into a ring. The vanes give it swirl before it meets the rotating blades.',
  ],
  cycle: {
    from: 'Fuel-rich preburner',
    here: 'Nozzle vanes',
    to: 'CH₄ turbine blades',
    text: 'Sits right above the fuel-rich preburner.',
  },
  facts: [],
  model: 'All of it is an estimate.',
  sources: ['ssme', 'sp8107'],
  explode: [0.5, 0.12, 0],
  view: { az: CUT_AZIMUTH, el: 12, cut: 1 },
  components: [
    {
      id: 'labyrinth-seal-static',
      name: 'Labyrinth seal, static half',
      basis: 'typical',
      text: 'The fixed half of the labyrinth seal on the CH₄ shaft.',
      sources: ['ssme'],
      out: [0, 0.2, 0],
    },
    {
      id: 'bearing-housing',
      name: 'Bearing housing',
      basis: 'typical',
      text: 'Holds the outer races of both bearings and keeps them away from the hot gas.',
      out: [0, 0.08, 0],
    },
    {
      id: 'nozzle-vanes',
      name: 'Nozzle vanes',
      basis: 'typical',
      text: 'The model has 32 vanes. The real number has not been published.',
      out: [0, -0.04, 0],
    },
    {
      id: 'centre-cone',
      name: 'Center cone',
      basis: 'typical',
      text: 'Spreads the gas from the preburner into a ring.',
      out: [0, -0.14, 0],
    },
  ],
};
