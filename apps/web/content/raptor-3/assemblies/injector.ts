import { CUT_AZIMUTH, type Assembly } from '../types';

export const injector: Assembly = {
  id: 'injector',
  name: 'Main injector',
  short: 'Mixes the two gases just before they burn',
  role: [
    'Brings oxygen-rich gas and fuel-rich gas into the main chamber and mixes them over a short distance.',
  ],
  how: [
    'Both streams arrive as hot gas. Gas mixes with gas much faster than liquid jets do, so the chamber can be short and still burn everything.',
    'The two streams ignite when they meet. That let SpaceX remove the main chamber igniter from Raptor 2 onward.',
  ],
  cycle: {
    from: 'Both turbines',
    here: 'Main injector',
    to: 'Main chamber',
    text: 'The point where the two branches of the cycle join.',
  },
  facts: [
    {
      label: 'Main chamber igniter',
      value: 'removed since Raptor 2',
      source: 'dodd',
      kind: 'press',
    },
  ],
  model: 'The coaxial type, the number of elements (126) and the sizes are all estimates.',
  sources: ['dodd', 'wiki-cycle', 'purdue', 'ssme'],
  explode: [0, 0.17, 0],
  view: { az: CUT_AZIMUTH, el: 10, cut: 1 },
  components: [
    {
      id: 'injector-back-plate',
      name: 'Injector back plate',
      basis: 'typical',
      text: 'Holds the upper ends of the elements and separates the oxygen-rich cavity from the fuel-rich cavity.',
      out: [0, 0.16, 0],
    },
    {
      id: 'coaxial-elements',
      name: 'Coaxial elements',
      basis: 'typical',
      text: 'Oxygen-rich gas flows in the center tube and fuel-rich gas in the ring around it. The Space Shuttle main engine used 600 coaxial elements in its main injector.',
      sources: ['ssme', 'purdue'],
      out: [0, 0, 0],
    },
    {
      id: 'injector-faceplate',
      name: 'Injector faceplate',
      basis: 'typical',
      text: 'The plate that faces the flame. It is usually made of a good heat conductor, or lets a little fuel seep through to cool itself.',
      out: [0, -0.16, 0],
    },
  ],
};
