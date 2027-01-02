import { chamber } from './assemblies/chamber';
import { fuelInlet } from './assemblies/fuel-inlet';
import { fuelPreburner } from './assemblies/fuel-preburner';
import { fuelPumpHousing } from './assemblies/fuel-pump-housing';
import { fuelTurbineNozzle } from './assemblies/fuel-turbine-nozzle';
import { fuelTurbopump } from './assemblies/fuel-turbopump';
import { hotGasManifold } from './assemblies/hot-gas-manifold';
import { injector } from './assemblies/injector';
import { methaneDuct } from './assemblies/methane-duct';
import { nozzleManifold } from './assemblies/nozzle-manifold';
import { nozzle } from './assemblies/nozzle';
import { oxInlet } from './assemblies/ox-inlet';
import { oxPreburner } from './assemblies/ox-preburner';
import { oxTurbineNozzle } from './assemblies/ox-turbine-nozzle';
import { oxTurbopump } from './assemblies/ox-turbopump';
import { secondaryLines } from './assemblies/secondary-lines';
import { valveBlock } from './assemblies/valve-block';
import { warmMethaneDuct } from './assemblies/warm-methane-duct';
import type { Assembly, AssemblyId, Basis } from './types';

interface AssemblyGroup {
  id: string;
  name: string;
  assemblies: Assembly[];
}

/** Reading order: follows the propellants from the tanks to the nozzle. */
export const ASSEMBLY_GROUPS: AssemblyGroup[] = [
  {
    id: 'oxygen-side',
    name: 'Oxygen side',
    assemblies: [oxInlet, oxTurbopump, oxPreburner, oxTurbineNozzle],
  },
  {
    id: 'fuel-side',
    name: 'Fuel side',
    assemblies: [
      fuelInlet,
      fuelTurbopump,
      fuelPumpHousing,
      methaneDuct,
      warmMethaneDuct,
      fuelPreburner,
      fuelTurbineNozzle,
      hotGasManifold,
    ],
  },
  { id: 'control', name: 'Valves and lines', assemblies: [valveBlock, secondaryLines] },
  {
    id: 'thrust-chamber',
    name: 'Thrust chamber',
    assemblies: [injector, chamber, nozzleManifold, nozzle],
  },
];

export const ASSEMBLIES: Assembly[] = ASSEMBLY_GROUPS.flatMap((group) => group.assemblies);
export const ASSEMBLY_IDS: AssemblyId[] = ASSEMBLIES.map((assembly) => assembly.id);
export const COMPONENT_COUNT = ASSEMBLIES.reduce(
  (count, assembly) => count + assembly.components.length,
  0,
);

const ASSEMBLY_BY_ID = new Map<string, Assembly>(
  ASSEMBLIES.map((assembly) => [assembly.id, assembly]),
);

export function getAssembly(id: AssemblyId): Assembly {
  const assembly = ASSEMBLY_BY_ID.get(id);
  if (!assembly) throw new Error(`Unknown assembly "${id}".`);
  return assembly;
}

export function isAssemblyId(id: string | null): id is AssemblyId {
  return id !== null && ASSEMBLY_BY_ID.has(id);
}

export const BASIS: Record<Basis, { label: string; meaning: string }> = {
  published: {
    label: 'Published',
    meaning: 'SpaceX or Elon Musk has talked about this component.',
  },
  photo: {
    label: 'Seen in photos',
    meaning: 'Visible in Raptor 3 photos. Its function is inferred from its position.',
  },
  community: {
    label: 'Community analysis',
    meaning: 'From community diagrams or analysis. SpaceX has not confirmed it.',
  },
  typical: {
    label: 'Typical',
    meaning: 'Found on engines of the same kind. There is no specific evidence for Raptor 3.',
  },
};
