export interface Source {
  name: string;
  /** When the source was written or posted. */
  date: string;
  note: string;
  url?: string;
  /** Read through a search excerpt because the post itself would not open. */
  excerpt?: true;
}

export const SOURCES = {
  'spacex-v3': {
    name: 'SpaceX on Starship V3, quoted by Spaceflight Now',
    date: 'May 12, 2026',
    note: 'Thrust, mass, the new ignition system, and the controller and sensors inside the engine',
    url: 'https://spaceflightnow.com/2026/05/12/spacex-targets-may-19-for-debut-of-starship-super-heavy-version-3-launch-pad-2/',
  },
  'spacex-web': {
    name: 'SpaceX, Starship page',
    date: 'read January 2027',
    note: 'Thrust, mass, height, diameter',
    url: 'https://www.spacex.com/vehicles/starship',
  },
  'musk-2024': {
    name: 'Elon Musk on X',
    date: 'June 23, 2024',
    note: 'Regenerative cooling and secondary flow paths integrated throughout the engine, no heat shield',
    url: 'https://x.com/elonmusk/status/1804871620114214978',
    excerpt: true,
  },
  'musk-copper': {
    name: 'Elon Musk on X',
    date: 'September 27, 2019',
    note: 'Milled copper channels with an Inconel jacket all the way down',
    url: 'https://x.com/elonmusk/status/1177387141116002304',
    excerpt: true,
  },
  'musk-green-flame': {
    name: 'Elon Musk on X',
    date: 'November 14, 2026',
    note: 'The green flame on the Flight 15 booster was copper burning in the regenerative cooling circuit',
    url: 'https://x.com/elonmusk/status/2121648438144024943',
    excerpt: true,
  },
  'musk-pumps': {
    name: 'Elon Musk on X',
    date: 'December 22, 2018',
    note: 'The turbopumps of one Raptor need 100,000 horsepower',
    url: 'https://twitter.com/elonmusk/status/1076618886932353024',
    excerpt: true,
  },
  sx300: {
    name: 'Teslarati, quoting Elon Musk',
    date: 'June 18, 2018',
    note: 'SX 300 and SX 500 alloys for the oxygen-rich turbopump',
    url: 'https://www.teslarati.com/spacex-superalloys-raptor-rocket-engine-elon-musk/',
  },
  sx500: {
    name: 'NextBigFuture, a summary of posts by Elon Musk',
    date: 'February 2019',
    note: 'SX500 (December 23, 2018) and Raptor manifolds cast in Inconel (February 16, 2019)',
    url: 'https://www.nextbigfuture.com/2019/02/spacex-casting-raptor-engine-parts-from-supersteel-alloys.html',
  },
  'metal-printing': {
    name: 'VoxelMatters, quoting Elon Musk',
    date: 'August 5, 2024',
    note: 'Metal 3D printing and integrated cooling on Raptor 3',
    url: 'https://www.voxelmatters.com/elon-musk-confirms-new-raptor-3-optimization-was-made-possible-by-am/',
  },
  'nsf-r3': {
    name: 'NASASpaceflight',
    date: 'August 2024',
    note: 'The Raptor 3 spec card. Flanges remain on the low-pressure side and are gone from the high-pressure side',
    url: 'https://www.nasaspaceflight.com/2024/08/flight-5-6-preparations-raptor-3/',
  },
  potter: {
    name: 'Brian Potter, Construction Physics',
    date: 'September 17, 2026',
    note: 'Compares community diagrams of Raptor 1 and 3',
    url: 'https://www.construction-physics.com/p/how-spacex-streamlined-the-raptor',
  },
  dodd: {
    name: 'Everyday Astronaut, Raptor 1 and 2 compared',
    date: 'July 14, 2022',
    note: 'Valve plates, no main chamber igniter, gimbal range, chamber pressure',
    url: 'https://everydayastronaut.com/spacex-raptor-engine-comparison/',
  },
  'dodd-film': {
    name: 'Tim Dodd (Everyday Astronaut) on X',
    date: 'May 13, 2023',
    note: 'Film cooling on Raptor 2, and a question about the auxiliary throat manifold on Raptor 3',
    url: 'https://x.com/Erdayastronaut/status/1657255389040189444',
    excerpt: true,
  },
  supercharged: {
    name: 'Supercharged Daily, a history of Raptor versions',
    date: 'read January 2027',
    note: '268.9 bar (February 2019), 350 bar (May 13, 2023), and about 230 tf in normal use (October 26, 2026)',
    url: 'https://superchargeddaily.com/dispatch/raptor-engines-explained.html',
  },
  nbf: {
    name: 'NextBigFuture',
    date: 'July 2026',
    note: 'Chamber pressure of about 300 to 350 bar, and the relight sequence',
    url: 'https://www.nextbigfuture.com/2026/07/spacex-starship-heat-shield-analysis.html',
  },
  'wiki-raptor': {
    name: 'Wikipedia, SpaceX Raptor',
    date: 'December 2026 version',
    note: 'The cycle, spark ignition, O₂/CH₄ ratio, densified propellants',
    url: 'https://en.wikipedia.org/wiki/SpaceX_Raptor',
  },
  'wiki-cycle': {
    name: 'Wikipedia, Staged combustion cycle',
    date: 'read January 2027',
    note: 'How a full-flow cycle works, seals, gas-gas reaction',
    url: 'https://en.wikipedia.org/wiki/Staged_combustion_cycle',
  },
  'wiki-super-heavy': {
    name: 'Wikipedia, SpaceX Super Heavy',
    date: 'December 2026 version',
    note: '33 Raptor 3 engines, 13 center engines that gimbal, electric actuators',
    url: 'https://en.wikipedia.org/wiki/SpaceX_Super_Heavy',
  },
  ssme: {
    name: 'Space Shuttle main engine training manual (SSME Orientation)',
    date: 'read January 2027',
    note: 'What valves, igniters, seals and balance cavities do on a staged-combustion engine',
    url: 'https://enginehistory.org/Rockets/SSME/SSMEorientation.pdf',
  },
  sp8107: {
    name: 'NASA SP-8107, Turbopump Systems for Liquid Rocket Engines',
    date: 'August 1974',
    note: 'Inducers, pumps, turbines, bearings',
    url: 'https://ntrs.nasa.gov/citations/19750012398',
  },
  sp8109: {
    name: 'NASA SP-8109, Centrifugal Flow Turbopumps',
    date: 'December 1973',
    note: 'Impellers, volutes, axial thrust balance',
    url: 'https://ntrs.nasa.gov/citations/19740020848',
  },
  ipd: {
    name: 'NASA, Integrated Powerhead Demonstrator',
    date: '2004',
    note: 'Full-flow turbopumps with hydrostatic bearings and cool turbines',
    url: 'https://ntrs.nasa.gov/api/citations/20040084662/downloads/20040084662.pdf',
  },
  grcop: {
    name: 'NASA, 3D-printed GRCop copper chambers',
    date: 'October 2019',
    note: 'Why the inner wall is a copper alloy and the jacket is a nickel superalloy',
    url: 'https://ntrs.nasa.gov/api/citations/20190033311/downloads/20190033311.pdf',
  },
  'nasa-igniter': {
    name: 'NASA, spark torch igniter for methane engines',
    date: 'July 2017',
    note: 'A spark torch igniter for LOX and CH₄',
    url: 'https://ntrs.nasa.gov/citations/20170009139',
  },
  purdue: {
    name: 'M. R. Long, Purdue University',
    date: '2004',
    note: 'Gas-centered swirl injectors for oxidizer-rich staged combustion',
    url: 'https://docs.lib.purdue.edu/dissertations/AAI3252924',
  },
  zhukov: {
    name: 'V. P. Zhukov, Acta Astronautica 161',
    date: '2019',
    note: 'Typical flame temperature in CH₄ engines',
    url: 'https://elib.dlr.de/136115/1/1-s2.0-S0094576518315066-main.pdf',
  },
  'flight-15': {
    name: 'SpaceQ on Flight 15',
    date: 'November 2026',
    note: 'Booster 22 flew 33 Raptor 3 engines',
    url: 'https://spaceq.ca/starship-flight-15-ship-catch-booster-lost/',
  },
  'flight-16': {
    name: 'Wikipedia, Starship flight 16',
    date: 'December 2026 version',
    note: 'Landing burn times, 12 of 13 engines relit',
    url: 'https://en.wikipedia.org/wiki/Starship_flight_16',
  },
  clips: {
    name: 'YouTube Shorts of Flights 15 and 16',
    date: 'November and December 2026',
    note: 'Three clips by Mars Embassy, Space Insight and All About Astronomy. Used only to observe the flame, not shown here',
  },
  photos: {
    name: 'Raptor 3 photos posted by SpaceX',
    date: '2024 to 2026',
    note: 'Outer geometry, surfaces, bolts, valve block. Used only to observe, not shown here',
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export function getSource(id: SourceId): Source {
  return SOURCES[id];
}
