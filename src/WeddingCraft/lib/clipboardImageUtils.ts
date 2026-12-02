import { detectHasTransparency, recoverFlatMatteTransparency } from './imageTransparency';

export interface DecodedClipboardImage {
  src: string;
  rawSrc?: string;
  img: HTMLImageElement;
  hasAlpha: boolean;
  isSvg?: boolean;
  rawSvgText?: string;
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string) || '');
    reader.onerror = () => reject(reader.error || new Error('Failed to read clipboard image'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string, useCors = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode clipboard image'));
    img.src = src;
  });
}

/**
 * Reconstructs a lossless PNG DataURL from a decoded HTMLImageElement or HTMLCanvasElement
 * while strictly clearing the destination buffer so alpha channels are preserved.
 */
function encodeSourceToLosslessPng(source: HTMLImageElement | HTMLCanvasElement): string | null {
  if (typeof document === 'undefined') return null;
  const w = source instanceof HTMLImageElement ? (source.naturalWidth || source.width) : source.width;
  const h = source instanceof HTMLImageElement ? (source.naturalHeight || source.height) : source.height;
  if (w <= 0 || h <= 0) return null;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(source, 0, 0, w, h);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/**
 * Recovers the alpha channel from a 32-bit Windows DIB/BMP clipboard buffer
 * when Chromium's built-in <img> decoder treats BI_RGB 32bpp as opaque BGRX.
 */
export function tryExtractAlphaFromBmpBuffer(buffer: ArrayBuffer): string | null {
  if (typeof document === 'undefined' || buffer.byteLength < 54) return null;
  const view = new DataView(buffer);

  // 'BM' file header
  if (view.getUint8(0) !== 0x42 || view.getUint8(1) !== 0x4d) {
    return null;
  }

  const pixelOffset = view.getUint32(10, true);
  const headerSize = view.getUint32(14, true);
  if (headerSize < 40) return null;

  const width = view.getInt32(18, true);
  const rawHeight = view.getInt32(22, true);
  const absHeight = Math.abs(rawHeight);
  const topDown = rawHeight < 0;
  const bpp = view.getUint16(28, true);
  const compression = view.getUint32(30, true);

  // Support 32-bit BI_RGB (0) or BI_BITFIELDS (3)
  if (bpp !== 32 || (compression !== 0 && compression !== 3) || width <= 0 || absHeight <= 0) {
    return null;
  }
  if (width > 6000 || absHeight > 6000) {
    return null;
  }

  const rowStride = width * 4;
  if (pixelOffset + rowStride * absHeight > buffer.byteLength) {
    return null;
  }

  // Default 32-bit Windows DIB byte order is B, G, R, A
  let bIdx = 0;
  let gIdx = 1;
  let rIdx = 2;
  let aIdx = 3;

  const maskToByteIndex = (mask: number): number | null => {
    const unsigned = mask >>> 0;
    if (unsigned === 0x000000ff) return 0;
    if (unsigned === 0x0000ff00) return 1;
    if (unsigned === 0x00ff0000) return 2;
    if (unsigned === 0xff000000) return 3;
    return null;
  };

  if (compression === 3 && headerSize >= 56 && buffer.byteLength >= 70) {
    const mr = maskToByteIndex(view.getUint32(54, true));
    const mg = maskToByteIndex(view.getUint32(58, true));
    const mb = maskToByteIndex(view.getUint32(62, true));
    const ma = maskToByteIndex(view.getUint32(66, true));
    if (mr !== null && mg !== null && mb !== null) {
      rIdx = mr;
      gIdx = mg;
      bIdx = mb;
      if (ma !== null) {
        aIdx = ma;
      } else {
        const used = new Set([rIdx, gIdx, bIdx]);
        const remaining = [0, 1, 2, 3].find((idx) => !used.has(idx));
        if (remaining !== undefined) aIdx = remaining;
      }
    }
  }

  const srcBytes = new Uint8Array(buffer, pixelOffset, rowStride * absHeight);

  // Detect whether alpha byte holds genuine non-trivial alpha (both transparent and opaque pixels)
  let hasTransparent = false;
  let hasOpaque = false;
  for (let i = aIdx; i < srcBytes.length; i += 4) {
    const a = srcBytes[i];
    if (a < 252) hasTransparent = true;
    if (a > 0) hasOpaque = true;
    if (hasTransparent && hasOpaque) break;
  }

  if (!hasTransparent || !hasOpaque) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = absHeight;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const imgData = ctx.createImageData(width, absHeight);
    const dst = imgData.data;

    for (let y = 0; y < absHeight; y++) {
      const srcY = topDown ? y : absHeight - 1 - y;
      const srcRow = srcY * rowStride;
      const dstRow = y * rowStride;
      for (let x = 0; x < width; x++) {
        const si = srcRow + x * 4;
        const di = dstRow + x * 4;
        dst[di] = srcBytes[si + rIdx];     // R
        dst[di + 1] = srcBytes[si + gIdx]; // G
        dst[di + 2] = srcBytes[si + bIdx]; // B
        dst[di + 3] = srcBytes[si + aIdx]; // A
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

async function decodeRasterBlob(blob: Blob): Promise<DecodedClipboardImage | null> {
  const mime = (blob.type || '').toLowerCase();
  const fileName = blob instanceof File ? blob.name.toLowerCase() : '';
  const isNativeTransparentFormat =
    mime === 'image/png' ||
    mime === 'image/x-png' ||
    mime === 'image/webp' ||
    fileName.endsWith('.png') ||
    fileName.endsWith('.webp');

  const rawDataUrl = await readFileAsDataUrl(blob);
  if (!rawDataUrl) return null;

  let img: HTMLImageElement;
  try {
    img = await loadImageElement(rawDataUrl, false);
  } catch {
    return null;
  }

  let hasAlpha = detectHasTransparency(img);
  let finalSrc = rawDataUrl;

  // Recover alpha from 32-bit DIB/BMP if Chrome decoded it as opaque BGRX
  const looksLikeBmp =
    mime === 'image/bmp' ||
    mime === 'image/x-ms-bmp' ||
    fileName.endsWith('.bmp') ||
    rawDataUrl.startsWith('data:image/bmp');

  if (!hasAlpha && looksLikeBmp) {
    try {
      const buf = await blob.arrayBuffer();
      const recoveredPng = tryExtractAlphaFromBmpBuffer(buf);
      if (recoveredPng) {
        const recoveredImg = await loadImageElement(recoveredPng, false);
        img = recoveredImg;
        finalSrc = recoveredPng;
        hasAlpha = true;
      }
    } catch {}
  }

  // Ensure any non-PNG/WebP image carrying alpha (or generic octet-stream) is stored as lossless PNG
  if (hasAlpha && !isNativeTransparentFormat) {
    const losslessPng = encodeSourceToLosslessPng(img);
    if (losslessPng) {
      try {
        img = await loadImageElement(losslessPng, false);
        finalSrc = losslessPng;
      } catch {}
    }
  } else if (finalSrc.startsWith('data:application/octet-stream') || finalSrc.startsWith('data:;')) {
    const losslessPng = encodeSourceToLosslessPng(img);
    if (losslessPng) {
      try {
        img = await loadImageElement(losslessPng, false);
        finalSrc = losslessPng;
      } catch {}
    }
  }

  return {
    src: finalSrc,
    rawSrc: rawDataUrl,
    img,
    hasAlpha
  };
}

function scoreMimePriority(mime: string, name = ''): number {
  const m = mime.toLowerCase();
  const n = name.toLowerCase();
  if (m === 'image/png' || m === 'image/x-png' || n.endsWith('.png')) return 0;
  if (m === 'image/webp' || n.endsWith('.webp')) return 1;
  if (m === 'image/svg+xml' || n.endsWith('.svg')) return 2;
  if (m === 'image/bmp' || m === 'image/x-ms-bmp' || n.endsWith('.bmp')) return 3;
  if (m === 'image/gif' || n.endsWith('.gif')) return 4;
  if (m.startsWith('image/')) return 5;
  return 6;
}

/**
 * Collects all raster image candidates from ClipboardData (items + files),
 * checks Async Clipboard (`navigator.clipboard.read`) when granted, preserves native
 * alpha channels untouched, and recovers transparency when Adobe Photoshop Ctrl+C on
 * Windows flattened transparent pixels onto a pixel-uniform solid #FFFFFF/#000000 matte.
 */
export async function resolveClipboardRasterImage(
  candidateFiles: File[]
): Promise<DecodedClipboardImage | null> {
  const sorted = candidateFiles
    .slice()
    .sort((a, b) => scoreMimePriority(a.type, a.name) - scoreMimePriority(b.type, b.name));

  let bestOpaque: DecodedClipboardImage | null = null;

  for (const file of sorted) {
    const decoded = await decodeRasterBlob(file);
    if (!decoded) continue;
    // Return immediately as soon as we find real pixel alpha transparency
    if (decoded.hasAlpha || detectHasTransparency(decoded.img)) {
      return { ...decoded, hasAlpha: true };
    }
    if (!bestOpaque) {
      bestOpaque = decoded;
    }
  }

  // On Windows/Photoshop, legacy DataTransfer can sometimes flatten CF_DIB while
  // Async Clipboard API (when granted) exposes image/png with intact alpha.
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.read === 'function'
    ) {
      let canReadSilently = false;
      if (navigator.permissions && typeof navigator.permissions.query === 'function') {
        try {
          const perm = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
          canReadSilently = perm.state === 'granted';
        } catch {}
      }

      if (canReadSilently) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const types = item.types
            .filter((t) => t.startsWith('image/') && t !== 'image/svg+xml')
            .sort((a, b) => scoreMimePriority(a) - scoreMimePriority(b));

          for (const type of types) {
            const blob = await item.getType(type);
            const decoded = await decodeRasterBlob(blob);
            if (!decoded) continue;
            if (decoded.hasAlpha || detectHasTransparency(decoded.img)) {
              return { ...decoded, hasAlpha: true };
            }
            if (!bestOpaque) {
              bestOpaque = decoded;
            }
          }
        }
      }
    }
  } catch {}

  // If Photoshop/Windows CF_DIB flattened transparent regions onto a pure uniform
  // #FFFFFF or #000000 matte, recover clean alpha and un-mix boundary halos.
  if (bestOpaque && !bestOpaque.hasAlpha) {
    const recovered = recoverFlatMatteTransparency(bestOpaque.img);
    if (recovered && recovered.dataUrl) {
      try {
        const recoveredImg = await loadImageElement(recovered.dataUrl, false);
        return {
          src: recovered.dataUrl,
          rawSrc: bestOpaque.rawSrc || bestOpaque.src,
          img: recoveredImg,
          hasAlpha: true
        };
      } catch {}
    }
  }

  return bestOpaque;
}
