import * as THREE from 'three';
import { ASSEMBLIES } from '@content/raptor-3/assemblies';
import type { AssemblyId } from '@content/raptor-3/types';
import { makeMaterial, prepareTextures, type TextureSet } from './surfaces';

/** Paint, text, weld beads and cut faces lie flat on something that already throws their shadow. */
const SHADOWLESS = new Set([
  'mark',
  'markk',
  'markd',
  'seal_red',
  'seal_yel',
  'weld',
  'weldk',
  'tape',
  'section',
  'hole',
]);

/** One mesh of the model inside a batch. */
export interface Piece {
  batch: THREE.BatchedMesh;
  id: number;
  component: ComponentNode;
  rest: THREE.Matrix4;
  visible: boolean;
  /** No eye outside the closed engine can see it. */
  hidden: boolean;
}

export interface ComponentNode {
  id: string;
  assembly: AssemblyNode;
  /** How strongly it is picked now, and where that is heading. */
  pick: number;
  pickTarget: number;
  out: THREE.Vector3;
  offset: THREE.Vector3;
  box: THREE.Box3;
  pieces: Piece[];
  /** Turn direction for parts on a shaft, 0 for parts that stand still. */
  spin: number;
  pivot: THREE.Matrix4;
  moved: boolean;
}

export interface AssemblyNode {
  id: AssemblyId;
  components: Map<string, ComponentNode>;
  out: THREE.Vector3;
  offset: THREE.Vector3;
  /** 0 to 1, when it leaves as the engine comes apart. */
  order: number;
  visible: boolean;
}

export interface EngineModel {
  root: THREE.Group;
  batches: THREE.BatchedMesh[];
  /** Batches in front of the cut plane. */
  fronts: Set<THREE.BatchedMesh>;
  pieces: Map<THREE.BatchedMesh, Piece[]>;
  assemblies: Map<AssemblyId, AssemblyNode>;
  components: ComponentNode[];
}

interface BatchItem {
  geometry: THREE.BufferGeometry;
  matrix: THREE.Matrix4;
  component: ComponentNode;
  hidden: boolean;
}

interface BatchSource {
  name: string;
  front: boolean;
  items: BatchItem[];
}

export function castsShadow(batch: THREE.BatchedMesh): boolean {
  return !SHADOWLESS.has(batch.name);
}

/** Copies an attribute into a plain array. Graphics chips want each one to start at a multiple of four bytes. */
function copyAttribute(
  from: THREE.BufferGeometry,
  to: THREE.BufferGeometry,
  name: string,
  target: string,
  size: number,
) {
  const source = from.getAttribute(name);
  if (!source) return;
  const interleaved = source instanceof THREE.InterleavedBufferAttribute ? source : null;
  const stride = interleaved ? interleaved.data.stride : source.itemSize;
  const offset = interleaved ? interleaved.offset : 0;
  const ArrayType = source.array.constructor as new (length: number) => Int8Array;
  const array = new ArrayType(source.count * size);
  const width = Math.min(size, source.itemSize);
  for (let vertex = 0; vertex < source.count; vertex += 1) {
    for (let axis = 0; axis < width; axis += 1) {
      array[vertex * size + axis] = source.array[vertex * stride + offset + axis];
    }
  }
  to.setAttribute(target, new THREE.BufferAttribute(array, size, source.normalized));
}

function packGeometry(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const packed = new THREE.BufferGeometry();
  copyAttribute(geometry, packed, 'position', 'position', 4);
  copyAttribute(geometry, packed, 'normal', 'normal', 4);
  copyAttribute(geometry, packed, 'uv', 'uv', 2);
  copyAttribute(geometry, packed, 'color', 'ao', 4);
  packed.setIndex(geometry.getIndex());
  return packed;
}

function createAssemblyNodes(): Map<AssemblyId, AssemblyNode> {
  const nodes = new Map<AssemblyId, AssemblyNode>();
  for (const [index, assembly] of ASSEMBLIES.entries()) {
    const node: AssemblyNode = {
      id: assembly.id,
      components: new Map(),
      out: new THREE.Vector3(...assembly.explode),
      offset: new THREE.Vector3(),
      order: index / ASSEMBLIES.length,
      visible: true,
    };
    for (const component of assembly.components) {
      node.components.set(component.id, {
        id: component.id,
        assembly: node,
        pick: 0,
        pickTarget: 0,
        out: new THREE.Vector3(...component.out),
        offset: new THREE.Vector3(),
        box: new THREE.Box3(),
        pieces: [],
        spin: 0,
        pivot: new THREE.Matrix4(),
        moved: true,
      });
    }
    nodes.set(assembly.id, node);
  }
  return nodes;
}

/** Sorts the meshes of the loaded model by material and by side of the cut. */
function collectBatches(
  source: THREE.Object3D,
  assemblies: Map<AssemblyId, AssemblyNode>,
): BatchSource[] {
  const batches = new Map<string, BatchSource>();
  const hidden = new Set<string>((source.userData.hidden as string[] | undefined) ?? []);
  source.updateMatrixWorld(true);
  for (const child of source.children) {
    const front = child.name.endsWith('__front');
    const [assemblyId, componentId] = child.name.replace('__front', '').split('--');
    const component = assemblies.get(assemblyId as AssemblyId)?.components.get(componentId ?? '');
    if (!component) throw new Error(`Model node without notes: ${child.name}`);
    component.box.expandByObject(child);
    child.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const mesh = object as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
      const { name } = mesh.material;
      const key = `${name}|${front}`;
      const batch = batches.get(key) ?? { name, front, items: [] };
      batches.set(key, batch);
      batch.items.push({
        geometry: packGeometry(mesh.geometry),
        matrix: mesh.matrixWorld.clone(),
        component,
        hidden: hidden.has(`${child.name}|${name}`),
      });
      mesh.geometry.dispose();
    });
    // Bearing races stand still on a real engine. They read better when they turn with the shaft.
    if (assemblyId === 'ox-turbopump' || assemblyId === 'fuel-turbopump') {
      component.spin = assemblyId === 'ox-turbopump' ? 1 : -1;
      component.pivot.makeTranslation(child.position);
    }
  }
  return [...batches.values()];
}

/**
 * Turns the loaded glTF into named assemblies and components. All meshes that share a material
 * live in one BatchedMesh, so the whole engine takes some 60 draw calls instead of 440.
 */
export function buildEngineModel(
  source: THREE.Object3D,
  textures: TextureSet,
  anisotropy: number,
): EngineModel {
  prepareTextures(textures, anisotropy);
  const assemblies = createAssemblyNodes();
  const model: EngineModel = {
    root: new THREE.Group(),
    batches: [],
    fronts: new Set(),
    pieces: new Map(),
    assemblies,
    components: [...assemblies.values()].flatMap((assembly) => [...assembly.components.values()]),
  };
  const tint = new THREE.Color(1, 0, 0);
  for (const { name, front, items } of collectBatches(source, assemblies)) {
    const vertices = items.reduce(
      (count, item) => count + item.geometry.getAttribute('position').count,
      0,
    );
    const indices = items.reduce((count, item) => count + (item.geometry.index?.count ?? 0), 0);
    const batch = new THREE.BatchedMesh(
      items.length,
      vertices,
      indices,
      makeMaterial(name, textures, front),
    );
    batch.name = name;
    batch.receiveShadow = true;
    batch.castShadow = castsShadow(batch);
    batch.frustumCulled = false;
    // Culling or sorting by piece makes three.js write a small texture per batch in the middle of
    // every pass. On tile-based GPUs each of those writes stores and reloads the whole picture.
    batch.perObjectFrustumCulled = false;
    batch.sortObjects = false;
    const pieces: Piece[] = [];
    for (const { geometry, matrix, component, hidden } of items) {
      const id = batch.addInstance(batch.addGeometry(geometry));
      batch.setMatrixAt(id, matrix);
      // Green carries the pick and blue the open assembly, see surfaces.ts.
      batch.setColorAt(id, tint);
      const piece: Piece = { batch, id, component, rest: matrix, visible: true, hidden };
      pieces[id] = piece;
      component.pieces.push(piece);
      geometry.dispose();
    }
    model.pieces.set(batch, pieces);
    model.batches.push(batch);
    if (front) model.fronts.add(batch);
    model.root.add(batch);
  }
  return model;
}
