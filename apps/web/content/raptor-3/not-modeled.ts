import type { SourceId } from './sources';

interface NotModeled {
  name: string;
  text: string;
  sources: SourceId[];
}

/** Looked for and not drawn. Each entry says what was found instead. */
export const NOT_MODELED: NotModeled[] = [
  {
    name: 'Engine controller and internal sensors',
    text: 'SpaceX says they sit inside the engine. No public photo or shape was found.',
    sources: ['spacex-v3'],
  },
  {
    name: 'Main LOX valve and main CH₄ valve',
    text: 'Every engine of this type needs them. No source shows where they are on Raptor 3.',
    sources: ['ssme'],
  },
  {
    name: 'Gimbal bearing',
    text: 'Needed because the 13 center engines steer. The Raptor 3 design has not been published.',
    sources: ['wiki-super-heavy'],
  },
  {
    name: 'Electric gimbal actuators',
    text: 'They belong to the vehicle. The model only has the lugs on the engine.',
    sources: ['wiki-super-heavy'],
  },
  {
    name: 'Turbine spin-start system',
    text: 'A community diagram says Raptor 3 uses nitrogen instead of helium. SpaceX has not confirmed it.',
    sources: ['potter'],
  },
  {
    name: 'Tank pressurization lines',
    text: 'They take gas from the engine to keep the tanks under pressure. They are in the community diagram, but no photo shows which pipe it is.',
    sources: ['potter'],
  },
  {
    name: 'Nitrogen purge',
    text: 'In the community diagrams of Raptor 1 and 3. Not clear in photos.',
    sources: ['potter'],
  },
  {
    name: 'Oxygen heat exchanger',
    text: 'In the Raptor 1 diagram, gone from the Raptor 3 one.',
    sources: ['potter'],
  },
  {
    name: 'Feed line bellows and flexible joints',
    text: 'They belong to the vehicle. No public view for Starship V3 was found.',
    sources: [],
  },
];
