export interface TransparencyOptions {
  tolerance?: number;
  haloReduction?: number;
  smoothEdges?: boolean;
  edgeDefringe?: boolean;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

/**
 * Automatically detects whether an opaque clipboard bitmap (typically produced by
 * Adobe Photoshop Ctrl+C via Windows CF_DIB) sits on a pixel-uniform solid white
 * (#FFFFFF) or black (#000000) matte, and recovers a clean, non-jagged PNG alpha
 * channel using exact matte flood-fill and 1px local-contrast anti-aliasing.
 * Normal opaque photographs are returned as null without modification.
 */
export function recoverFlatMatteTransparency(
  source: HTMLImageElement | HTMLCanvasElement
): { dataUrl: string; width: number; height: number } | null {
  if (typeof document === 'undefined' || !source) return null;

  const w = source instanceof HTMLImageElement ? (source.naturalWidth || source.width || 0) : source.width;
  const h = source instanceof HTMLImageElement ? (source.naturalHeight || source.height || 0) : source.height;
  if (w < 8 || h < 8 || w > 6000 || h > 6000) return null;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;

  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(source, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const getPixel = (x: number, y: number) => {
      const o = (y * w + x) * 4;
      return [data[o], data[o + 1], data[o + 2], data[o + 3]];
    };

    const isNearWhite = (r: number, g: number, b: number, a: number) =>
      a > 245 && r >= 253 && g >= 253 && b >= 253;
    const isExactWhite = (r: number, g: number, b: number, a: number) =>
      a > 245 && r >= 254 && g >= 254 && b >= 254;
    const isNearBlack = (r: number, g: number, b: number, a: number) =>
      a > 245 && r <= 2 && g <= 2 && b <= 2;
    const isExactBlack = (r: number, g: number, b: number, a: number) =>
      a > 245 && r <= 1 && g <= 1 && b <= 1;

    const corners = [
      getPixel(0, 0),
      getPixel(w - 1, 0),
      getPixel(0, h - 1),
      getPixel(w - 1, h - 1)
    ];

    let whiteCorners = 0;
    let blackCorners = 0;
    for (const [r, g, b, a] of corners) {
      if (isNearWhite(r, g, b, a)) whiteCorners++;
      if (isNearBlack(r, g, b, a)) blackCorners++;
    }

    if (whiteCorners < 2 && blackCorners < 2) {
      return null;
    }

    let totalBorder = 0;
    let whiteBorder = 0;
    let exactWhiteBorder = 0;
    let blackBorder = 0;
    let exactBlackBorder = 0;

    const scanBorderPixel = (x: number, y: number) => {
      totalBorder++;
      const [r, g, b, a] = getPixel(x, y);
      if (isNearWhite(r, g, b, a)) {
        whiteBorder++;
        if (isExactWhite(r, g, b, a)) exactWhiteBorder++;
      }
      if (isNearBlack(r, g, b, a)) {
        blackBorder++;
        if (isExactBlack(r, g, b, a)) exactBlackBorder++;
      }
    };

    for (let x = 0; x < w; x++) {
      scanBorderPixel(x, 0);
      if (h > 1) scanBorderPixel(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      scanBorderPixel(0, y);
      if (w > 1) scanBorderPixel(w - 1, y);
    }

    let matte: [number, number, number] | null = null;
    if (
      whiteCorners >= 2 &&
      whiteBorder / Math.max(1, totalBorder) >= 0.35 &&
      exactWhiteBorder / Math.max(1, whiteBorder) >= 0.85
    ) {
      matte = [255, 255, 255];
    } else if (
      blackCorners >= 2 &&
      blackBorder / Math.max(1, totalBorder) >= 0.35 &&
      exactBlackBorder / Math.max(1, blackBorder) >= 0.85
    ) {
      matte = [0, 0, 0];
    }

    if (!matte) {
      return null;
    }

    const [mr, mg, mb] = matte;
    const n = w * h;
    const bgMask = new Uint8Array(n); // 0 = foreground, 1 = transparent background
    const queue = new Int32Array(n);
    let head = 0;
    let tail = 0;

    // Strict tolerance (<= 1) so pure matte background is removed without biting white/cream highlights
    const fillTol = 1;
    const isExactMatte = (pixelIdx: number, tol: number): boolean => {
      const o = pixelIdx * 4;
      if (data[o + 3] === 0) return true;
      return (
        Math.abs(data[o] - mr) <= tol &&
        Math.abs(data[o + 1] - mg) <= tol &&
        Math.abs(data[o + 2] - mb) <= tol
      );
    };

    const enqueue = (idx: number) => {
      if (bgMask[idx] === 0 && isExactMatte(idx, fillTol)) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      enqueue(x);
      if (h > 1) enqueue((h - 1) * w + x);
    }
    for (let y = 1; y < h - 1; y++) {
      enqueue(y * w);
      if (w > 1) enqueue(y * w + (w - 1));
    }

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % w;
      const y = (idx - x) / w;

      if (x > 0 && bgMask[idx - 1] === 0 && isExactMatte(idx - 1, fillTol)) {
        bgMask[idx - 1] = 1;
        queue[tail++] = idx - 1;
      }
      if (x + 1 < w && bgMask[idx + 1] === 0 && isExactMatte(idx + 1, fillTol)) {
        bgMask[idx + 1] = 1;
        queue[tail++] = idx + 1;
      }
      if (y > 0 && bgMask[idx - w] === 0 && isExactMatte(idx - w, fillTol)) {
        bgMask[idx - w] = 1;
        queue[tail++] = idx - w;
      }
      if (y + 1 < h && bgMask[idx + w] === 0 && isExactMatte(idx + w, fillTol)) {
        bgMask[idx + w] = 1;
        queue[tail++] = idx + w;
      }
    }

    let removedCount = tail;
    if (removedCount < n * 0.02 || removedCount > n * 0.992) {
      return null;
    }

    // Clear enclosed pixel-exact matte holes (e.g., loops in wreaths/letters)
    const visited = new Uint8Array(n);
    const islandQueue = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      if (bgMask[i] !== 0 || visited[i] !== 0 || !isExactMatte(i, 0)) continue;
      let iHead = 0;
      let iTail = 0;
      visited[i] = 1;
      islandQueue[iTail++] = i;

      while (iHead < iTail) {
        const cur = islandQueue[iHead++];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        const tryPush = (nb: number) => {
          if (bgMask[nb] === 0 && visited[nb] === 0 && isExactMatte(nb, 1)) {
            visited[nb] = 1;
            islandQueue[iTail++] = nb;
          }
        };
        if (cx > 0) tryPush(cur - 1);
        if (cx + 1 < w) tryPush(cur + 1);
        if (cy > 0) tryPush(cur - w);
        if (cy + 1 < h) tryPush(cur + w);
      }

      if (iTail >= 9 && iTail <= n * 0.2) {
        for (let k = 0; k < iTail; k++) {
          bgMask[islandQueue[k]] = 1;
        }
        removedCount += iTail;
      }
    }

    // Zero out alpha on detected exterior/interior matte pixels
    for (let i = 0; i < n; i++) {
      if (bgMask[i] === 1) {
        data[i * 4 + 3] = 0;
      }
    }

    // Identify 1px boundary ring immediately adjacent to removed matte
    const isRing1 = new Uint8Array(n);
    const ring1Indices: number[] = [];

    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const idx = row + x;
        if (bgMask[idx] !== 0) continue;

        let touchesBg = false;
        for (let dy = -1; dy <= 1 && !touchesBg; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= h) continue;
          const nRow = ny * w;
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= w) continue;
            if (bgMask[nRow + nx] === 1) {
              touchesBg = true;
              break;
            }
          }
        }
        if (touchesBg) {
          isRing1[idx] = 1;
          ring1Indices.push(idx);
        }
      }
    }

    // Apply gentle 1px subpixel anti-aliasing calibrated to local foreground contrast
    for (const idx of ring1Indices) {
      const x = idx % w;
      const y = (idx - x) / w;
      const o = idx * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const pDiff = Math.max(Math.abs(r - mr), Math.abs(g - mg), Math.abs(b - mb));

      let maxLocalInteriorDiff = pDiff;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        const nRow = ny * w;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const nb = nRow + nx;
          if (bgMask[nb] !== 0 || isRing1[nb] !== 0) continue;
          const no = nb * 4;
          const nd = Math.max(
            Math.abs(data[no] - mr),
            Math.abs(data[no + 1] - mg),
            Math.abs(data[no + 2] - mb)
          );
          if (nd > maxLocalInteriorDiff) {
            maxLocalInteriorDiff = nd;
          }
        }
      }

      // On light/white subjects (low local contrast vs white matte), keep aaBand small (12..24)
      // so bright edges are never bitten; on dark subjects, feather 1px AA pixels cleanly.
      const aaBand =
        maxLocalInteriorDiff <= 50
          ? Math.min(24, Math.max(12, Math.round(maxLocalInteriorDiff * 0.55)))
          : Math.min(130, Math.round(maxLocalInteriorDiff * 0.6));

      if (pDiff < aaBand) {
        const alphaRatio = Math.max(0.04, Math.min(1, pDiff / Math.max(1, aaBand)));
        data[o + 3] = Math.round(alphaRatio * 255);
        if (alphaRatio < 0.92) {
          const denom = Math.max(0.28, alphaRatio);
          data[o] = clampByte(Math.round(mr + (r - mr) / denom));
          data[o + 1] = clampByte(Math.round(mg + (g - mg) / denom));
          data[o + 2] = clampByte(Math.round(mb + (b - mb) / denom));
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return {
      dataUrl: canvas.toDataURL('image/png'),
      width: w,
      height: h
    };
  } catch {
    return null;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function processImageTransparency(
  dataUrl: string,
  _options?: TransparencyOptions
): Promise<string> {
  return dataUrl;
}

/**
 * Checks whether an image URL or decoded HTMLImageElement actually contains
 * alpha-channel transparency (any pixel with alpha < 252).
 */
export function detectHasTransparency(src: string | HTMLImageElement | HTMLCanvasElement): boolean {
  if (typeof src === 'string') {
    const lower = src.toLowerCase();
    return (
      lower.includes('.png') ||
      lower.includes('.webp') ||
      lower.includes('.svg') ||
      lower.startsWith('data:image/png') ||
      lower.startsWith('data:image/webp') ||
      lower.startsWith('data:image/svg+xml')
    );
  }

  if (typeof document === 'undefined' || !src) {
    return false;
  }

  const rawW = src instanceof HTMLImageElement ? (src.naturalWidth || src.width || 0) : src.width;
  const rawH = src instanceof HTMLImageElement ? (src.naturalHeight || src.height || 0) : src.height;
  if (rawW <= 0 || rawH <= 0) {
    return false;
  }

  const maxSampleDim = 256;
  const scale = Math.min(1, maxSampleDim / Math.max(rawW, rawH));
  const w = Math.max(1, Math.round(rawW * scale));
  const h = Math.max(1, Math.round(rawH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;

  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(src, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 252) {
        return true;
      }
    }
    return false;
  } catch {
    // Tainted cross-origin image: fall back safely without throwing
    return false;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
