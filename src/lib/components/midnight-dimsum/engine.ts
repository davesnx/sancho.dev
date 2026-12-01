// Main-thread side of public/midnight-dimsum/engine/worker.js.

/** The page an image sits on: its background and text colours, "#rrggbb". */
export type Page = { bg: string; text: string };

export type Info = { textZone?: number; lightShare?: number; level?: number; gain?: number };

export type Dimmed = { image: ImageData; info: Info; ms: number };

type Reply =
  | { id: number; width: number; height: number; pixels: Uint8Array; info: Info; ms: number; error?: undefined }
  | { id: number; error: string };

export type Dimmer = { dim: (image: ImageData, page: Page, redFilter: boolean) => Promise<Dimmed>; close: () => void };

export function createDimmer(): Dimmer {
  const worker = new Worker('/midnight-dimsum/engine/worker.js', { type: 'module' });
  const pending = new Map<number, { resolve: (d: Dimmed) => void; reject: (e: Error) => void }>();
  let next = 0;
  worker.onmessage = ({ data }: MessageEvent<Reply>) => {
    const p = pending.get(data.id);
    if (!p) return;
    pending.delete(data.id);
    if (data.error !== undefined) {
      p.reject(new Error(data.error));
      return;
    }
    const pixels = new Uint8ClampedArray(
      data.pixels.buffer as ArrayBuffer,
      data.pixels.byteOffset,
      data.pixels.byteLength,
    );
    p.resolve({ image: new ImageData(pixels, data.width, data.height), info: data.info, ms: data.ms });
  };
  return {
    dim(image, page, redFilter) {
      const id = next++;
      const pixels = new Uint8Array(image.data);
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        worker.postMessage(
          { id, width: image.width, height: image.height, pixels, bg: page.bg, text: page.text, redFilter },
          [pixels.buffer],
        );
      });
    },
    close() {
      worker.terminate();
    },
  };
}

/** Decodes a file and scales it so its longer side is at most `maxSide` px. */
export async function decode(blob: Blob, maxSide = 1200): Promise<ImageData> {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2D canvas');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return ctx.getImageData(0, 0, width, height);
}
