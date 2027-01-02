import type { SourceId } from './sources';
import type { AssemblyId } from './types';

export interface Material {
  id: string;
  name: string;
  status: string;
  said: { who: string; when: string; what: string; source: SourceId }[];
  why: string;
  assemblies: AssemblyId[];
}

/** What has been published about Raptor materials. No entry names an alloy for Raptor 3 that nobody has confirmed. */
export const MATERIALS: Material[] = [
  {
    id: 'superalloy',
    name: 'Superalloy for the oxygen-rich side',
    status:
      'The alloy used on Raptor 3 is not confirmed. The composition of SX 300 and SX 500 has not been published.',
    said: [
      {
        who: 'Elon Musk',
        when: 'June 2018',
        what: 'SX 300, and soon SX 500, are “kind of a modern version of Inconel superalloys”. They keep high strength at temperature and resist oxidation very well. Raptor’s oxygen-rich turbopump, at about 800 atm, needs that.',
        source: 'sx300',
      },
      {
        who: 'Elon Musk',
        when: 'December 23, 2018',
        what: 'SpaceX’s metallurgy team developed SX500 for hot oxygen-rich gas at 12,000 psi, because “almost any metal turns into a flare in those conditions”.',
        source: 'sx500',
      },
    ],
    why: 'Hot oxygen at high pressure can ignite many metals. One small particle that hits the wall is enough. The material here has to be strong at high temperature and hard to burn in oxygen. Nickel-based alloys, the family of Inconel, are the usual choice.',
    assemblies: ['ox-turbopump', 'ox-turbine-nozzle', 'ox-preburner'],
  },
  {
    id: 'copper',
    name: 'Copper in the inner wall',
    status:
      'There are clear signs that Raptor 3 still uses copper in the cooling circuit. The grade has not been published.',
    said: [
      {
        who: 'Elon Musk',
        when: 'September 27, 2019',
        what: '“Raptor uses milled copper channels with an inconel jacket all the way down.”',
        source: 'musk-copper',
      },
      {
        who: 'Elon Musk',
        when: 'November 14, 2026',
        what: 'The green flame on the Flight 15 booster was copper burning after the regenerative cooling circuit ran out of fuel. That booster flew 33 Raptor 3 engines.',
        source: 'musk-green-flame',
      },
    ],
    why: 'Copper conducts heat very well, so a thin wall passes the heat to the CH₄ before it can melt. NASA’s report on GRCop alloys gives the same reason, and uses a nickel superalloy jacket to carry the load for the copper.',
    assemblies: ['chamber', 'nozzle-manifold', 'nozzle'],
  },
  {
    id: 'inconel',
    name: 'Cast Inconel manifolds',
    status: 'A statement about Raptor in 2019. Not confirmed for Raptor 3.',
    said: [
      {
        who: 'Elon Musk',
        when: 'February 16, 2019',
        what: 'SpaceX casts the Raptor manifolds in Inconel at its own foundry.',
        source: 'sx500',
      },
    ],
    why: 'A manifold holds high pressure and has a complex curved shape. Casting makes it in one piece, with fewer joints.',
    assemblies: ['chamber', 'nozzle-manifold', 'hot-gas-manifold'],
  },
  {
    id: 'printed',
    name: '3D-printed metal parts',
    status:
      'Musk confirmed that metal 3D printing is used. He did not say which parts or which alloys.',
    said: [
      {
        who: 'Elon Musk',
        when: 'August 2024',
        what: 'SpaceX has “the most advanced 3D metal printing technology in the world”. This was a reply to a post about Raptor 3.',
        source: 'metal-printing',
      },
      {
        who: 'Brian Potter',
        when: 'September 17, 2026',
        what: 'Close-up photos seem to show print layer lines. This is an outside observation, not a SpaceX confirmation.',
        source: 'potter',
      },
    ],
    why: 'Printing can make curved passages inside a wall. That fits the way Raptor 3 moves its secondary lines inside.',
    assemblies: ['hot-gas-manifold', 'secondary-lines', 'valve-block'],
  },
];
