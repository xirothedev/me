import { describe, expect, test } from 'bun:test';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  ASSEMBLIES,
  ASSEMBLY_IDS,
  COMPONENT_COUNT,
  getAssembly,
} from '@content/raptor-3/assemblies';
import { ASSEMBLY_FLOWS } from '@content/raptor-3/flows';
import { MATERIALS } from '@content/raptor-3/materials';
import { NOT_MODELED } from '@content/raptor-3/not-modeled';
import { SHOTS } from '@content/raptor-3/shots';
import { SOURCES } from '@content/raptor-3/sources';
import { STORY } from '@content/raptor-3/story';
import type { AssemblyId } from '@content/raptor-3/types';
import { MODEL_FILES, textureUrl } from './model-download';
import { searchNotes } from './reader/search';
import { shotAt } from './scene/camera';
import { SAMPLES, type FlowCurve } from './scene/flow-curves';
import { SURFACES, TEXTURE_FILES } from './scene/surfaces';

const PUBLIC = join(import.meta.dir, '../../../public');
const COMPONENTS = ASSEMBLIES.flatMap(({ id, components }) =>
  components.map((component) => `${id}--${component.id}`),
);

interface ModelFile {
  scenes: { nodes: number[]; extras: { curves: FlowCurve[] } }[];
  nodes: { name: string }[];
  materials: { name: string }[];
}

/** The JSON part of a binary glTF file. */
function readModel(url: string): ModelFile {
  const bytes = readFileSync(join(PUBLIC, url));
  return JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString()) as ModelFile;
}

function sizeOf(url: string): number {
  return statSync(join(PUBLIC, url)).size;
}

describe.each(Object.values(MODEL_FILES))('$url', ({ url, size }) => {
  const model = readModel(url);

  test('has one node for every component note, and no other', () => {
    const nodes = model.scenes[0].nodes.map((index) => model.nodes[index].name);
    const names = new Set(nodes.map((name) => name.replace('__front', '')));
    expect([...names].sort()).toEqual([...COMPONENTS].sort());
  });

  test('only uses known surfaces', () => {
    for (const { name } of model.materials) expect(Object.keys(SURFACES)).toContain(name);
  });

  test('has a path for every flow in the notes', () => {
    const { curves } = model.scenes[0].extras;
    const fluids = new Set(curves.map((curve) => curve.fluid));
    for (const { runs } of Object.values(ASSEMBLY_FLOWS)) {
      for (const { fluid } of runs) expect(fluids).toContain(fluid);
    }
    for (const { points } of curves) expect(points).toHaveLength(SAMPLES);
  });

  test('has the size that the loading bar counts to', () => {
    expect(sizeOf(url)).toBe(size);
  });
});

test('the first visit stays under 6 MB, and under 3.5 MB on phones', () => {
  const textures = TEXTURE_FILES.reduce((sum, name) => sum + sizeOf(textureUrl(name)), 0);
  expect(MODEL_FILES.full.size + textures).toBeLessThan(6e6);
  expect(MODEL_FILES.lite.size + textures).toBeLessThan(3.5e6);
});

test('the title tells the right number of assemblies and components', () => {
  expect(STORY[0].body[0]).toContain(`${ASSEMBLIES.length} assemblies`);
  expect(STORY[0].body[0]).toContain(`${COMPONENT_COUNT} components`);
});

test('every fact, note and statement names a listed source', () => {
  const used = [
    ...ASSEMBLIES.flatMap(({ sources, facts, components }) => [
      ...sources,
      ...facts.map((fact) => fact.source),
      ...components.flatMap((component) => component.sources ?? []),
    ]),
    ...MATERIALS.flatMap(({ said }) => said.map((statement) => statement.source)),
    ...NOT_MODELED.flatMap((entry) => entry.sources),
  ];
  for (const id of used) expect(Object.keys(SOURCES)).toContain(id);
});

test('component ids are unique', () => {
  expect(new Set(COMPONENTS).size).toBe(COMPONENTS.length);
});

test('flow notes only name assemblies and components that exist', () => {
  for (const [id, { aside = [] }] of Object.entries(ASSEMBLY_FLOWS)) {
    expect(ASSEMBLY_IDS).toContain(id as AssemblyId);
    const components = getAssembly(id as AssemblyId).components.map((component) => component.id);
    for (const component of aside) expect(components).toContain(component);
  }
});

describe('the story', () => {
  test('has one shot and one pair of still pictures for each chapter', () => {
    expect(SHOTS.map((entry) => entry.id)).toEqual(STORY.map((chapter) => chapter.id));
    for (const index of STORY.slice(0, -1).keys()) {
      for (const shape of ['tall', 'wide']) {
        const file = index ? `stills/${shape}-${index}` : `poster-${shape}`;
        expect(sizeOf(`/media/raptor-3/${file}.webp`)).toBeGreaterThan(1000);
      }
    }
  });

  test('holds the shot of a chapter while its words are read', () => {
    for (const [index, { shot }] of SHOTS.entries()) {
      const offset = index < SHOTS.length - 1 ? 0.15 : 0;
      for (const tall of [false, true]) {
        expect(shotAt(index, tall).cut).toBeCloseTo(shot.cut);
        expect(shotAt(index + offset, tall).cut).toBeCloseTo(shot.cut);
      }
    }
  });

  test('only names propellants that its picture shows', () => {
    for (const [index, { legend = [] }] of STORY.entries()) {
      for (const fluid of legend) expect(SHOTS[index].shot.flow[fluid]).toBeGreaterThan(0);
    }
  });
});

describe('searchNotes', () => {
  test('finds components in any case, and CH₄ typed as plain text', () => {
    expect(searchNotes('INDUCER')?.get('ox-turbopump')).toContain('inducer');
    expect(searchNotes('ch4')).toEqual(searchNotes('CH₄'));
  });

  test('tells an empty search from one without results', () => {
    expect(searchNotes('   ')).toBeNull();
    expect(searchNotes('warp drive')?.size).toBe(0);
  });
});
