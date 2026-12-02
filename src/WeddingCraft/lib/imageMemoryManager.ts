import { useEffect, useState } from 'react';
import { CanvasElement } from '../types';
import { normalizeImageUrl } from './canvasElementUtils';

export type EditorDrawableImage = HTMLImageElement | HTMLCanvasElement;

interface CachedImageEntry {
  key: string;
  rawSrc: string;
  drawable: EditorDrawableImage;
  refCount: number;
  lastUsedAt: number;
  isManagedBlobUrl: boolean;
}

const MAX_CACHE_ENTRIES = 80;
const MAX_EDITOR_RASTER_DIM = 1280;

const imageCache = new Map<string, CachedImageEntry>();
const inflightLoads = new Map<string, Promise<EditorDrawableImage | null>>();
const managedBlobUrls = new Set<string>();

const nonCorsOrigins = new Set<string>();

function isSvgSource(src: string): boolean {
  const lower = src.toLowerCase();
  return (
    lower.startsWith('data:image/svg+xml') ||
    lower.includes('.svg?') ||
    lower.endsWith('.svg')
  );
}

function getCorsPolicyForUrl(src: string): boolean {
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) {
    return false;
  }
  if (!/^https?:\/\//i.test(src)) {
    return false;
  }
  try {
    const parsed = new URL(src);
    if (nonCorsOrigins.has(parsed.origin)) {
      return false;
    }
    if (typeof window !== 'undefined' && window.location) {
      if (parsed.origin === window.location.origin) {
        return true;
      }
      // Static /uploads/ between www. and apex domain typically lacks Access-Control-Allow-Origin
      const currentApex = window.location.hostname.replace(/^www\./i, '').toLowerCase();
      const targetApex = parsed.hostname.replace(/^www\./i, '').toLowerCase();
      if (currentApex && currentApex === targetApex) {
        return false;
      }
    }
    // Only request anonymous CORS upfront for known CORS-enabled cloud storage CDNs
    const host = parsed.hostname.toLowerCase();
    if (
      host.endsWith('googleapis.com') ||
      host.endsWith('googleusercontent.com') ||
      host.endsWith('gstatic.com') ||
      host.endsWith('unsplash.com')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Downscales oversized raster images into a lightweight offscreen canvas proxy
 * so Konva does not keep huge 4K decoded bitmaps in GPU/RAM while editing.
 * The original `el.content.src` / `originalSrc` in document JSON remains untouched
 * for full-resolution publish and export.
 */
function createEditorDisplayProxy(
  img: HTMLImageElement,
  src: string,
  targetMaxDim?: number
): EditorDrawableImage {
  if (isSvgSource(src)) {
    return img;
  }

  const nw = img.naturalWidth || img.width || 0;
  const nh = img.naturalHeight || img.height || 0;
  if (nw <= 0 || nh <= 0) return img;

  const limit = targetMaxDim
    ? Math.min(MAX_EDITOR_RASTER_DIM, Math.max(480, Math.round(targetMaxDim * 2)))
    : MAX_EDITOR_RASTER_DIM;

  const maxSide = Math.max(nw, nh);
  if (maxSide <= limit) {
    return img;
  }

  const ratio = limit / maxSide;
  const dw = Math.max(1, Math.round(nw * ratio));
  const dh = Math.max(1, Math.round(nh * ratio));

  try {
    const canvas = document.createElement('canvas');
    canvas.width = dw;
    canvas.height = dh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return img;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, dw, dh);
    return canvas;
  } catch {
    return img;
  }
}

function evictLeastRecentlyUsed(): void {
  if (imageCache.size <= MAX_CACHE_ENTRIES) return;

  const unreferenced = Array.from(imageCache.values())
    .filter(entry => entry.refCount <= 0)
    .sort((a, b) => a.lastUsedAt - b.lastUsedAt);

  for (const entry of unreferenced) {
    if (imageCache.size <= MAX_CACHE_ENTRIES) break;
    if (entry.drawable instanceof HTMLCanvasElement) {
      entry.drawable.width = 0;
      entry.drawable.height = 0;
    }
    if (entry.isManagedBlobUrl && entry.rawSrc.startsWith('blob:')) {
      URL.revokeObjectURL(entry.rawSrc);
      managedBlobUrls.delete(entry.rawSrc);
    }
    imageCache.delete(entry.key);
  }
}

function getCacheKey(normSrc: string, maxDimBucket: number): string {
  return isSvgSource(normSrc) ? normSrc : `${normSrc}::${maxDimBucket}`;
}

function loadDrawable(normSrc: string, maxDimBucket: number): Promise<EditorDrawableImage | null> {
  const key = getCacheKey(normSrc, maxDimBucket);
  const existing = imageCache.get(key);
  if (existing) {
    existing.lastUsedAt = Date.now();
    return Promise.resolve(existing.drawable);
  }

  const pending = inflightLoads.get(key);
  if (pending) return pending;

  const promise = new Promise<EditorDrawableImage | null>((resolve) => {
    const attemptLoad = (useCors: boolean) => {
      const img = new window.Image();
      if (useCors) {
        img.crossOrigin = 'anonymous';
      }
      img.decoding = 'async';

      img.onload = () => {
        inflightLoads.delete(key);
        const drawable = createEditorDisplayProxy(img, normSrc, maxDimBucket);
        imageCache.set(key, {
          key,
          rawSrc: normSrc,
          drawable,
          refCount: 0,
          lastUsedAt: Date.now(),
          isManagedBlobUrl: managedBlobUrls.has(normSrc)
        });
        evictLeastRecentlyUsed();
        resolve(drawable);
      };

      img.onerror = () => {
        if (useCors) {
          try {
            const parsed = new URL(normSrc);
            nonCorsOrigins.add(parsed.origin);
          } catch {}
          attemptLoad(false);
          return;
        }
        inflightLoads.delete(key);
        resolve(null);
      };

      img.src = normSrc;
    };

    attemptLoad(getCorsPolicyForUrl(normSrc));
  });

  inflightLoads.set(key, promise);
  return promise;
}

export function registerManagedBlobUrl(url: string): void {
  if (url && url.startsWith('blob:')) {
    managedBlobUrls.add(url);
  }
}

/**
 * Safely prunes unreferenced image proxies and revokes managed blob URLs only
 * when they are NOT referenced by the active document or undo/redo history.
 */
export function pruneUnusedEditorImages(referencedUrls?: Set<string>): void {
  let normalizedRefs: Set<string> | undefined;
  if (referencedUrls) {
    normalizedRefs = new Set<string>();
    referencedUrls.forEach((u) => {
      if (u) {
        normalizedRefs!.add(u);
        normalizedRefs!.add(normalizeImageUrl(u));
      }
    });
  }

  for (const [key, entry] of imageCache.entries()) {
    if (entry.refCount <= 0 && (!normalizedRefs || !normalizedRefs.has(entry.rawSrc))) {
      if (entry.drawable instanceof HTMLCanvasElement) {
        entry.drawable.width = 0;
        entry.drawable.height = 0;
      }
      if (entry.isManagedBlobUrl && entry.rawSrc.startsWith('blob:')) {
        URL.revokeObjectURL(entry.rawSrc);
        managedBlobUrls.delete(entry.rawSrc);
      }
      imageCache.delete(key);
    }
  }
}

export function clearEditorImageCache(): void {
  for (const entry of imageCache.values()) {
    if (entry.drawable instanceof HTMLCanvasElement) {
      entry.drawable.width = 0;
      entry.drawable.height = 0;
    }
    if (entry.isManagedBlobUrl && entry.rawSrc.startsWith('blob:')) {
      URL.revokeObjectURL(entry.rawSrc);
    }
  }
  imageCache.clear();
  inflightLoads.clear();
  managedBlobUrls.clear();
}

/**
 * React hook for Konva image rendering with shared loading, reference counting,
 * and automatic downscaled display proxies for oversized photos.
 */
export function useEditorImage(
  rawSrc: string | undefined,
  displayWidth?: number,
  displayHeight?: number
): EditorDrawableImage | undefined {
  const normSrc = normalizeImageUrl(rawSrc || '');
  const requestedMax = Math.max(displayWidth || 0, displayHeight || 0);
  // Bucket display sizes (640 / 1280) so zooming/resizing does not thrash cache keys
  const maxDimBucket = requestedMax > 0 && requestedMax <= 320 ? 640 : MAX_EDITOR_RASTER_DIM;
  const cacheKey = normSrc ? getCacheKey(normSrc, maxDimBucket) : '';

  const [drawable, setDrawable] = useState<EditorDrawableImage | undefined>(() => {
    if (!cacheKey) return undefined;
    const hit = imageCache.get(cacheKey);
    if (hit) {
      hit.lastUsedAt = Date.now();
      return hit.drawable;
    }
    return undefined;
  });

  useEffect(() => {
    if (!normSrc || !cacheKey) {
      setDrawable(undefined);
      return;
    }

    let cancelled = false;
    let acquiredKey: string | null = null;

    const existing = imageCache.get(cacheKey);
    if (existing) {
      existing.refCount += 1;
      existing.lastUsedAt = Date.now();
      acquiredKey = cacheKey;
      setDrawable(existing.drawable);
    } else {
      setDrawable(undefined);
      loadDrawable(normSrc, maxDimBucket).then((loaded) => {
        if (cancelled || !loaded) return;
        const entry = imageCache.get(cacheKey);
        if (entry) {
          entry.refCount += 1;
          entry.lastUsedAt = Date.now();
          acquiredKey = cacheKey;
        }
        setDrawable(loaded);
      });
    }

    return () => {
      cancelled = true;
      if (acquiredKey) {
        const entry = imageCache.get(acquiredKey);
        if (entry) {
          entry.refCount = Math.max(0, entry.refCount - 1);
          entry.lastUsedAt = Date.now();
        }
      }
    };
  }, [normSrc, cacheKey, maxDimBucket]);

  return drawable;
}

/**
 * Clones a CanvasElement using structural object shallow copies while sharing
 * immutable heavy strings (Base64 image data, SVG XML, URLs) by reference.
 */
export function cloneElementStructurally(el: CanvasElement): CanvasElement {
  return {
    ...el,
    transform: el.transform ? { ...el.transform } : ({} as any),
    style: el.style
      ? {
          ...el.style,
          ...(el.style.filters ? { filters: { ...el.style.filters } } : {}),
          ...(el.style.shadow ? { shadow: { ...el.style.shadow } } : {}),
          ...(el.style.gradientColors ? { gradientColors: [...el.style.gradientColors] } : {}),
          ...(el.style.gradientStops ? { gradientStops: [...el.style.gradientStops] } : {})
        }
      : ({} as any),
    content: el.content
      ? {
          ...el.content,
          ...(el.content.colors ? { colors: [...el.content.colors] } : {}),
          ...(el.content.labels ? { labels: { ...el.content.labels } } : {})
        }
      : ({} as any),
    ...(el.dataBinding ? { dataBinding: { ...el.dataBinding } } : {}),
    ...(el.animation
      ? {
          animation: {
            ...el.animation,
            ...(el.animation.entrance ? { entrance: { ...el.animation.entrance } } : {}),
            ...(el.animation.permanent ? { permanent: { ...el.animation.permanent } } : {}),
            ...(el.animation.exit ? { exit: { ...el.animation.exit } } : {})
          }
        }
      : {})
  };
}
