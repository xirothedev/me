const MEDIA = '/media/raptor-3';

/** Sizes in bytes, for the progress bar. A test keeps them equal to the files. */
export const MODEL_FILES = {
  full: { url: `${MEDIA}/engine.glb`, size: 5_232_752 },
  lite: { url: `${MEDIA}/engine-lite.glb`, size: 3_050_080 },
};

export function textureUrl(name: string): string {
  return `${MEDIA}/textures/${name}.webp`;
}

export interface ModelDownload {
  lite: boolean;
  data: Promise<ArrayBuffer>;
  progress: number;
  onProgress: (progress: number) => void;
}

/**
 * Phones, small machines and browsers that draw 3D without a graphics card get the lighter model,
 * fewer lights and smaller shadow maps.
 */
function prefersLite(): boolean {
  const { deviceMemory = 8 } = navigator as Navigator & { deviceMemory?: number };
  if (deviceMemory <= 4 || window.innerWidth < 800) return true;
  if (window.matchMedia('(pointer: coarse)').matches) return true;
  const probe = document.createElement('canvas');
  const context = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return !context;
}

const STALL_TIME = 15_000;
const RETRY_PAUSES = [500, 1500, 4000];

class HttpError extends Error {}

/** One try. A phone that changes networks can leave a download hanging, so a silent one is cut off. */
async function fetchOnce(
  url: string,
  onBytes: (count: number) => void,
  left: AbortSignal,
): Promise<ArrayBuffer> {
  const stall = new AbortController();
  const stop = () => stall.abort(new Error('the network went silent'));
  let timer = window.setTimeout(stop, STALL_TIME);
  let count = 0;
  try {
    const response = await fetch(url, { signal: AbortSignal.any([left, stall.signal]) });
    if (!response.ok) throw new HttpError(`HTTP ${response.status}`);
    if (!response.body) return await response.arrayBuffer();
    const counted = response.body.pipeThrough(
      new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
        transform(chunk, controller) {
          window.clearTimeout(timer);
          timer = window.setTimeout(stop, STALL_TIME);
          count += chunk.length;
          onBytes(count);
          controller.enqueue(chunk);
        },
      }),
    );
    return await new Response(counted).arrayBuffer();
  } finally {
    window.clearTimeout(timer);
  }
}

/** Tries again by itself. One lost packet on a phone is no reason to show no model. */
export async function downloadFile(
  url: string,
  onBytes: (count: number) => void = () => {},
  left: AbortSignal = new AbortController().signal,
  pauses = RETRY_PAUSES,
): Promise<ArrayBuffer> {
  try {
    return await fetchOnce(url, onBytes, left);
  } catch (error) {
    const [pause, ...rest] = pauses;
    if (left.aborted || error instanceof HttpError || pause === undefined) throw error;
    await new Promise((resolve) => {
      window.setTimeout(resolve, pause);
    });
    return downloadFile(url, onBytes, left, rest);
  }
}

let current: { download: ModelDownload; abort: AbortController } | null = null;

/**
 * Starts the big download as soon as the first script of the page runs. The 3D code is still on
 * its way then, so the two travel side by side.
 */
export function startModelDownload(): ModelDownload {
  if (current) return current.download;
  const lite = prefersLite();
  const file = lite ? MODEL_FILES.lite : MODEL_FILES.full;
  const abort = new AbortController();
  const entry: ModelDownload = {
    lite,
    progress: 0,
    onProgress: () => {},
    data: downloadFile(
      file.url,
      (count) => {
        entry.progress = Math.min(1, count / file.size);
        entry.onProgress(entry.progress);
      },
      abort.signal,
    ),
  };
  // The next try asks again.
  entry.data.catch(() => {
    if (current?.download === entry) current = null;
  });
  current = { download: entry, abort };
  return entry;
}

/** Stops a running download and lets go of the file once the page is left. */
export function dropModelDownload() {
  current?.abort.abort();
  current = null;
}
