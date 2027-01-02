import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { downloadFile, startModelDownload, textureUrl } from '../model-download';
import { TEXTURE_FILES, type TextureSet } from '../scene/surfaces';

export async function loadModel(onProgress: (progress: number) => void): Promise<THREE.Group> {
  const download = startModelDownload();
  onProgress(download.progress);
  download.onProgress = onProgress;
  const [data] = await Promise.all([download.data, MeshoptDecoder.ready]);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(data, '');
  return scene;
}

/** Reads a picture as plain data. Where a phone refuses, the browser's own image reader does it. */
async function decodeImage(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(blob, {
      colorSpaceConversion: 'none',
      premultiplyAlpha: 'none',
    });
  } catch {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } finally {
      URL.revokeObjectURL(url);
    }
    return image;
  }
}

async function loadTexture(name: string): Promise<THREE.Texture | null> {
  try {
    const data = await downloadFile(textureUrl(name));
    const image = await decodeImage(new Blob([data], { type: 'image/webp' }));
    const texture = new THREE.Texture(image);
    texture.flipY = false;
    // The copy in main memory is not needed once the graphics chip has its own.
    texture.onUpdate = () => {
      if ('close' in image) image.close();
      texture.onUpdate = null;
    };
    return texture;
  } catch (error) {
    // The grain of a surface is no reason to show no engine.
    console.warn(name, error);
    return null;
  }
}

export async function loadTextures(): Promise<TextureSet> {
  const textures = await Promise.all(TEXTURE_FILES.map(loadTexture));
  const set: TextureSet = {};
  for (const [index, name] of TEXTURE_FILES.entries()) {
    const texture = textures[index];
    if (texture) set[name] = texture;
  }
  return set;
}
