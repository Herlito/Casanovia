import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
import { CanvasElement, WeddingDesignDocument } from '../types';
import {
  RESTORED_MASTER_TEMPLATES,
  REMOVED_LEGACY_TEMPLATE_IDS,
  isRemovedLegacyTemplate
} from '../data/masterTemplates';
import { fetchTemplatesFromHosting } from '../../services/hostingStorage';
import { generateDocumentSquareThumbnail } from './templateThumbnail';

export interface TemplateSummary {
  id: string;
  name: string;
  author?: string;
  createdAt?: number;
  updatedAt?: number;
  /** Optional inline thumbnail; omitted from summary store to keep RAM low and fetched lazily */
  thumbnail?: string;
  /** Optional inline document; offloaded to IndexedDB and loaded on demand when selected */
  document?: WeddingDesignDocument;
  hasThumbnail?: boolean;
}

export interface TemplatePreviewSlice {
  canvas: WeddingDesignDocument['canvas'];
  theme?: WeddingDesignDocument['theme'];
  elements: CanvasElement[];
}

const INDEX_KEY = 'wedding_craft_templates_index_v2';
const DOC_KEY_PREFIX = 'wc_tpl_doc_v2_';
const THUMB_KEY_PREFIX = 'wc_tpl_thumb_v2_';
const LEGACY_TEMPLATES_KEY = 'wedding_craft_templates';
const HOSTING_TEMPLATES_CACHE_KEY = 'weddingcraft_templates_cache';

const MAX_MEM_DOCS = 4;
const MAX_MEM_THUMBS = 24;
const MAX_MEM_PREVIEWS = 24;

const memoryDocCache = new Map<string, WeddingDesignDocument>();
const memoryThumbCache = new Map<string, string>();
const memoryPreviewCache = new Map<string, TemplatePreviewSlice>();
let templatesHydrated = false;
let hydratePromise: Promise<TemplateSummary[]> | null = null;
let legacyPurgePromise: Promise<void> | null = null;

function setLRU<K, V>(map: Map<K, V>, key: K, val: V, max: number) {
  if (map.has(key)) map.delete(key);
  map.set(key, val);
  if (map.size > max) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
}

function extractElementsFromDoc(doc: any): CanvasElement[] {
  if (!doc || typeof doc !== 'object') return [];
  if (Array.isArray(doc.pages?.[0]?.elements)) return doc.pages[0].elements;
  if (Array.isArray(doc.elements)) return doc.elements;
  return [];
}

function buildPreviewSlice(doc: WeddingDesignDocument): TemplatePreviewSlice | null {
  if (!doc || typeof doc !== 'object') return null;
  const canvas = doc.canvas || { width: 720, height: 980, backgroundColor: '#FFFFFF' };
  const cw = Math.max(120, Number(canvas.width) || 720);
  const cutoffY = Math.round(cw * 1.55);
  const rawEls = extractElementsFromDoc(doc);
  const topElements = rawEls
    .filter((el) => {
      if (!el || typeof el !== 'object' || el.visible === false) return false;
      const y = Number(el.transform?.y) || 0;
      return y <= cutoffY;
    })
    .slice()
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    .slice(0, 28);

  if (topElements.length === 0 && rawEls.length > 0) {
    topElements.push(...rawEls.slice(0, 12));
  }

  return {
    canvas,
    theme: doc.theme,
    elements: topElements
  };
}

export function toTemplateSummary(tpl: any): TemplateSummary {
  return {
    id: String(tpl.id),
    name: tpl.name || 'Sin Nombre',
    author: tpl.author,
    createdAt: tpl.createdAt,
    updatedAt: tpl.updatedAt,
    hasThumbnail: Boolean(tpl.thumbnail || tpl.hasThumbnail)
  };
}

/**
 * Persists a template's heavy `document` and `thumbnail` payload into IndexedDB
 * while returning only the lightweight metadata summary for Zustand state.
 */
export async function offloadTemplatePayload(tpl: any): Promise<TemplateSummary> {
  const id = String(tpl.id);
  const writes: Promise<any>[] = [];

  if (tpl.document) {
    setLRU(memoryDocCache, id, tpl.document, MAX_MEM_DOCS);
    const slice = buildPreviewSlice(tpl.document);
    if (slice) {
      setLRU(memoryPreviewCache, id, slice, MAX_MEM_PREVIEWS);
    }
    if (typeof indexedDB !== 'undefined') {
      writes.push(idbSet(`${DOC_KEY_PREFIX}${id}`, tpl.document).catch(() => {}));
    }
  }

  if (tpl.thumbnail) {
    setLRU(memoryThumbCache, id, tpl.thumbnail, MAX_MEM_THUMBS);
    if (typeof indexedDB !== 'undefined') {
      writes.push(idbSet(`${THUMB_KEY_PREFIX}${id}`, tpl.thumbnail).catch(() => {}));
    }
  }

  if (writes.length > 0) {
    await Promise.allSettled(writes);
  }

  return toTemplateSummary(tpl);
}

export async function saveTemplateIndex(summaries: TemplateSummary[]): Promise<void> {
  try {
    const cleaned = summaries.filter(s => s && !isRemovedLegacyTemplate(s)).map(toTemplateSummary);
    await idbSet(INDEX_KEY, cleaned);
  } catch {}
}

/**
 * Removes the 6 retired built-in templates from IndexedDB caches
 * (`wedding_craft_templates`, `weddingcraft_templates_cache`, `wedding_craft_templates_index_v2`)
 * and their offloaded document/thumbnail payloads while preserving custom templates.
 */
export async function purgeLegacyBuiltInTemplatesFromStorage(): Promise<void> {
  if (legacyPurgePromise) return legacyPurgePromise;

  legacyPurgePromise = (async () => {
    const idsToDelete = new Set<string>(REMOVED_LEGACY_TEMPLATE_IDS);

    const scrubListKey = async (key: string) => {
      try {
        const list = await idbGet<any[]>(key);
        if (!Array.isArray(list)) return;
        const kept: any[] = [];
        for (const item of list) {
          if (item && isRemovedLegacyTemplate(item)) {
            if (item.id) idsToDelete.add(String(item.id));
          } else if (item) {
            kept.push(item);
          }
        }
        if (kept.length !== list.length) {
          await idbSet(key, kept);
        }
      } catch {}
    };

    await Promise.all([
      scrubListKey(INDEX_KEY),
      scrubListKey(LEGACY_TEMPLATES_KEY),
      scrubListKey(HOSTING_TEMPLATES_CACHE_KEY)
    ]);

    const payloadDeletes: Promise<any>[] = [];
    for (const id of idsToDelete) {
      memoryDocCache.delete(id);
      memoryThumbCache.delete(id);
      memoryPreviewCache.delete(id);
      payloadDeletes.push(
        idbDel(`${DOC_KEY_PREFIX}${id}`).catch(() => {}),
        idbDel(`${THUMB_KEY_PREFIX}${id}`).catch(() => {})
      );
    }
    if (payloadDeletes.length > 0) {
      await Promise.allSettled(payloadDeletes);
    }
  })();

  return legacyPurgePromise;
}

export async function removeTemplatePayload(id: string): Promise<void> {
  memoryDocCache.delete(id);
  memoryThumbCache.delete(id);
  memoryPreviewCache.delete(id);

  const removeFromListKey = async (key: string) => {
    try {
      const list = await idbGet<any[]>(key);
      if (!Array.isArray(list)) return;
      const filtered = list.filter(
        item => item && String(item.id) !== String(id) && !isRemovedLegacyTemplate(item)
      );
      if (filtered.length !== list.length) {
        await idbSet(key, filtered);
      }
    } catch {}
  };

  try {
    await Promise.all([
      idbDel(`${DOC_KEY_PREFIX}${id}`),
      idbDel(`${THUMB_KEY_PREFIX}${id}`),
      removeFromListKey(LEGACY_TEMPLATES_KEY),
      removeFromListKey(HOSTING_TEMPLATES_CACHE_KEY)
    ]);
  } catch {}
}

/**
 * Lazily resolves a single template's full `WeddingDesignDocument` only when
 * the user selects, exports, or duplicates that template.
 */
export async function resolveTemplateDocument(
  templateId: string,
  fallbackInlineDoc?: WeddingDesignDocument
): Promise<WeddingDesignDocument | null> {
  if (isRemovedLegacyTemplate(templateId)) {
    return null;
  }

  if (fallbackInlineDoc) {
    setLRU(memoryDocCache, templateId, fallbackInlineDoc, MAX_MEM_DOCS);
    return fallbackInlineDoc;
  }

  const memHit = memoryDocCache.get(templateId);
  if (memHit) return memHit;

  try {
    const idbDoc = await idbGet<WeddingDesignDocument>(`${DOC_KEY_PREFIX}${templateId}`);
    if (idbDoc) {
      setLRU(memoryDocCache, templateId, idbDoc, MAX_MEM_DOCS);
      return idbDoc;
    }
  } catch {}

  const master = RESTORED_MASTER_TEMPLATES.find(m => m.id === templateId);
  if (master?.document) {
    setLRU(memoryDocCache, templateId, master.document, MAX_MEM_DOCS);
    return master.document;
  }

  // Check hosting IndexedDB cache (written by fetchTemplatesFromHosting / saveTemplateToHosting)
  try {
    const hostingCached = (await idbGet<any[]>(HOSTING_TEMPLATES_CACHE_KEY)) || [];
    const foundHosting = hostingCached.find(
      t => t && String(t?.id) === templateId && !isRemovedLegacyTemplate(t)
    );
    if (foundHosting?.document) {
      await offloadTemplatePayload(foundHosting);
      return foundHosting.document;
    }
  } catch {}

  // Check legacy local template list
  try {
    const legacyList = (await idbGet<any[]>(LEGACY_TEMPLATES_KEY)) || [];
    const found = legacyList.find(
      t => t && String(t?.id) === templateId && !isRemovedLegacyTemplate(t)
    );
    if (found?.document) {
      await offloadTemplatePayload(found);
      return found.document;
    }
  } catch {}

  // Last-resort network recovery if caches were evicted
  try {
    const remoteList = await fetchTemplatesFromHosting();
    const foundRemote = Array.isArray(remoteList)
      ? remoteList.find(t => String(t?.id) === templateId)
      : null;
    if (foundRemote?.document) {
      await offloadTemplatePayload(foundRemote);
      return foundRemote.document;
    }
  } catch {}

  return null;
}

/**
 * Resolves a lightweight cover preview slice (canvas + top viewport elements)
 * for visual template cards when no saved raster thumbnail exists.
 */
export async function resolveTemplatePreviewSlice(
  templateId: string,
  fallbackDoc?: WeddingDesignDocument
): Promise<TemplatePreviewSlice | null> {
  const memSlice = memoryPreviewCache.get(templateId);
  if (memSlice) return memSlice;

  const doc = await resolveTemplateDocument(templateId, fallbackDoc);
  if (!doc) return null;

  const slice = buildPreviewSlice(doc);
  if (slice) {
    setLRU(memoryPreviewCache, templateId, slice, MAX_MEM_PREVIEWS);
  }
  return slice;
}

/**
 * Lazily retrieves a template's thumbnail string when its card scrolls into view.
 */
export async function resolveTemplateThumbnail(templateId: string): Promise<string | null> {
  if (isRemovedLegacyTemplate(templateId)) return null;

  const memHit = memoryThumbCache.get(templateId);
  if (memHit) return memHit;

  try {
    const idbThumb = await idbGet<string>(`${THUMB_KEY_PREFIX}${templateId}`);
    if (idbThumb) {
      setLRU(memoryThumbCache, templateId, idbThumb, MAX_MEM_THUMBS);
      return idbThumb;
    }
  } catch {}

  try {
    const hostingCached = (await idbGet<any[]>(HOSTING_TEMPLATES_CACHE_KEY)) || [];
    const foundHosting = hostingCached.find(
      t => t && String(t?.id) === templateId && !isRemovedLegacyTemplate(t)
    );
    if (foundHosting?.thumbnail) {
      setLRU(memoryThumbCache, templateId, foundHosting.thumbnail, MAX_MEM_THUMBS);
      idbSet(`${THUMB_KEY_PREFIX}${templateId}`, foundHosting.thumbnail).catch(() => {});
      return foundHosting.thumbnail;
    }
  } catch {}

  try {
    const legacyList = (await idbGet<any[]>(LEGACY_TEMPLATES_KEY)) || [];
    const found = legacyList.find(
      t => t && String(t?.id) === templateId && !isRemovedLegacyTemplate(t)
    );
    if (found?.thumbnail) {
      setLRU(memoryThumbCache, templateId, found.thumbnail, MAX_MEM_THUMBS);
      idbSet(`${THUMB_KEY_PREFIX}${templateId}`, found.thumbnail).catch(() => {});
      return found.thumbnail;
    }
  } catch {}

  // Fallback: generate a compact thumbnail from the template document if available
  try {
    const doc = await resolveTemplateDocument(templateId);
    if (doc) {
      const hasEmbeddedMedia = extractElementsFromDoc(doc).some(
        (el) => el && (el.type === 'image' || el.type === 'image-frame')
      );
      // Skip rasterizing when external HTTP images would be replaced with gray boxes;
      // TemplatesPanel will render the real HTML miniature preview slice with <img> tags instead.
      if (!hasEmbeddedMedia) {
        const generated = generateDocumentSquareThumbnail(doc, 240);
        if (generated) {
          setLRU(memoryThumbCache, templateId, generated, MAX_MEM_THUMBS);
          idbSet(`${THUMB_KEY_PREFIX}${templateId}`, generated).catch(() => {});
          return generated;
        }
      }
    }
  } catch {}

  return null;
}

export function releaseTemplateThumbnailsFromMemory(): void {
  memoryThumbCache.clear();
  memoryPreviewCache.clear();
}

export function releaseTemplateDocsFromMemory(): void {
  memoryDocCache.clear();
}

export function resetLazyTemplatesSession(): void {
  templatesHydrated = false;
  hydratePromise = null;
  legacyPurgePromise = null;
  memoryDocCache.clear();
  memoryThumbCache.clear();
  memoryPreviewCache.clear();
}

/**
 * Returns fast metadata summaries at startup without loading full template documents into RAM.
 */
export async function getInitialTemplateSummaries(): Promise<TemplateSummary[]> {
  await purgeLegacyBuiltInTemplatesFromStorage();

  try {
    const indexed = await idbGet<TemplateSummary[]>(INDEX_KEY);
    if (Array.isArray(indexed) && indexed.length > 0) {
      const filtered = indexed.filter(s => s && !isRemovedLegacyTemplate(s));
      if (filtered.length !== indexed.length) {
        await saveTemplateIndex(filtered);
      }
      if (filtered.length > 0) {
        return filtered;
      }
    }
  } catch {}

  const summaries: TemplateSummary[] = RESTORED_MASTER_TEMPLATES
    .filter(t => t && !isRemovedLegacyTemplate(t))
    .map(toTemplateSummary);

  try {
    const legacy = await idbGet<any[]>(LEGACY_TEMPLATES_KEY);
    if (Array.isArray(legacy) && legacy.length > 0) {
      const map = new Map<string, TemplateSummary>();
      summaries.forEach(s => map.set(s.id, s));
      for (const item of legacy) {
        if (item?.id && !isRemovedLegacyTemplate(item)) {
          const summary = await offloadTemplatePayload(item);
          map.set(summary.id, summary);
        }
      }
      const merged = Array.from(map.values()).sort(
        (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
      );
      await saveTemplateIndex(merged);
      return merged;
    }
  } catch {}

  return summaries;
}

/**
 * Fetches full template list from hosting only on demand (when TemplatesPanel opens)
 * and offloads heavy documents/thumbnails to IndexedDB so Zustand stays lightweight.
 */
export async function ensureTemplatesHydrated(): Promise<TemplateSummary[]> {
  if (templatesHydrated) {
    return getInitialTemplateSummaries();
  }
  if (hydratePromise) return hydratePromise;

  hydratePromise = (async () => {
    await purgeLegacyBuiltInTemplatesFromStorage();

    const map = new Map<string, TemplateSummary>();
    for (const master of RESTORED_MASTER_TEMPLATES) {
      if (master && !isRemovedLegacyTemplate(master)) {
        const sum = await offloadTemplatePayload(master);
        map.set(sum.id, sum);
      }
    }

    try {
      const localLegacy = (await idbGet<any[]>(LEGACY_TEMPLATES_KEY)) || [];
      if (Array.isArray(localLegacy)) {
        for (const item of localLegacy) {
          if (item?.id && !isRemovedLegacyTemplate(item)) {
            const sum = await offloadTemplatePayload(item);
            map.set(sum.id, sum);
          }
        }
      }
    } catch {}

    try {
      const remoteTemplates = await fetchTemplatesFromHosting();
      if (Array.isArray(remoteTemplates)) {
        for (const item of remoteTemplates) {
          if (item?.id && !isRemovedLegacyTemplate(item)) {
            const sum = await offloadTemplatePayload(item);
            map.set(sum.id, sum);
          }
        }
      }
    } catch {}

    const merged = Array.from(map.values()).sort(
      (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
    );
    await saveTemplateIndex(merged);
    templatesHydrated = true;
    hydratePromise = null;
    return merged;
  })();

  return hydratePromise;
}
