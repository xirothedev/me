import { CUT_AZIMUTH, type Assembly } from '../types';

export const fuelPumpHousing: Assembly = {
  id: 'fuel-pump-housing',
  name: 'Methane pump housing',
  short: 'The volute that gathers high-pressure CH₄ into one outlet',
  role: [
    'Holds the fuel pump pressure and gathers the CH₄ around the impellers into a single outlet.',
  ],
  how: [
    'CH₄ leaves the impeller fast and in every direction. The volute grows in area along its length, which keeps the speed nearly constant and turns the rest into pressure.',
  ],
  cycle: {
    from: 'CH₄ impeller',
    here: 'Volute',
    to: 'High-pressure methane duct',
    text: 'Links the pump to the cooling circuit of the chamber.',
  },
  facts: [],
  model:
    'The volute and the outlet flange follow photos. The inner cavity and wall thickness are estimates.',
  sources: ['photos', 'sp8109', 'nsf-r3'],
  explode: [0.72, 0.5, 0.2],
  view: { az: CUT_AZIMUTH, el: 8, cut: 1 },
  components: [
    {
      id: 'pump-cover',
      name: 'Pump cover',
      basis: 'photo',
      text: 'The bright ring that closes the pump on the inlet side.',
      out: [0, 0.24, 0],
    },
    {
      id: 'pump-body',
      name: 'Pump body',
      basis: 'photo',
      text: 'The casting around the two impellers.',
      out: [0, 0, 0],
    },
    {
      id: 'volute',
      name: 'Volute',
      basis: 'photo',
      text: 'A curved pipe that grows around the pump. The weld lines between its segments are illustrative.',
      sources: ['sp8109'],
      out: [0.06, -0.16, 0.14],
    },
    {
      id: 'discharge-flange',
      name: 'Discharge flange pair',
      basis: 'photo',
      text: 'Joins the volute to the high-pressure methane duct. SpaceX photos show that this joint still uses bolts.',
      out: [0.04, -0.16, 0.34],
    },
    {
      id: 'discharge-bolts-lockwire',
      name: 'Discharge bolts and lockwire',
      basis: 'photo',
      text: 'The model has 24 striped bolts, estimated from the half ring that photos show. Lockwire is a typical detail.',
      out: [0.04, -0.16, 0.48],
    },
    {
      id: 'body-bolts',
      name: 'Body bolts',
      basis: 'photo',
      text: 'Bolt rows around the pump cover and the pump foot, 24 in each row in the model.',
      out: [0, 0.38, 0],
    },
    {
      id: 'capped-port',
      name: 'Capped port',
      basis: 'photo',
      text: 'A spare port beside the pump, closed with a cap. The community diagram puts a shared connector for the secondary lines on top of the fuel side.',
      sources: ['potter'],
      out: [-0.18, 0.1, 0.1],
    },
    {
      id: 'instrumentation-ports',
      name: 'Instrumentation ports',
      basis: 'photo',
      text: 'Ports for pressure and temperature probes. SpaceX says the Raptor 3 sensors now sit inside the engine under its thermal protection, so there are fewer ports outside than before.',
      sources: ['spacex-v3'],
      out: [0.24, 0.08, 0],
    },
  ],
};
