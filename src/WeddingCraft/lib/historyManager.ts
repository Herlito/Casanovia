import { produce } from 'immer';
import { CanvasElement, WeddingDesignDocument } from '../types';

export interface ModifiedElementDiff {
  id: string;
  before: CanvasElement;
  after: CanvasElement;
}

export interface HistoryPatch {
  id: number;
  coalesceKey?: string;
  timestamp: number;
  canvasBefore?: WeddingDesignDocument['canvas'];
  canvasAfter?: WeddingDesignDocument['canvas'];
  themeBefore?: WeddingDesignDocument['theme'];
  themeAfter?: WeddingDesignDocument['theme'];
  addedElements?: CanvasElement[];
  removedElements?: CanvasElement[];
  modifiedElements?: ModifiedElementDiff[];
  orderBefore?: string[];
  orderAfter?: string[];
}

export interface IncrementalHistoryState {
  past: HistoryPatch[];
  future: HistoryPatch[];
}

const MAX_HISTORY_LEVELS = 25;
let patchCounter = 1;

/**
 * Fast O(1) string fingerprint for large Base64 / SVG strings without copying megabytes.
 */
function fastStringSignature(str: string): string {
  const len = str.length;
  if (len <= 160) return str;
  let hash = 2166136261;
  const step = Math.max(1, Math.floor(len / 32));
  for (let i = 0; i < len; i += step) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `str:${len}:${str.slice(0, 24)}:${str.slice(-16)}:${(hash >>> 0).toString(36)}`;
}

function serializeWithFastStrings(value: any): any {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return fastStringSignature(value);
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.map(serializeWithFastStrings);
  }
  const out: Record<string, any> = {};
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = value[k];
    if (v !== undefined) {
      out[k] = serializeWithFastStrings(v);
    }
  }
  return out;
}

const elementSignatureCache = new WeakMap<CanvasElement, string>();
const docHashCache = new WeakMap<WeddingDesignDocument, string>();

export function computeElementSignature(el: CanvasElement): string {
  const cached = elementSignatureCache.get(el);
  if (cached) return cached;
  const sig = JSON.stringify(serializeWithFastStrings(el));
  elementSignatureCache.set(el, sig);
  return sig;
}

/**
 * Computes a structural fingerprint of the document using WeakMap caching
 * and O(1) string sampling so huge Base64 images never block typing/dragging.
 */
export function computeDocHashFast(doc: WeddingDesignDocument): string {
  if (!doc || typeof doc !== 'object') return '';
  const cached = docHashCache.get(doc);
  if (cached) return cached;

  const elements = doc?.pages?.[0]?.elements || [];
  const elSigs: string[] = new Array(elements.length);
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    elSigs[i] = el && typeof el === 'object' ? computeElementSignature(el) : '';
  }

  const canvasSig = JSON.stringify(serializeWithFastStrings(doc?.canvas || {}));
  const fullSig = `${canvasSig}|${elSigs.join(';')}`;
  docHashCache.set(doc, fullSig);
  return fullSig;
}

/**
 * Computes an incremental diff patch between `prevDoc` and `nextDoc` using
 * Immer structural sharing (reference equality). Untouched elements & binary/Base64
 * assets are shared by reference and never duplicated.
 */
export function createHistoryPatch(
  prevDoc: WeddingDesignDocument,
  nextDoc: WeddingDesignDocument,
  coalesceKey?: string
): HistoryPatch | null {
  const patch: HistoryPatch = {
    id: patchCounter++,
    coalesceKey,
    timestamp: Date.now()
  };

  let hasChanges = false;

  if (prevDoc.canvas !== nextDoc.canvas) {
    patch.canvasBefore = prevDoc.canvas;
    patch.canvasAfter = nextDoc.canvas;
    hasChanges = true;
  }

  if (prevDoc.theme !== nextDoc.theme) {
    patch.themeBefore = prevDoc.theme;
    patch.themeAfter = nextDoc.theme;
    hasChanges = true;
  }

  const prevEls = prevDoc.pages?.[0]?.elements || [];
  const nextEls = nextDoc.pages?.[0]?.elements || [];

  if (prevEls !== nextEls) {
    const prevMap = new Map<string, CanvasElement>();
    const nextMap = new Map<string, CanvasElement>();
    const orderBefore: string[] = new Array(prevEls.length);
    const orderAfter: string[] = new Array(nextEls.length);

    for (let i = 0; i < prevEls.length; i++) {
      prevMap.set(prevEls[i].id, prevEls[i]);
      orderBefore[i] = prevEls[i].id;
    }
    for (let i = 0; i < nextEls.length; i++) {
      nextMap.set(nextEls[i].id, nextEls[i]);
      orderAfter[i] = nextEls[i].id;
    }

    const addedElements: CanvasElement[] = [];
    const removedElements: CanvasElement[] = [];
    const modifiedElements: ModifiedElementDiff[] = [];

    for (let i = 0; i < nextEls.length; i++) {
      const nextEl = nextEls[i];
      const prevEl = prevMap.get(nextEl.id);
      if (!prevEl) {
        addedElements.push(nextEl);
      } else if (prevEl !== nextEl) {
        modifiedElements.push({ id: nextEl.id, before: prevEl, after: nextEl });
      }
    }

    for (let i = 0; i < prevEls.length; i++) {
      const prevEl = prevEls[i];
      if (!nextMap.has(prevEl.id)) {
        removedElements.push(prevEl);
      }
    }

    const orderChanged =
      orderBefore.length !== orderAfter.length ||
      orderBefore.some((id, idx) => id !== orderAfter[idx]);

    if (addedElements.length > 0) {
      patch.addedElements = addedElements;
      hasChanges = true;
    }
    if (removedElements.length > 0) {
      patch.removedElements = removedElements;
      hasChanges = true;
    }
    if (modifiedElements.length > 0) {
      patch.modifiedElements = modifiedElements;
      hasChanges = true;
    }
    if (orderChanged) {
      patch.orderBefore = orderBefore;
      patch.orderAfter = orderAfter;
      hasChanges = true;
    }
  }

  return hasChanges ? patch : null;
}

/**
 * Merges a continuous incremental patch (e.g., slider drag, arrow-key nudge, color picker)
 * into the latest history entry so continuous edits collapse into a single Undo step.
 */
export function mergeHistoryPatches(base: HistoryPatch, incoming: HistoryPatch): HistoryPatch {
  const merged: HistoryPatch = {
    ...base,
    timestamp: incoming.timestamp
  };

  if (incoming.canvasAfter !== undefined) {
    if (merged.canvasBefore === undefined) {
      merged.canvasBefore = incoming.canvasBefore;
    }
    merged.canvasAfter = incoming.canvasAfter;
  }

  if (incoming.themeAfter !== undefined) {
    if (merged.themeBefore === undefined) {
      merged.themeBefore = incoming.themeBefore;
    }
    merged.themeAfter = incoming.themeAfter;
  }

  if (incoming.modifiedElements && incoming.modifiedElements.length > 0) {
    const modMap = new Map<string, ModifiedElementDiff>();
    (merged.modifiedElements || []).forEach(m => modMap.set(m.id, m));
    incoming.modifiedElements.forEach(m => {
      const existing = modMap.get(m.id);
      if (existing) {
        modMap.set(m.id, { id: m.id, before: existing.before, after: m.after });
      } else {
        modMap.set(m.id, m);
      }
    });
    merged.modifiedElements = Array.from(modMap.values());
  }

  if (incoming.addedElements && incoming.addedElements.length > 0) {
    merged.addedElements = [...(merged.addedElements || []), ...incoming.addedElements];
  }
  if (incoming.removedElements && incoming.removedElements.length > 0) {
    merged.removedElements = [...(merged.removedElements || []), ...incoming.removedElements];
  }
  if (incoming.orderAfter) {
    if (!merged.orderBefore) merged.orderBefore = incoming.orderBefore;
    merged.orderAfter = incoming.orderAfter;
  }

  return merged;
}

export function pushPatchToHistory(
  history: IncrementalHistoryState,
  patch: HistoryPatch,
  coalesceWindowMs = 600
): IncrementalHistoryState {
  const past = [...history.past];
  const last = past[past.length - 1];

  if (
    last &&
    patch.coalesceKey &&
    last.coalesceKey === patch.coalesceKey &&
    patch.timestamp - last.timestamp <= coalesceWindowMs
  ) {
    past[past.length - 1] = mergeHistoryPatches(last, patch);
  } else {
    past.push(patch);
    if (past.length > MAX_HISTORY_LEVELS) {
      past.shift();
    }
  }

  return {
    past,
    future: []
  };
}

export function applyHistoryPatch(
  doc: WeddingDesignDocument,
  patch: HistoryPatch,
  direction: 'undo' | 'redo'
): WeddingDesignDocument {
  return produce(doc, (draft) => {
    if (direction === 'undo') {
      if (patch.canvasBefore !== undefined) draft.canvas = patch.canvasBefore;
      if (patch.themeBefore !== undefined) draft.theme = patch.themeBefore;
    } else {
      if (patch.canvasAfter !== undefined) draft.canvas = patch.canvasAfter;
      if (patch.themeAfter !== undefined) draft.theme = patch.themeAfter;
    }

    const page = draft.pages?.[0];
    if (!page) return;

    const currentEls = page.elements || [];
    const byId = new Map<string, CanvasElement>();
    for (let i = 0; i < currentEls.length; i++) {
      byId.set(currentEls[i].id, currentEls[i]);
    }

    if (direction === 'undo') {
      if (patch.addedElements) {
        for (const added of patch.addedElements) byId.delete(added.id);
      }
      if (patch.removedElements) {
        for (const removed of patch.removedElements) byId.set(removed.id, removed);
      }
      if (patch.modifiedElements) {
        for (const mod of patch.modifiedElements) byId.set(mod.id, mod.before);
      }
      if (patch.orderBefore) {
        const reordered: CanvasElement[] = [];
        for (const id of patch.orderBefore) {
          const item = byId.get(id);
          if (item) {
            reordered.push(item);
            byId.delete(id);
          }
        }
        byId.forEach(item => reordered.push(item));
        page.elements = reordered;
      } else {
        page.elements = currentEls.map(el => byId.get(el.id) || el);
      }
    } else {
      if (patch.removedElements) {
        for (const removed of patch.removedElements) byId.delete(removed.id);
      }
      if (patch.addedElements) {
        for (const added of patch.addedElements) byId.set(added.id, added);
      }
      if (patch.modifiedElements) {
        for (const mod of patch.modifiedElements) byId.set(mod.id, mod.after);
      }
      if (patch.orderAfter) {
        const reordered: CanvasElement[] = [];
        for (const id of patch.orderAfter) {
          const item = byId.get(id);
          if (item) {
            reordered.push(item);
            byId.delete(id);
          }
        }
        byId.forEach(item => reordered.push(item));
        page.elements = reordered;
      } else {
        page.elements = currentEls.map(el => byId.get(el.id) || el);
      }
    }
  });
}

/**
 * Collects all image `src` URLs still referenced anywhere inside the active
 * document or incremental undo/redo history so shared resources are never evicted.
 */
export function collectReferencedImageUrls(
  doc: WeddingDesignDocument,
  history: IncrementalHistoryState
): Set<string> {
  const urls = new Set<string>();
  const addEl = (el?: CanvasElement) => {
    if (!el?.content) return;
    if (el.content.src) urls.add(el.content.src);
    if (el.content.url) urls.add(el.content.url);
    if (el.content.originalSrc) urls.add(el.content.originalSrc);
    if (el.content.imageSrc) urls.add(el.content.imageSrc);
  };

  (doc?.pages?.[0]?.elements || []).forEach(addEl);
  for (const p of history.past) {
    p.addedElements?.forEach(addEl);
    p.removedElements?.forEach(addEl);
    p.modifiedElements?.forEach(m => {
      addEl(m.before);
      addEl(m.after);
    });
  }
  for (const p of history.future) {
    p.addedElements?.forEach(addEl);
    p.removedElements?.forEach(addEl);
    p.modifiedElements?.forEach(m => {
      addEl(m.before);
      addEl(m.after);
    });
  }
  return urls;
}
