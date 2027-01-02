import * as THREE from 'three';
import { ASSEMBLY_FLOWS } from '@content/raptor-3/flows';
import type { AssemblyId } from '@content/raptor-3/types';
import {
  buildEngineModel,
  castsShadow,
  type AssemblyNode,
  type ComponentNode,
  type Piece,
} from './engine-model';
import { createPickedSilhouette } from './picked-silhouette';
import { shared, type TextureSet } from './surfaces';

/** What is being read: a whole assembly, or one component of it. */
export interface Focus {
  assembly: AssemblyId;
  component: string | null;
}

export interface Apart {
  explode: number;
  open: number;
}

/** The tables a BatchedMesh keeps in textures. They are private in three.js. */
interface BatchTables {
  _indirectTexture: THREE.Texture;
  _matricesTexture: THREE.Texture;
  _colorsTexture: THREE.Texture;
}

const EPSILON = 0.0005;

export function ease(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Assemblies leave one after the other while the engine comes apart. */
function slide(order: number, explode: number): number {
  return ease(THREE.MathUtils.clamp(explode * 1.35 - order * 0.35, 0, 1));
}

/** The engine as something that can be cut, pulled apart, spun and picked. */
export function buildEngine(source: THREE.Object3D, textures: TextureSet, anisotropy: number) {
  const model = buildEngineModel(source, textures, anisotropy);
  const { root, batches, fronts, assemblies, components } = model;
  const silhouette = createPickedSilhouette(components);
  const sentVersions = new Map<THREE.Texture, number>();
  const visiblePieces = new Map(
    batches.map((batch) => [batch, model.pieces.get(batch)?.length ?? 0]),
  );
  const vector = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Matrix4();
  const unpivot = new THREE.Matrix4();
  const tint = new THREE.Color();
  let angle = 0;
  let explode = 0;
  let open = 0;
  let opened: AssemblyId | null = null;
  let othersHidden = false;
  let closed = false;
  let visibilityStale = true;

  function assemblyNode(id: AssemblyId): AssemblyNode {
    const node = assemblies.get(id);
    if (!node) throw new Error(`Assembly "${id}" is not in the model.`);
    return node;
  }

  function placePiece(piece: Piece, component: ComponentNode) {
    matrix.copy(piece.rest);
    if (component.spin) matrix.premultiply(turn);
    vector.copy(component.assembly.offset).add(component.offset);
    matrix.elements[12] += vector.x;
    matrix.elements[13] += vector.y;
    matrix.elements[14] += vector.z;
    piece.batch.setMatrixAt(piece.id, matrix);
  }

  /** Moves what has moved since the last frame and nothing else. */
  function place() {
    for (const assembly of assemblies.values()) {
      vector.copy(assembly.out).multiplyScalar(slide(assembly.order, explode));
      if (vector.equals(assembly.offset)) continue;
      assembly.offset.copy(vector);
      for (const component of assembly.components.values()) component.moved = true;
    }
    for (const component of components) {
      vector.copy(component.out).multiplyScalar(component.assembly.id === opened ? ease(open) : 0);
      if (!vector.equals(component.offset)) {
        component.offset.copy(vector);
        component.moved = true;
      }
      if (!component.moved) continue;
      component.moved = false;
      if (component.spin) {
        unpivot.copy(component.pivot).invert();
        turn
          .makeRotationY(angle * component.spin)
          .premultiply(component.pivot)
          .multiply(unpivot);
      }
      for (const piece of component.pieces) placePiece(piece, component);
    }
  }

  function tintComponent(component: ComponentNode) {
    tint.setRGB(1, component.pick, component.assembly.id === opened ? 1 : 0);
    for (const piece of component.pieces) piece.batch.setColorAt(piece.id, tint);
  }

  /** Leaves out what has faded away and, while the engine is whole, what lies buried inside it. */
  function updateVisibility(whole: boolean) {
    if (whole === closed && !visibilityStale) return;
    closed = whole;
    visibilityStale = false;
    for (const component of components) {
      for (const piece of component.pieces) {
        const buried = whole && piece.hidden && !component.pickTarget;
        const visible = component.assembly.visible && !buried;
        if (piece.visible === visible) continue;
        piece.visible = visible;
        piece.batch.setVisibleAt(piece.id, visible);
        const count = visiblePieces.get(piece.batch) ?? 0;
        visiblePieces.set(piece.batch, count + (visible ? 1 : -1));
      }
    }
  }

  return {
    root,
    setCut(amount: number) {
      shared.uCut.value = amount;
    },
    setExplode(amount: number) {
      explode = amount;
    },
    /** Second level: one assembly comes apart and the others fade out of the picture. */
    setOpen(id: AssemblyId | null, amount: number) {
      if (id !== opened && (id || amount === 0)) {
        opened = id;
        for (const component of components) tintComponent(component);
      }
      open = amount;
      shared.uHide.value = THREE.MathUtils.smoothstep(amount, 0.08, 0.7);
      const hideOthers = shared.uHide.value > 0.999;
      if (hideOthers !== othersHidden) {
        othersHidden = hideOthers;
        for (const assembly of assemblies.values()) {
          assembly.visible = assembly.id === opened || !hideOthers;
        }
        visibilityStale = true;
      }
      const cut = shared.uCut.value;
      updateVisibility(cut < EPSILON && explode < EPSILON && amount < EPSILON);
      for (const batch of batches) {
        const front = fronts.has(batch);
        batch.visible = (visiblePieces.get(batch) ?? 0) > 0 && !(front && cut >= 0.999);
        if (front) batch.castShadow = cut < 0.5 && castsShadow(batch);
      }
      shared.uExplode.value = Math.max(explode, amount);
      place();
    },
    setGlow(amount: number) {
      shared.uGlow.value = amount;
    },
    setMouthLight(amount: number) {
      shared.uMouth.value = amount;
    },
    setFocus(focus: Focus | null) {
      for (const component of components) {
        const inAssembly = component.assembly.id === focus?.assembly;
        const picked = inAssembly && (!focus?.component || component.id === focus.component);
        component.pickTarget = picked ? 1 : 0;
      }
      visibilityStale = true;
    },
    pickedSilhouette: silhouette.update,
    /** Sends every changed table to the GPU before a picture begins, never in the middle of one. */
    flush(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
      for (const batch of batches) {
        const material = batch.material as THREE.Material;
        batch.onBeforeRender(renderer, scene, camera, batch.geometry, material, root);
        const tables = batch as unknown as BatchTables;
        for (const table of [
          tables._indirectTexture,
          tables._matricesTexture,
          tables._colorsTexture,
        ]) {
          if (sentVersions.get(table) === table.version) continue;
          sentVersions.set(table, table.version);
          renderer.initTexture(table);
        }
      }
    },
    /** The component under a ray, or null. Hidden pieces do not count. */
    pick(ray: THREE.Raycaster): Focus | null {
      let nearest = Number.POSITIVE_INFINITY;
      let picked: ComponentNode | undefined;
      for (const batch of batches) {
        if (!batch.visible) continue;
        for (const hit of ray.intersectObject(batch, false)) {
          if (hit.distance >= nearest || hit.batchId === undefined) continue;
          nearest = hit.distance;
          picked = model.pieces.get(batch)?.[hit.batchId]?.component;
        }
      }
      return picked ? { assembly: picked.assembly.id, component: picked.id } : null;
    },
    /** Where something will be once the model has come to rest: center and size in meters. */
    bounds(focus: Focus, apart: Apart) {
      const assembly = assemblyNode(focus.assembly);
      const shift = assembly.out.clone().multiplyScalar(slide(assembly.order, apart.explode));
      const box = new THREE.Box3();
      for (const component of assembly.components.values()) {
        if (focus.component && component.id !== focus.component) continue;
        vector.copy(component.out).multiplyScalar(ease(apart.open)).add(shift);
        box.union(component.box.clone().translate(vector));
      }
      const size = box.getSize(new THREE.Vector3());
      return {
        center: box.getCenter(new THREE.Vector3()),
        width: Math.hypot(size.x, size.z),
        height: size.y,
      };
    },
    assemblyBox(id: AssemblyId): THREE.Box3 {
      const box = new THREE.Box3();
      for (const component of assemblyNode(id).components.values()) box.union(component.box);
      return box;
    },
    /**
     * How far the component next to a point moves when its assembly is fully open. A small
     * component close by counts for more than the big shell around it.
     */
    travelAt(id: AssemblyId, point: THREE.Vector3): THREE.Vector3 {
      let nearest = Number.POSITIVE_INFINITY;
      let travel = new THREE.Vector3();
      for (const component of assemblyNode(id).components.values()) {
        if (ASSEMBLY_FLOWS[id]?.aside?.includes(component.id)) continue;
        component.box.getSize(vector);
        const size = Math.cbrt(vector.x * vector.y * vector.z);
        const distance = component.box.distanceToPoint(point) + 0.4 * size;
        if (distance >= nearest) continue;
        nearest = distance;
        travel = component.out;
      }
      return travel;
    },
    /** Returns true while something is still moving. */
    tick(delta: number, spin: number, instant = false): boolean {
      let busy = false;
      for (const component of components) {
        const difference = component.pickTarget - component.pick;
        if (!difference) continue;
        if (Math.abs(difference) > 0.004 && !instant) {
          component.pick += difference * Math.min(1, delta * 9);
          busy = true;
        } else {
          component.pick = component.pickTarget;
        }
        tintComponent(component);
      }
      if (spin <= 0.001) return busy;
      angle += delta * spin * 7;
      for (const component of components) if (component.spin) component.moved = true;
      place();
      return true;
    },
    dispose() {
      silhouette.dispose();
      for (const batch of batches) {
        (batch.material as THREE.Material).dispose();
        batch.dispose();
      }
    },
  };
}

export type Engine = ReturnType<typeof buildEngine>;
