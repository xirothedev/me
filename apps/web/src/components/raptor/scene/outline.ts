import * as THREE from 'three';
import type { Engine } from './engine';

const LINE_WIDTH = 2;

/**
 * A line around whatever is being read. The picked meshes are drawn alone into a small mask, then
 * the edge of that mask is laid over the picture. The line also runs behind other metal, so a
 * hidden component can still be found by its shape.
 */
export function createOutline(lite: boolean) {
  const mask = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, samples: lite ? 0 : 4 });
  const flat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const uniforms = {
    uMask: { value: mask.texture },
    uPx: { value: new THREE.Vector2() },
    uCol: { value: new THREE.Color() },
    uA: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D uMask; uniform vec2 uPx; uniform vec3 uCol; uniform float uA;
      void main(){
        float c = texture2D(uMask, vUv).r, m = 0.;
        for (int i = 0; i < 16; i++) { float a = float(i) * .3927; m = max(m, texture2D(uMask, vUv + vec2(cos(a), sin(a)) * uPx).r); }
        float line = m * (1. - c);
        gl_FragColor = vec4(uCol, uA * max(line, c * .07));
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const overlay = new THREE.Scene().add(quad);
  const overlayCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pickedOnly = new THREE.Scene();
  pickedOnly.overrideMaterial = flat;
  pickedOnly.matrixAutoUpdate = false;
  const buffer = new THREE.Vector2();
  const clearColor = new THREE.Color();

  return {
    /** Call right after the picture itself was drawn. */
    draw(
      renderer: THREE.WebGLRenderer,
      engine: Engine,
      camera: THREE.PerspectiveCamera,
      strength: number,
      color: THREE.Color,
    ) {
      if (strength < 0.01) return;
      renderer.getDrawingBufferSize(buffer);
      const ratio = renderer.getPixelRatio();
      // One sample for each CSS pixel is enough for a line of two.
      const scale = (lite ? 0.75 : 1) / ratio;
      const width = Math.max(2, Math.round(buffer.x * scale));
      const height = Math.max(2, Math.round(buffer.y * scale));
      if (mask.width !== width || mask.height !== height) mask.setSize(width, height);
      uniforms.uPx.value.set((LINE_WIDTH * ratio) / buffer.x, (LINE_WIDTH * ratio) / buffer.y);
      uniforms.uCol.value.copy(color);
      uniforms.uA.value = strength;

      pickedOnly.matrix.copy(engine.root.matrixWorld);
      pickedOnly.matrixWorldNeedsUpdate = true;
      const silhouette = engine.pickedSilhouette();
      if (silhouette.parent !== pickedOnly) pickedOnly.add(silhouette);

      const { autoClear } = renderer;
      const shadowsPending = renderer.shadowMap.needsUpdate;
      const clearAlpha = renderer.getClearAlpha();
      renderer.getClearColor(clearColor);
      renderer.shadowMap.needsUpdate = false;
      renderer.autoClear = true;
      renderer.setRenderTarget(mask);
      renderer.setClearColor(0x000000, 1);
      renderer.render(pickedOnly, camera);
      renderer.setRenderTarget(null);
      renderer.setClearColor(clearColor, clearAlpha);
      renderer.autoClear = false;
      renderer.render(overlay, overlayCamera);
      renderer.autoClear = autoClear;
      renderer.shadowMap.needsUpdate = shadowsPending;
    },
    dispose() {
      mask.dispose();
      flat.dispose();
      material.dispose();
      quad.geometry.dispose();
    },
  };
}
