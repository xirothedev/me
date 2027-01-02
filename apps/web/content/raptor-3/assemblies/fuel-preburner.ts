import { CUT_AZIMUTH, type Assembly } from '../types';

export const fuelPreburner: Assembly = {
  id: 'fuel-preburner',
  name: 'Fuel-rich preburner',
  short: 'Makes the fuel-rich gas for the CH₄ turbine',
  role: [
    'Burns nearly all of the CH₄ with a small amount of oxygen to make the fuel-rich gas that drives the CH₄ turbine.',
  ],
  how: [
    'The CH₄ has already picked up heat in the cooling circuit. There is little oxygen, so only a small share of the CH₄ burns and the rest is heated with it.',
    'NextBigFuture describes a small offset between the two preburner starts so that the cooling circuit fills first. That is outside analysis. SpaceX has not published the sequence.',
  ],
  cycle: {
    from: 'Cooling circuit',
    here: 'Fuel-rich preburner',
    to: 'CH₄ turbine',
    text: 'The gas rises through the turbine, then crosses to the hot gas manifold of the main injector.',
  },
  facts: [],
  model: 'The outside follows photos. The inside is an estimate.',
  sources: ['wiki-raptor', 'wiki-cycle', 'nbf', 'potter', 'photos'],
  explode: [0.5, -0.06, 0],
  view: { az: CUT_AZIMUTH, el: 4, cut: 1 },
  components: [
    {
      id: 'preburner-housing',
      name: 'Preburner housing',
      basis: 'photo',
      text: 'The black block under the fuel pump, with ring-shaped ridges where a manifold is hidden inside.',
      out: [0, 0.08, 0],
    },
    {
      id: 'injector-face',
      name: 'Injector face',
      basis: 'typical',
      text: 'The copper plate that holds the elements. Its upper side faces the flame.',
      inside: true,
      out: [0, -0.1, 0],
    },
    {
      id: 'injector-elements',
      name: 'Injector elements',
      basis: 'typical',
      text: 'The model has 61 elements in four rings around a center one. The real number has not been published.',
      inside: true,
      out: [0, -0.18, 0],
    },
    {
      id: 'injector-back-plate',
      name: 'Injector back plate',
      basis: 'typical',
      text: 'Separates the oxygen cavity from the CH₄ cavity just ahead of the elements.',
      inside: true,
      out: [0, -0.26, 0],
    },
    {
      id: 'instrumentation-ports',
      name: 'Instrumentation ports',
      basis: 'photo',
      text: 'Small plugs around the housing, possibly for pressure or temperature probes.',
      out: [0.2, 0.04, 0.06],
    },
  ],
};
