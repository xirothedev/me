import * as THREE from 'three';
import { SHOTS, type Shot } from '@content/raptor-3/shots';
import { startModelDownload } from '../model-download';
import { aimCamera, mixShots, placeCamera, shotAt, type Frame } from '../scene/camera';
import {
  buildStage,
  configureRenderer,
  FOV,
  NO_EXTRA,
  type Extra,
  type Stage,
} from '../scene/stage';
import { settleTurn } from '../turntable';
import { fitPortrait } from '../portrait-fit';
import { failViewer, getViewer, live, setViewer } from '../viewer-state';
import { placeCallouts } from './callouts';
import { loadModel, loadTextures } from './load-assets';
import { createNameTag } from './name-tag';
import { createReadingPose } from './reading-pose';
import { rehearse } from './rehearsal';
import { createResolution } from './resolution';
import { Springs } from './springs';

const { clamp, degToRad, lerp, smoothstep } = THREE.MathUtils;
const LAST = SHOTS.length - 1;
/** Share of the window by which the engine steps aside for the text. */
const SHIFT_RIGHT = 0.17;
/** The framing is made for 3:2 and wider. */
const DESIGN_ASPECT = 1.5;
const STORY_PACE = 6;
const LONGEST_STEP = 0.06;
const COMPILE_PATIENCE = 5000;
const LIGHTS_PAUSE = 20;
/** A scene that ran this long and was then lost says nothing about the device. */
const PROVEN_TIME = 30_000;
const MOST_LOSSES = 2;

interface Point {
  x: number;
  y: number;
}

/** Runs the 3D picture in a canvas until it is disposed. Nothing in here touches React. */
export function createWorld(container: HTMLElement): { dispose: () => void } {
  const canvas = document.createElement('canvas');
  container.append(canvas);
  // A second and a third try ask less of the graphics chip.
  const { losses } = getViewer();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: losses < MOST_LOSSES,
    powerPreference: 'high-performance',
  });
  configureRenderer(renderer);
  renderer.setPixelRatio(clamp(window.devicePixelRatio, 1, 2 - losses / 2));
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
  const { lite } = startModelDownload();
  const resolution = createResolution(renderer);
  const aim = new Springs({ x: 0, y: 0 });
  const raycaster = new THREE.Raycaster();
  let stage: Stage | null = null;
  let render: ((seconds: number) => void) | null = null;
  const started = performance.now();
  let disposed = false;
  let request = 0;
  let pause = 0;
  let lastFrame = 0;
  let width = 1;
  let height = 1;

  function requestFrame() {
    if (disposed || request) return;
    window.clearTimeout(pause);
    request = window.requestAnimationFrame((now) => {
      request = 0;
      const seconds = Math.max(0, now - lastFrame) / 1000;
      lastFrame = now;
      render?.(seconds);
    });
  }

  function resize() {
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // A new size empties the canvas, so draw again before the browser paints.
    render?.(0);
    requestFrame();
  }

  /** Eases the story toward where the page has been scrolled. Returns true while it moves. */
  function followScroll(delta: number): boolean {
    const distance = live.goal - live.position;
    if (live.still || Math.abs(distance) < 1e-4) {
      live.position = live.still ? Math.round(live.goal) : live.goal;
      return false;
    }
    live.position += distance * (1 - Math.exp(-STORY_PACE * delta));
    return true;
  }

  function defaultFrame(tall: boolean): Frame {
    return tall
      ? { x: 0, y: 0, width, height: height * 0.44 }
      : { x: width * 0.5, y: 0, width: width * 0.5, height };
  }

  /** Where the engine stands in the story, and how far the camera steps back for it. */
  function storyPlace(tall: boolean) {
    if (tall) return { x: width / 2, ...fitPortrait(height, live.position, live.panels) };
    // Squarer windows step back, so the engine stays clear of the words.
    const distance = Math.max(1, DESIGN_ASPECT / (width / height));
    return { x: width * (0.5 + SHIFT_RIGHT), y: height / 2, distance };
  }

  function aimAt(home: Point, frame: Frame, near: number, delta: number, instant: boolean) {
    aim.begin(delta, instant);
    const x = aim.follow('x', lerp(home.x, frame.x + frame.width / 2, near), 16);
    const y = aim.follow('y', lerp(home.y, frame.y + frame.height / 2, near), 16);
    aimCamera(camera, width, height, x, y);
  }

  function createRender(current: Stage) {
    const reading = createReadingPose(current.engine);
    const placeTag = createNameTag(current.engine);
    let clock = 3;
    let shown = false;
    let paced = false;

    return (seconds: number) => {
      resolution.apply();
      const viewer = getViewer();
      const { still, turn } = live;
      const delta = Math.min(seconds, LONGEST_STEP);
      const instant = still || !shown;
      const tall = height > width;
      const frame = live.frame ?? defaultFrame(tall);
      const turning = settleTurn(delta, still);
      const scrolling = followScroll(delta);
      const near = smoothstep(live.position, LAST - 0.6, LAST - 0.19);

      let shot: Shot = shotAt(live.position, tall);
      const burning = near > 0.5 || shot.fire > 0.05;
      let extra: Extra = { ...NO_EXTRA, still, flame: burning ? viewer.flame : 'liftoff' };
      let gliding = false;
      if (near > 0) {
        const pose = reading.step(viewer, delta, {
          instant,
          still,
          zoom: live.zoom,
          frame,
          height,
        });
        shot = mixShots(shot, pose.shot, near);
        extra = {
          ...extra,
          ...pose.extra,
          open: pose.extra.open * near,
          dim: pose.extra.dim * near,
          flowing: pose.extra.flowing * near,
          // Only a switch between parts. A hand on the model still gets a live shadow.
          glide: !turn.held && near > 0.99 && !viewer.explode && !reading.exploded,
        };
        gliding = reading.moving;
      }
      shot.az += turn.az;
      shot.el = clamp(shot.el + turn.el, -50, 80);
      extra.turn = degToRad(turn.az);
      if (still) shot.spin = 0;
      else clock += delta;
      const place = storyPlace(tall);
      shot.dist *= lerp(place.distance, 1, near);

      aimAt(place, frame, near, delta, instant);
      placeCamera(camera, shot);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const pixelHeight = height * renderer.getPixelRatio();
      const motion = current.update(shot, clock, delta, camera, pixelHeight, extra);
      current.draw(camera, extra);

      const view = { camera, width, height, tall };
      if (live.root) live.root.dataset.tone = shot.dark > 0.42 ? 'dark' : 'light';
      placeCallouts(view);
      placeTag(view, frame, extra, shot.explode);
      if (!shown) {
        shown = true;
        setViewer({ status: 'ready' });
      }

      const moving = turning || scrolling || gliding || aim.moving;
      const lively = moving || (motion === 'moving' && !still);
      const more = lively || (motion === 'lights' && !still);
      resolution.observe(seconds, { moving, paced, more });
      // Small lights in a still engine do with some 30 pictures a second on any screen.
      paced = more && !lively;
      if (lively) requestFrame();
      else if (more) pause = window.setTimeout(requestFrame, LIGHTS_PAUSE);
    };
  }

  function nextFrame(): Promise<void> {
    return new Promise((resolve, reject) => {
      window.requestAnimationFrame(() => {
        if (disposed) reject(new DOMException('The picture was closed.', 'AbortError'));
        else resolve();
      });
    });
  }

  async function start() {
    const onProgress = (progress: number) => {
      if (!disposed) setViewer({ progress: progress * 0.9 });
    };
    const [model, textures] = await Promise.all([loadModel(onProgress), loadTextures()]);
    if (disposed) return;
    const built = buildStage(renderer, model, textures, { lite, anisotropy: lite ? 4 : 8 });
    stage = built;
    setViewer({ progress: 0.95 });
    await Promise.race([
      renderer.compileAsync(built.scene, camera).catch(() => {}),
      new Promise((resolve) => {
        window.setTimeout(resolve, COMPILE_PATIENCE);
      }),
    ]);
    await rehearse(built, camera, canvas.height, nextFrame);
    renderer.shadowMap.needsUpdate = true;
    render = createRender(built);
    live.pickAt = (x, y) => {
      const point = new THREE.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2);
      raycaster.setFromCamera(point, camera);
      return built.engine.pick(raycaster);
    };
    setViewer({ progress: 1 });
    requestFrame();
  }

  function handleContextLost() {
    if (disposed) return;
    const visible = document.visibilityState === 'visible';
    const proven = performance.now() - started > PROVEN_TIME;
    const next = proven || !visible ? losses : losses + 1;
    const rebuild = () => {
      if (disposed) return;
      if (next > MOST_LOSSES) failViewer('the browser took the graphics memory back three times');
      else
        setViewer({ status: 'loading', progress: 0, build: getViewer().build + 1, losses: next });
    };
    // Phones may take the graphics memory back while the page is in the background.
    if (visible) rebuild();
    else document.addEventListener('visibilitychange', rebuild, { once: true });
  }

  canvas.addEventListener('webglcontextlost', handleContextLost);
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  live.requestFrame = requestFrame;
  start().catch((error: unknown) => {
    if (disposed) return;
    console.error(error);
    failViewer('the model did not load', error);
  });

  return {
    dispose() {
      disposed = true;
      observer.disconnect();
      window.cancelAnimationFrame(request);
      window.clearTimeout(pause);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      if (live.requestFrame === requestFrame) live.requestFrame = () => {};
      live.pickAt = () => null;
      stage?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
