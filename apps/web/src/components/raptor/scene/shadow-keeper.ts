import * as THREE from 'three';

interface Pose {
  cut: number;
  explode: number;
  open: number;
  turn: number;
}

const MOVED = 1e-4;
const TURNED = 0.004;

function differs(a: Pose, b: Pose, turn: number): boolean {
  return (
    Math.abs(a.cut - b.cut) > MOVED ||
    Math.abs(a.explode - b.explode) > MOVED ||
    Math.abs(a.open - b.open) > MOVED ||
    Math.abs(a.turn - b.turn) > turn
  );
}

/**
 * The main lamp, and when its shadow is drawn again. Shadows only change when something moves.
 * While the picture glides they wait, and a hand or a scroll gets every second or third one.
 */
export function createShadowKeeper(lite: boolean) {
  const key = new THREE.DirectionalLight(0xfff4e6, 2.1);
  key.target.position.set(0.1, 1.5, 0);
  key.castShadow = true;
  // The engine is twice as tall as it is wide, and so is its shadow map.
  key.shadow.mapSize.set(1, 2).multiplyScalar(lite ? 768 : 1024);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.006;
  key.shadow.radius = 5;
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 11;

  const never: Pose = { cut: -1, explode: -1, open: -1, turn: 0 };
  let drawn = never;
  let current = never;
  let frame = 0;

  /** Closes the lamp's view around the engine at rest and opens it while the engine stands apart. */
  function frameShadow(apart: number) {
    const { camera } = key.shadow;
    const side = THREE.MathUtils.lerp(0.84, 1.9, apart);
    camera.left = -side;
    camera.right = side;
    camera.top = THREE.MathUtils.lerp(1.7, 2.6, apart);
    camera.bottom = -THREE.MathUtils.lerp(1.7, 2.3, apart);
    camera.updateProjectionMatrix();
  }
  frameShadow(0);

  return {
    key,
    /** Returns true while the engine is moving or its shadow is out of date. */
    update(renderer: THREE.WebGLRenderer, { glide, ...pose }: Pose & { glide: boolean }): boolean {
      const stale = differs(drawn, pose, TURNED);
      const moving = differs(current, pose, MOVED);
      current = pose;
      let due = stale;
      if (stale && moving) {
        due = !glide && frame % (lite ? 3 : 2) === 0;
        if (!glide) frame += 1;
      }
      if (due) {
        frameShadow(Math.min(1, Math.max(pose.explode, pose.open) * 1.6));
        renderer.shadowMap.needsUpdate = true;
        drawn = pose;
      }
      return stale || moving;
    },
    dispose() {
      key.dispose();
    },
  };
}
