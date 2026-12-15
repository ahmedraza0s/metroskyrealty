/**
 * Loads an image sequence for canvas scrubbing.
 *
 * Compressed files are fetched coarse-to-fine, so the whole range is roughly
 * scrubbable early. Only a window of frames around the current one is kept
 * decoded, because decoded bitmaps cost width x height x 4 bytes each.
 */
const CONCURRENCY = 6;
const WINDOW = 8;

interface FrameSequenceOptions {
  urls: readonly string[];
  canvas: HTMLCanvasElement;
  onProgress: (loaded: number, total: number) => void;
}

export interface FrameSequence {
  seek: (index: number) => void;
  destroy: () => void;
}

function loadOrder(count: number): number[] {
  const order = new Set([0, count - 1]);
  for (let step = 16; step >= 1; step /= 2) {
    for (let i = 0; i < count; i += step) order.add(i);
  }
  return [...order];
}

export function createFrameSequence({ urls, canvas, onProgress }: FrameSequenceOptions): FrameSequence {
  const context = canvas.getContext("2d");
  const abort = new AbortController();
  const blobs = new Map<number, Blob>();
  const bitmaps = new Map<number, ImageBitmap>();
  const decoding = new Set<number>();
  let target = 0;
  let drawn = -1;
  let settled = 0;

  const draw = () => {
    // The exact frame if decoded, otherwise the closest one that is.
    let best = -1;
    for (const index of bitmaps.keys()) {
      if (best < 0 || Math.abs(index - target) < Math.abs(best - target)) best = index;
    }
    const bitmap = bitmaps.get(best);
    if (!context || !bitmap || best === drawn) return;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    drawn = best;
    canvas.dataset.frame = String(best);
  };

  const evict = () => {
    for (const [index, bitmap] of bitmaps) {
      if (Math.abs(index - target) > WINDOW && index !== drawn) {
        bitmap.close();
        bitmaps.delete(index);
      }
    }
  };

  const decode = async (index: number) => {
    const blob = blobs.get(index);
    if (!blob || bitmaps.has(index) || decoding.has(index)) return;
    decoding.add(index);
    try {
      const bitmap = await createImageBitmap(blob);
      if (abort.signal.aborted) return bitmap.close();
      bitmaps.set(index, bitmap);
      draw();
      evict();
    } catch {
      // A damaged frame is skipped; a neighbour is drawn instead.
    } finally {
      decoding.delete(index);
    }
  };

  const decodeAround = () => {
    // Nearest first. Fall back to any fetched frame while the window is empty.
    for (let offset = 0; offset <= WINDOW; offset++) {
      void decode(target + offset);
      if (offset) void decode(target - offset);
    }
    if (!bitmaps.size && !decoding.size && blobs.size) {
      const nearest = [...blobs.keys()].reduce((a, b) => (Math.abs(a - target) <= Math.abs(b - target) ? a : b));
      void decode(nearest);
    }
  };

  const queue = loadOrder(urls.length);
  const worker = async () => {
    for (let index = queue.shift(); index !== undefined; index = queue.shift()) {
      try {
        const response = await fetch(urls[index], { signal: abort.signal });
        if (response.ok) blobs.set(index, await response.blob());
      } catch {
        if (abort.signal.aborted) return;
      }
      onProgress(++settled, urls.length);
      if (Math.abs(index - target) <= WINDOW) void decode(index);
    }
  };
  for (let i = 0; i < CONCURRENCY; i++) void worker();

  return {
    seek(index) {
      target = Math.max(0, Math.min(urls.length - 1, index));
      draw();
      evict();
      decodeAround();
    },
    destroy() {
      abort.abort();
      queue.length = 0;
      for (const bitmap of bitmaps.values()) bitmap.close();
      bitmaps.clear();
      blobs.clear();
    },
  };
}
