import { CUT_AZIMUTH, type Assembly } from '../types';

export const nozzle: Assembly = {
  id: 'nozzle',
  name: 'Nozzle',
  short: 'Expands the hot gas to make thrust',
  role: [
    'Expands the hot gas to supersonic speed and turns pressure and heat into exhaust velocity, which is thrust.',
  ],
  how: [
    'The sea-level version has a short nozzle so the flow does not separate in dense air. The vacuum version (RVac) has a much larger nozzle and is not in this model.',
    'CH₄ flows in channels inside the wall, so the nozzle needs no heat shield.',
  ],
  cycle: {
    from: 'Main chamber',
    here: 'Nozzle',
    to: 'Atmosphere',
    text: 'The last stage of the cycle.',
  },
  facts: [
    {
      label: 'Sea-level thrust',
      value: '250 tf',
      note: 'SpaceX, May 2026',
      source: 'spacex-v3',
      kind: 'official',
    },
    {
      label: 'Target thrust on the spec card',
      value: '280 tf',
      note: 'SpaceX, August 2024',
      source: 'nsf-r3',
      kind: 'official',
    },
    {
      label: 'Typical level in flight',
      value: 'about 230 tf',
      note: 'Musk, October 26, 2026, via Supercharged Daily',
      source: 'supercharged',
      kind: 'official',
    },
    {
      label: 'Vacuum version thrust',
      value: '275 tf',
      note: 'SpaceX, May 2026',
      source: 'spacex-v3',
      kind: 'official',
    },
    { label: 'Engine diameter', value: '1.3 m', source: 'spacex-web', kind: 'official' },
  ],
  model:
    'The outer contour is measured from photos. The inner contour, channel count and thickness are estimates.',
  sources: ['spacex-v3', 'spacex-web', 'nsf-r3', 'supercharged', 'musk-copper', 'photos'],
  explode: [0, -0.44, 0],
  view: { az: CUT_AZIMUTH, el: 4, cut: 1 },
  components: [
    {
      id: 'nozzle-jacket',
      name: 'Nozzle jacket',
      basis: 'photo',
      text: 'The black outer layer that carries the load. The number on it and the thin ridges follow photos.',
      sources: ['musk-copper'],
      out: [0, 0, 0],
    },
    {
      id: 'channel-wall',
      name: 'Channel wall',
      basis: 'published',
      text: 'Milled copper channels run the full length of the nozzle, as Musk said in 2019. The model draws them wider than they are so the cut shows them.',
      inside: true,
      sources: ['musk-copper', 'musk-green-flame'],
      out: [0, -0.62, 0],
    },
    {
      id: 'exit-lip-manifold',
      name: 'Exit lip manifold',
      basis: 'photo',
      text: 'The thick rim at the exit. On a regeneratively cooled nozzle this is usually where the coolant turns around.',
      out: [0, -0.16, 0],
    },
    {
      id: 'lip-lugs',
      name: 'Lip lugs',
      basis: 'photo',
      text: 'Twelve small, evenly spaced lugs. They may be used to hold the nozzle in manufacturing or transport.',
      out: [0, -0.28, 0],
    },
  ],
};
