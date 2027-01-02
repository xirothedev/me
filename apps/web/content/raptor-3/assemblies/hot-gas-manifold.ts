import { CUT_AZIMUTH, type Assembly } from '../types';

export const hotGasManifold: Assembly = {
  id: 'hot-gas-manifold',
  name: 'Hot gas manifold',
  short: 'The figure-eight block that joins the two turbopumps',
  role: [
    'Carries fuel-rich gas from the CH₄ turbine to the space around the main injector. It is also the frame that holds both turbopumps to the chamber.',
  ],
  how: [
    'Two round cavities join into a figure eight. Oxygen-rich gas goes straight down through a liner in the larger one. Fuel-rich gas runs around the outside of that liner and into the annular gaps of the injector elements.',
  ],
  cycle: {
    from: 'CH₄ turbine',
    here: 'Hot gas manifold',
    to: 'Main injector',
    text: 'This is where the two gases come closest before they burn. Only the liner wall separates them.',
  },
  facts: [],
  model: 'The outline follows photos. The cavities inside are estimates.',
  sources: ['photos', 'wiki-cycle', 'ssme'],
  explode: [0, 0.3, 0],
  view: { az: CUT_AZIMUTH, el: 12, cut: 1 },
  components: [
    {
      id: 'upper-plate',
      name: 'Upper plate',
      basis: 'photo',
      text: 'The top face of the block, where the two turbopumps sit.',
      out: [0, 0.2, 0],
    },
    {
      id: 'figure-eight-body',
      name: 'Figure-eight body',
      basis: 'photo',
      text: 'The black rim with two grooves around it. It encloses both sides.',
      out: [0, 0, 0],
    },
    {
      id: 'oxidizer-rich-liner',
      name: 'Oxidizer-rich liner',
      basis: 'typical',
      text: 'Keeps the oxygen-rich gas in the center apart from the fuel-rich gas outside it, all the way to the injector face.',
      inside: true,
      out: [0, 0.38, 0],
    },
    {
      id: 'lower-plate',
      name: 'Lower plate',
      basis: 'typical',
      text: 'Closes the gas cavity from below and mates with the chamber flange.',
      inside: true,
      out: [0, -0.18, 0],
    },
    {
      id: 'raised-lugs',
      name: 'Raised lugs',
      basis: 'photo',
      text: 'Small lugs on the outside, visible in photos. Their purpose has not been published.',
      out: [0, 0, 0.16],
    },
    {
      id: 'plugs',
      name: 'Plugs',
      basis: 'photo',
      text: 'Small threaded plugs on the grooves. They may close machining holes or probe holes.',
      out: [0, -0.06, 0.2],
    },
  ],
};
