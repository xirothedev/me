import { CUT_AZIMUTH, type Assembly } from '../types';

export const oxInlet: Assembly = {
  id: 'ox-inlet',
  name: 'LOX inlet',
  short: 'Connects the vehicle LOX line to the pump',
  role: [
    'Carries liquid oxygen (LOX) from the vehicle feed line into the eye of the inducer. It is also the top end of the engine and sits on the thrust axis.',
  ],
  how: [
    'LOX reaches the engine at tank pressure, far below the pressure after the pump. The inlet needs a smooth bore and a gradual change of area so the flow enters the inducer evenly. That lowers the risk of cavitation.',
    'SpaceX chills the propellants well below their boiling point before loading. The liquid is about 10 to 12% denser and less likely to boil locally in the pump.',
  ],
  cycle: {
    from: 'LOX tank',
    here: 'LOX inlet',
    to: 'LOX inducer',
    text: 'The entry point for all of the oxygen. From here to the main chamber the oxygen follows one straight axis, top to bottom.',
  },
  facts: [
    {
      label: 'Densified propellants',
      value: '10 to 12% denser',
      source: 'wiki-raptor',
      kind: 'official',
    },
  ],
  model: 'Diameter and flange shape are measured from photos. Wall thickness is an estimate.',
  sources: ['photos', 'wiki-raptor', 'nsf-r3'],
  explode: [0, 1.08, 0],
  view: { az: CUT_AZIMUTH, el: 8, cut: 1 },
  components: [
    {
      id: 'inlet-duct-stub',
      name: 'Inlet duct stub',
      basis: 'photo',
      text: 'The bright pipe at the very top, with a red-brown painted band near the mouth. The vehicle LOX line joins here.',
      out: [0, 0.22, 0],
    },
    {
      id: 'cast-inlet-neck',
      name: 'Cast inlet neck',
      basis: 'photo',
      text: 'The flare between the feed line and the flange. Photos show the rough surface of a casting and a line of engraved marks.',
      out: [0, 0.12, 0],
    },
    {
      id: 'studs-nuts-lockwire',
      name: 'Studs, nuts and lockwire',
      basis: 'photo',
      text: 'The model has 22 studs in two arcs, with two gaps as in the photos. The shanks stand well above the nuts. Painted stripes show whether a nut has turned after torquing. Lockwire against loosening is a typical detail.',
      out: [0, 0.3, 0],
    },
    {
      id: 'adapter-plate',
      name: 'Adapter plate',
      basis: 'photo',
      text: 'A thin plate with chamfered corners between the inlet neck and the square flange. Photos show the gap and its yellow pins.',
      out: [0, 0.05, 0],
    },
    {
      id: 'square-flange',
      name: 'Square flange',
      basis: 'photo',
      text: 'The top flange of the cast oxygen body. NASASpaceflight noted that the low-pressure side of Raptor 3 still uses flanges and the high-pressure side does not.',
      sources: ['nsf-r3'],
      out: [0, -0.04, 0],
    },
  ],
};
