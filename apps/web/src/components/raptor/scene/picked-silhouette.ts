import * as THREE from 'three';
import type { ComponentNode, Piece } from './engine-model';

/** Stand-ins that share the buffers of the batches, for the line around what is being read. */
export function createPickedSilhouette(components: ComponentNode[]) {
  const group = new THREE.Group();
  group.matrixAutoUpdate = false;
  const standIns = new Map<Piece, THREE.Mesh>();

  function standInFor(piece: Piece): THREE.Mesh {
    const existing = standIns.get(piece);
    if (existing) return existing;
    const geometry = new THREE.BufferGeometry();
    const range = piece.batch.getGeometryRangeAt(piece.batch.getGeometryIdAt(piece.id));
    geometry.setAttribute('position', piece.batch.geometry.getAttribute('position'));
    geometry.setIndex(piece.batch.geometry.getIndex());
    if (range) geometry.setDrawRange(range.start, range.count);
    const mesh = new THREE.Mesh(geometry);
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    standIns.set(piece, mesh);
    group.add(mesh);
    return mesh;
  }

  return {
    update(): THREE.Group {
      for (const mesh of standIns.values()) mesh.visible = false;
      for (const component of components) {
        if (!component.pickTarget) continue;
        for (const piece of component.pieces) {
          if (!piece.visible || !piece.batch.visible) continue;
          const mesh = standInFor(piece);
          mesh.visible = true;
          piece.batch.getMatrixAt(piece.id, mesh.matrix);
          mesh.matrixWorldNeedsUpdate = true;
        }
      }
      return group;
    },
    dispose() {
      for (const mesh of standIns.values()) mesh.geometry.dispose();
      standIns.clear();
    },
  };
}
