import * as THREE from 'three';
import { getAssembly, isAssemblyId } from '@content/raptor-3/assemblies';
import { ASSEMBLY_FLOWS } from '@content/raptor-3/flows';
import { NO_FLOW, type Shot } from '@content/raptor-3/shots';
import { CUT_AZIMUTH, FLUID_IDS, type AssemblyId } from '@content/raptor-3/types';
import { fitDistance, type Frame } from '../scene/camera';
import type { Engine, Focus } from '../scene/engine';
import { FOV, type Extra } from '../scene/stage';
import type { ViewerState } from '../viewer-state';
import { Springs } from './springs';

const CLOSED = 0.02;
const WHOLE_ENGINE_VIEW = { az: 20, el: 6, cut: 0 };

interface Request {
  focus: Focus | null;
  /** Whether the assembly stands open. */
  open: boolean;
  cut: number;
  az: number;
  el: number;
}

interface Target {
  width: number;
  height: number;
  center: THREE.Vector3;
}

export interface ReadingPose {
  shot: Shot;
  extra: Pick<Extra, 'focus' | 'opened' | 'open' | 'dim' | 'flow' | 'flowing'>;
}

function readRequest(viewer: ViewerState): Request {
  const assembly = isAssemblyId(viewer.page) ? getAssembly(viewer.page) : null;
  const component = assembly?.components.find((entry) => entry.id === viewer.component);
  const open =
    Boolean(component) && viewer.split && !viewer.explode && !viewer.fire && viewer.flow !== true;
  const inside = Boolean(component?.inside) && !open;
  const view = assembly?.view ?? WHOLE_ENGINE_VIEW;
  const cut = viewer.cut ?? (inside ? 1 : view.cut);
  const faceCut = inside || Boolean(viewer.cut) || (Boolean(assembly) && cut > 0.5 && !open);
  return {
    focus: assembly ? { assembly: assembly.id, component: component?.id ?? null } : null,
    open,
    cut,
    az: faceCut ? CUT_AZIMUTH : view.az,
    el: viewer.fire ? -6 : view.el,
  };
}

/** What the camera should frame, once everything has come to rest. */
function findTarget(engine: Engine, viewer: ViewerState, request: Request): Target {
  if (viewer.fire) return { width: 1.6, height: 5.4, center: new THREE.Vector3(0.1, 0.2, 0) };
  const { focus } = request;
  if (!focus) {
    return {
      width: 1.5,
      height: 3 + viewer.explode * 2.6,
      center: new THREE.Vector3(0.12, 1.45 + viewer.explode * 0.45, 0),
    };
  }
  const apart = { explode: viewer.explode, open: request.open ? 1 : 0 };
  const part = engine.bounds(focus, apart);
  const whole = engine.bounds({ assembly: focus.assembly, component: null }, apart);
  // A tiny component keeps some of its surroundings.
  const least = focus.component ? 0.5 : 0;
  return {
    width: Math.max(part.width, whole.width * least, 0.2),
    height: Math.max(part.height, whole.height * least, 0.2),
    center: part.center,
  };
}

/** The camera and the model while component notes are read. */
export function createReadingPose(engine: Engine) {
  const springs = new Springs({
    az: 20,
    el: 6,
    distance: 9,
    x: 0.12,
    y: 1.42,
    z: 0,
    cut: 0,
    explode: 0,
    open: 0,
    dim: 0,
    dark: 0,
    fire: 0,
    spin: 1,
    allFlow: 0,
    localFlow: 0,
    zoom: 1,
  });
  let opened: AssemblyId | null = null;
  let stream: AssemblyId | null = null;

  /** The assembly read before closes first, then the next one opens. */
  function followOpening({ focus, open }: Request) {
    const wanted = focus?.assembly ?? null;
    const free = !opened || opened === wanted || springs.get('open') < CLOSED;
    if (free) opened = wanted;
    else springs.moving = true;
    springs.follow('open', open && free ? 1 : 0, free ? 9 : 15);
  }

  /** The flow of the assembly read before fades first, then the next one starts. */
  function followStream(viewer: ViewerState, { focus }: Request, still: boolean) {
    const own = viewer.flow === null && !viewer.fire && !viewer.explode;
    const wanted = own && focus && ASSEMBLY_FLOWS[focus.assembly] ? focus.assembly : null;
    if (stream !== wanted && (springs.get('localFlow') < CLOSED || still)) stream = wanted;
    const on = Boolean(wanted) && stream === wanted;
    springs.follow('localFlow', on ? 1 : 0, on ? 7 : 22);
    if (stream !== wanted) springs.moving = true;
  }

  function readingDim(viewer: ViewerState, focus: Focus | null): number {
    if (!focus || viewer.fire) return 0;
    return viewer.flow === true || viewer.explode ? 0.45 : 1;
  }

  return {
    get moving() {
      return springs.moving;
    },
    get exploded() {
      return springs.get('explode') > 0;
    },
    step(
      viewer: ViewerState,
      delta: number,
      options: { instant: boolean; still: boolean; zoom: number; frame: Frame; height: number },
    ): ReadingPose {
      const request = readRequest(viewer);
      const { focus } = request;
      const allFlow = viewer.flow === true;
      springs.begin(delta, options.instant);
      followOpening(request);
      followStream(viewer, request, options.still);

      // The pumps turn only while there is something to see. A still picture costs nothing.
      const pumps = focus?.assembly === 'ox-turbopump' || focus?.assembly === 'fuel-turbopump';
      const spinning = viewer.spin && (!focus || pumps || allFlow || viewer.fire);
      const night = allFlow && request.cut > 0.35 ? 0.9 : 0;
      const target = findTarget(engine, viewer, request);
      const fit = fitDistance(target, options.frame, options.height, FOV, focus ? 0.72 : 0.9);

      const fire = springs.follow('fire', viewer.fire ? 1 : 0, 8);
      const flowing = springs.follow('allFlow', allFlow ? 1 : 0, 8);
      const spin = springs.follow('spin', spinning ? 1 : 0, 6);
      const zoom = springs.follow('zoom', options.zoom, 12);
      const flow = { ...NO_FLOW };
      for (const id of FLUID_IDS) flow[id] = flowing * (id === 'flame' ? fire : 1);
      const shot: Shot = {
        az: springs.follow('az', request.az, 8),
        el: springs.follow('el', request.el, 8),
        dist: springs.follow('distance', Math.max(1.25, fit), 8) * zoom,
        target: [
          springs.follow('x', target.center.x, 8),
          springs.follow('y', target.center.y, 8),
          springs.follow('z', target.center.z, 8),
        ],
        cut: springs.follow('cut', request.cut, 9),
        explode: springs.follow('explode', viewer.explode, 8),
        fire,
        dark: springs.follow('dark', viewer.fire ? 1 : night, 8),
        spin: spin * (allFlow || viewer.fire ? 1 : 0.2),
        flow,
      };
      return {
        shot,
        extra: {
          focus,
          opened,
          open: springs.get('open'),
          dim: springs.follow('dim', readingDim(viewer, focus), 10),
          flow: stream,
          flowing: springs.get('localFlow'),
        },
      };
    },
  };
}
