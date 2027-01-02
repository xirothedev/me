import { CUT_AZIMUTH, type Assembly } from '../types';

export const oxTurbineNozzle: Assembly = {
  id: 'ox-turbine-nozzle',
  name: 'LOX turbine nozzle',
  short: 'Turns the oxygen-rich gas into the turbine blades',
  role: [
    'Speeds up the oxygen-rich gas and turns it so that it meets the turbine blades at the right angle.',
  ],
  how: [
    'The passage between the fixed vanes narrows, so gas pressure becomes tangential speed. The rotating blades just behind them take up that momentum.',
  ],
  cycle: {
    from: 'Oxidizer-rich preburner',
    here: 'Nozzle vanes',
    to: 'LOX turbine blades',
    text: 'Sits between the preburner and the turbine.',
  },
  facts: [],
  model: 'The vane count (38) and the vane angle are estimates.',
  sources: ['ssme', 'sp8107'],
  explode: [0, 0.62, 0],
  view: { az: CUT_AZIMUTH, el: 12, cut: 1 },
  components: [
    {
      id: 'nozzle-vanes',
      name: 'Nozzle vanes',
      basis: 'typical',
      text: 'A ring of fixed vanes that gives the gas its swirl ahead of the turbine. The model has 38 vanes. The real number has not been published.',
      sources: ['ssme'],
      out: [0, -0.08, 0],
    },
    {
      id: 'inner-ring',
      name: 'Inner ring',
      basis: 'typical',
      text: 'Holds the vane roots and forms the inner wall of the gas path.',
      out: [0, 0.08, 0],
    },
  ],
};
