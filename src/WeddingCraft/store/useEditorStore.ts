import { create } from 'zustand';
import { produce } from 'immer';
import { v4 as uuidv4 } from 'uuid';
import { WeddingDesignDocument, CanvasElement, EventDataInput } from '../types';
import { ThemePreset, predefinedThemes } from '../themes';
import { del as idbDel, clear as idbClear } from 'idb-keyval';
import { sanitizeForFirestore } from '../lib/libraryService';
import { createDefaultWebInvitationDocument, reflowCanvasElements } from '../lib/defaultWebTemplate';
import { generateDocumentSquareThumbnail } from '../lib/templateThumbnail';
import { normalizeCanvasDocument, normalizeCanvasElement, resolveReceptionMapsUrl, isReceptionLocationElement, getUniqueTemplateName } from '../lib/canvasElementUtils';
import { clampFallingPetalsTransform, normalizeFallingPetalsConfig } from '../lib/fallingPetalsEngine';
import { optimizeDocumentImagesForPublish } from '../lib/imageOptimization';
import {
  saveTemplateToHosting,
  deleteTemplateFromHosting,
  savePublishedDesignToHosting,
  fetchPublishedDesignFromHosting
} from '../../services/hostingStorage';
import { saveWeddingToHost } from '../../lib/selfHostedApi';
import { registerPublishedDesignInMemory, normalizeToCanonicalSlug } from '../../hooks/useSyncedInvitationDesign';
import { formatSpanishDateLong } from '../../lib/dateUtils';
import { RESTORED_MASTER_TEMPLATES, isRemovedLegacyTemplate } from '../data/masterTemplates';
import {
  IncrementalHistoryState,
  createHistoryPatch,
  pushPatchToHistory,
  applyHistoryPatch,
  computeDocHashFast,
  collectReferencedImageUrls
} from '../lib/historyManager';
import { cloneElementStructurally, pruneUnusedEditorImages } from '../lib/imageMemoryManager';
import {
  TemplateSummary,
  offloadTemplatePayload,
  saveTemplateIndex,
  removeTemplatePayload,
  resolveTemplateDocument,
  ensureTemplatesHydrated,
  toTemplateSummary
} from '../lib/templateStorageLazy';
import { loadDocumentFonts } from '../lib/fontLoader';

export interface TemplateItem {
  id: string;
  name: string;
  document?: WeddingDesignDocument;
  author?: string;
  thumbnail?: string;
  hasThumbnail?: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface UpdateMutationOptions {
  recordHistory?: boolean;
  coalesceKey?: string;
}

interface EditorState {
  // Event Data & Web Linking
  eventData: EventDataInput | null;
  isLinkedToWedding: boolean;
  setIsLinkedToWedding: (linked: boolean) => void;

  // Design Document
  document: WeddingDesignDocument;
  docVersion: number;

  // Template Tracking
  currentTemplateId: string | null;
  currentTemplateName: string | null;
  lastSavedHash: string | null;
  publishedThumbnail: string | null;
  setPublishedThumbnail: (thumb: string | null) => void;
  setCurrentTemplate: (id: string | null, name: string | null) => void;
  setLastSavedHash: (hash: string | null) => void;

  hasUnsavedChanges: () => boolean;
  directSaveCurrentTemplate: () => Promise<{ success: boolean; name?: string }>;

  // Save Modal
  isSaveModalOpen: boolean;
  saveModalInitialMode: 'prompt' | 'save_as';
  setSaveModalOpen: (isOpen: boolean) => void;
  openSaveModal: (mode?: 'prompt' | 'save_as') => void;

  // Editor UI State
  selectedElementIds: string[];
  zoom: number;
  magnetEnabled: boolean;
  setMagnetEnabled: (enabled: boolean) => void;
  gridEnabled: boolean;
  setGridEnabled: (enabled: boolean) => void;
  leftSidebarCollapsed: boolean;
  setLeftSidebarCollapsed: (collapsed: boolean) => void;
  rightSidebarCollapsed: boolean;
  setRightSidebarCollapsed: (collapsed: boolean) => void;
  libraryVersion: number;
  triggerLibraryUpdate: () => void;

  // Structural-Sharing Incremental History for Undo/Redo
  history: IncrementalHistoryState;
  templates: TemplateSummary[];
  templatesLoaded: boolean;
  isLoadingTemplates: boolean;
  ensureTemplatesLoaded: () => Promise<TemplateSummary[]>;
  isPreviewModalOpen: boolean;
  setPreviewModalOpen: (isOpen: boolean) => void;
  saveTemplate: (name: string, overwrite?: boolean, targetIdOverride?: string) => Promise<{ success: boolean; id: string; name: string }>;
  publishDesign: () => Promise<{ success: boolean; error?: string }>;
  loadWebInvitados: () => Promise<{ success: boolean; source: 'published' | 'generated' }>;
  duplicateTemplate: (templateId: string) => Promise<boolean>;
  deleteTemplate: (templateId: string) => Promise<boolean>;
  loadTemplateToCanvas: (template: TemplateItem) => Promise<void>;
  loadTemplates: (templates: any[]) => void;

  // Actions
  setEventData: (data: EventDataInput) => void;
  initializeDocument: (doc: WeddingDesignDocument) => void;

  // Element Manipulation
  addElement: (element: Omit<CanvasElement, 'id'> & { id?: string }) => void;
  updateElement: (id: string, updates: Partial<CanvasElement>, options?: UpdateMutationOptions) => void;
  updateCanvas: (updates: Partial<WeddingDesignDocument['canvas']>, options?: UpdateMutationOptions) => void;
  deleteElements: (ids: string[]) => void;
  duplicateElements: (ids: string[]) => void;
  groupElements: (ids: string[]) => void;
  ungroupElements: (ids: string[]) => void;
  selectElements: (ids: string[]) => void;

  // Viewport
  setZoom: (zoom: number) => void;

  // History Actions
  undo: () => void;
  redo: () => void;
  commitHistory: (coalesceKey?: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  reorderElement: (id: string, targetIndex: number) => void;

  // Theme actions
  setTheme: (theme: ThemePreset) => void;
  applyThemeToExistingElements: (theme: ThemePreset) => void;
  addCustomTheme: (theme: ThemePreset) => void;
  updateCustomTheme: (id: string, theme: ThemePreset) => void;
  deleteCustomTheme: (id: string) => void;
}

// Synchronous microtask batching key when commitHistory() is called right before multiple updates
let pendingSyncBatchKey: string | null = null;
let pendingSyncBatchScheduled = false;

function scheduleClearSyncBatchKey() {
  if (pendingSyncBatchScheduled) return;
  pendingSyncBatchScheduled = true;
  queueMicrotask(() => {
    pendingSyncBatchKey = null;
    pendingSyncBatchScheduled = false;
  });
}

// Synchronize and normalize element zIndex values to guarantee consistent layer hierarchy
export const syncElementZIndexes = (elements: CanvasElement[]) => {
  if (!elements || !Array.isArray(elements)) return;
  elements.forEach((el, index) => {
    el.zIndex = index + 1;
  });
};

// Cloud image optimizer: converts heavy base64 images into 72 DPI permanent Cloud Storage URLs while strictly maintaining alpha transparency
export async function optimizeDesignImagesForCloud(doc: WeddingDesignDocument, eventId: string): Promise<WeddingDesignDocument> {
  if (!doc?.pages?.[0]?.elements) return doc;
  try {
    const optimized = await optimizeDocumentImagesForPublish(doc, eventId);
    return optimized;
  } catch (err) {
    console.warn('Image optimization notice:', err);
    syncElementZIndexes(doc.pages[0].elements);
    return doc;
  }
}

export const syncDocumentWithEventData = (doc: any, eventData?: any) => {
  if (!doc?.pages?.[0]?.elements || !eventData) return doc;
  const liveVenue = (eventData.receptionVenue?.name?.trim() && eventData.receptionVenue.name.trim().toLowerCase() !== 'lugar')
    ? eventData.receptionVenue.name.trim()
    : ((eventData.venueName && eventData.venueName.trim().toLowerCase() !== 'lugar')
      ? eventData.venueName.trim()
      : (eventData.receptionVenue?.name?.trim() || ''));
  const liveMapsUrl = resolveReceptionMapsUrl(eventData.receptionVenue);

  doc.pages[0].elements = doc.pages[0].elements.map((el: any) => {
    const isLugarText = el.type === 'text' && (el.content?.text || '').trim().toLowerCase() === 'lugar';
    if (liveVenue && (el.dataBinding?.field === 'venueName' || isLugarText)) {
      return {
        ...el,
        content: { ...(el.content || {}), text: liveVenue },
        dataBinding: { ...(el.dataBinding || {}), field: 'venueName' }
      };
    }
    if (el.type === 'interactive-button' && isReceptionLocationElement(el)) {
      const rawFallback = el.content?.linkUrl && !String(el.content.linkUrl).startsWith('#') ? el.content.linkUrl : '';
      const nextUrl = liveMapsUrl || resolveReceptionMapsUrl(undefined, rawFallback);
      return {
        ...el,
        content: {
          ...(el.content || {}),
          actionType: nextUrl ? 'open-url' : (el.content?.actionType || 'open-url'),
          locationSource: 'receptionVenue',
          linkUrl: nextUrl
        }
      };
    }
    return el;
  });
  return doc;
};

// Structural-sharing event sync (never deep-clones heavy Base64/SVG elements)
function syncDocumentWithEventDataImmutable(
  doc: WeddingDesignDocument,
  eventData?: any
): WeddingDesignDocument {
  if (!doc?.pages?.[0]?.elements || !eventData) return doc;
  const liveVenue = (eventData.receptionVenue?.name?.trim() && eventData.receptionVenue.name.trim().toLowerCase() !== 'lugar')
    ? eventData.receptionVenue.name.trim()
    : ((eventData.venueName && eventData.venueName.trim().toLowerCase() !== 'lugar')
      ? eventData.venueName.trim()
      : (eventData.receptionVenue?.name?.trim() || ''));
  const liveMapsUrl = resolveReceptionMapsUrl(eventData.receptionVenue);

  let changed = false;
  const nextElements = doc.pages[0].elements.map((el: any) => {
    const isLugarText = el.type === 'text' && (el.content?.text || '').trim().toLowerCase() === 'lugar';
    if (liveVenue && (el.dataBinding?.field === 'venueName' || isLugarText)) {
      if (el.content?.text !== liveVenue || el.dataBinding?.field !== 'venueName') {
        changed = true;
        return {
          ...el,
          content: { ...(el.content || {}), text: liveVenue },
          dataBinding: { ...(el.dataBinding || {}), field: 'venueName' }
        };
      }
    }
    if (el.type === 'interactive-button' && isReceptionLocationElement(el)) {
      const rawFallback = el.content?.linkUrl && !String(el.content.linkUrl).startsWith('#') ? el.content.linkUrl : '';
      const nextUrl = liveMapsUrl || resolveReceptionMapsUrl(undefined, rawFallback);
      if (el.content?.linkUrl !== nextUrl || el.content?.locationSource !== 'receptionVenue') {
        changed = true;
        return {
          ...el,
          content: {
            ...(el.content || {}),
            actionType: nextUrl ? 'open-url' : (el.content?.actionType || 'open-url'),
            locationSource: 'receptionVenue',
            linkUrl: nextUrl
          }
        };
      }
    }
    return el;
  });

  if (!changed) return doc;
  return produce(doc, (draft) => {
    draft.pages[0].elements = nextElements;
  });
}

// Resolves live data bindings and bakes values into element content,
// then removes bindings so the published design is an exact static snapshot.
function bakeDataBindingsIntoDocument(doc: any, eventData?: any): any {
  if (!doc?.pages?.[0]?.elements || !eventData) return doc;

  const coupleNames = eventData.coupleNames;
  const formattedDate = eventData.eventDate ? formatSpanishDateLong(eventData.eventDate) : null;
  const rawVenue = (eventData.receptionVenue?.name?.trim() && eventData.receptionVenue.name.trim().toLowerCase() !== 'lugar')
    ? eventData.receptionVenue.name.trim()
    : ((eventData.venueName && eventData.venueName.trim().toLowerCase() !== 'lugar')
      ? eventData.venueName.trim()
      : (eventData.receptionVenue?.name?.trim() || ''));
  const effectiveVenue = (rawVenue && rawVenue.trim().toLowerCase() !== 'lugar') ? rawVenue.trim() : '';
  const romanticQuote = eventData.romanticQuote;

  const liveMapsUrl = resolveReceptionMapsUrl(eventData.receptionVenue);

  doc.pages[0].elements = doc.pages[0].elements.map((el: any) => {
    if (el.type === 'interactive-button' && isReceptionLocationElement(el)) {
      const rawFallback = el.content?.linkUrl && !String(el.content.linkUrl).startsWith('#') ? el.content.linkUrl : '';
      const bakedUrl = liveMapsUrl || resolveReceptionMapsUrl(undefined, rawFallback);
      return {
        ...el,
        content: {
          ...(el.content || {}),
          actionType: bakedUrl ? 'open-url' : (el.content?.actionType || 'open-url'),
          locationSource: 'receptionVenue',
          linkUrl: bakedUrl
        }
      };
    }

    if (!el.dataBinding || el.content?.isCustomText) return el;

    let text = el.content?.text || '';

    if (el.dataBinding.field === 'coupleNames' && coupleNames && coupleNames.length >= 2 && coupleNames[0] && coupleNames[1]) {
      text = `${coupleNames[0]} & ${coupleNames[1]}`;
    } else if (el.dataBinding.field === 'eventDate' && formattedDate) {
      text = formattedDate;
    } else if (el.dataBinding.field === 'venueName' || (el.type === 'text' && text.trim().toLowerCase() === 'lugar')) {
      if (effectiveVenue) text = effectiveVenue;
    } else if (el.dataBinding.field === 'romanticQuote' && romanticQuote) {
      text = `"${romanticQuote}"`;
    }

    return {
      ...el,
      content: { ...(el.content || {}), text },
      dataBinding: undefined
    };
  });

  return doc;
}

/**
 * Limpia el caché de diseños publicados para liberar espacio en localStorage/IndexedDB
 */
export async function clearPublishedDesignsCache() {
  let clearedLocalStorage = 0;
  let clearedIndexedDB = 0;

  try {
    const keysToRemove = Object.keys(localStorage).filter(k =>
      k.startsWith('weddingcraft_published_') ||
      k.startsWith('casanovia_published_design_') ||
      k.startsWith('wedding_design_draft_') ||
      k.startsWith('weddingcraft_design_') ||
      k === 'casanovia_published_registry'
    );
    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key);
        clearedLocalStorage++;
      } catch {}
    });

    try {
      await idbDel('weddingcraft_published_');
      await idbDel('casanovia_published_design_');
      await idbDel('wedding_design_draft_');
      await idbDel('weddingcraft_design_');
      await idbClear();
      clearedIndexedDB = 999;
    } catch (e) {
      console.warn('[Cache] Error clearing IndexedDB:', e);
    }

    return { success: true, clearedLocalStorage, clearedIndexedDB };
  } catch (e) {
    console.error('[Cache] Error clearing cache:', e);
    return { success: false, error: e };
  }
}

export const useEditorStore = create<EditorState>()((set, get) => {
  const applyDocMutation = (
    mutator: (draft: WeddingDesignDocument) => void,
    options?: UpdateMutationOptions & { selectedElementIds?: string[] }
  ) => {
    set((state) => {
      const prevDoc = state.document;
      const nextDoc = produce(prevDoc, mutator);
      if (nextDoc === prevDoc && !options?.selectedElementIds) {
        return state;
      }

      let nextHistory = state.history;
      if (options?.recordHistory !== false && nextDoc !== prevDoc) {
        const key = options?.coalesceKey || pendingSyncBatchKey || undefined;
        const patch = createHistoryPatch(prevDoc, nextDoc, key);
        if (patch) {
          nextHistory = pushPatchToHistory(state.history, patch);
        }
      }

      return {
        document: nextDoc,
        history: nextHistory,
        docVersion: nextDoc !== prevDoc ? state.docVersion + 1 : state.docVersion,
        ...(options?.selectedElementIds !== undefined ? { selectedElementIds: options.selectedElementIds } : {})
      };
    });
  };

  return {
    eventData: null,
    isLinkedToWedding: true,
    setIsLinkedToWedding: (linked) => set({ isLinkedToWedding: linked }),

    document: {
      id: uuidv4(),
      parentEventId: '',
      metadata: { createdAt: Date.now(), lastModified: Date.now(), version: '1.0.0' },
      canvas: { width: 720, height: 980, backgroundColor: '#EBEBEB' },
      theme: predefinedThemes[0],
      pages: [{ id: 'cover', name: 'Portada', elements: [] }],
      assetReferences: []
    },
    docVersion: 0,

    currentTemplateId: null,
    currentTemplateName: null,
    lastSavedHash: null,
    publishedThumbnail: null,
    setPublishedThumbnail: (thumb) => set({ publishedThumbnail: thumb }),
    setCurrentTemplate: (id, name) => set({ currentTemplateId: id, currentTemplateName: name }),
    setLastSavedHash: (hash) => set({ lastSavedHash: hash }),

    hasUnsavedChanges: () => {
      const state = get();
      const elements = state.document.pages[0]?.elements || [];
      if (elements.length === 0 && !state.lastSavedHash) return false;
      if (!state.lastSavedHash) return elements.length > 0;
      const currentHash = computeDocHashFast(state.document);
      return currentHash !== state.lastSavedHash;
    },

    directSaveCurrentTemplate: async () => {
      const state = get();
      if (state.currentTemplateId && state.currentTemplateName) {
        return await state.saveTemplate(state.currentTemplateName, true);
      } else {
        state.openSaveModal('save_as');
        return { success: false };
      }
    },

    isSaveModalOpen: false,
    saveModalInitialMode: 'prompt',
    setSaveModalOpen: (isOpen) => set({ isSaveModalOpen: isOpen }),
    openSaveModal: (mode = 'prompt') => set({ isSaveModalOpen: true, saveModalInitialMode: mode }),

    selectedElementIds: [],
    zoom: 1,
    magnetEnabled: true,
    setMagnetEnabled: (enabled) => set({ magnetEnabled: enabled }),
    gridEnabled: false,
    setGridEnabled: (enabled) => set({ gridEnabled: enabled }),
    leftSidebarCollapsed: false,
    setLeftSidebarCollapsed: (collapsed) => set({ leftSidebarCollapsed: collapsed }),
    rightSidebarCollapsed: false,
    setRightSidebarCollapsed: (collapsed) => set({ rightSidebarCollapsed: collapsed }),
    libraryVersion: 0,
    triggerLibraryUpdate: () => set(state => ({ libraryVersion: state.libraryVersion + 1 })),

    history: { past: [], future: [] },
    templates: [],
    templatesLoaded: false,
    isLoadingTemplates: false,
    isPreviewModalOpen: false,
    setPreviewModalOpen: (isOpen) => set({ isPreviewModalOpen: isOpen }),

    ensureTemplatesLoaded: async () => {
      const state = get();
      if (state.templatesLoaded && state.templates.length > 0) {
        return state.templates;
      }
      set({ isLoadingTemplates: true });
      try {
        const summaries = await ensureTemplatesHydrated();
        set({ templates: summaries, templatesLoaded: true, isLoadingTemplates: false });
        return summaries;
      } catch {
        set({ isLoadingTemplates: false });
        return get().templates;
      }
    },

    loadTemplates: (templates) => {
      const rawList = templates || [];
      const summaries: TemplateSummary[] = [];
      for (const t of rawList) {
        if (!t?.id || isRemovedLegacyTemplate(t)) continue;
        if (!t.thumbnail && t.document) {
          try {
            const thumb = generateDocumentSquareThumbnail(t.document, 300);
            if (thumb) t.thumbnail = thumb;
          } catch {}
        }
        // Offload heavy document & thumbnail into IndexedDB asynchronously and store only lightweight metadata in RAM
        offloadTemplatePayload(t).catch(() => {});
        summaries.push(toTemplateSummary(t));
      }
      saveTemplateIndex(summaries).catch(() => {});
      set({ templates: summaries });
    },

    loadTemplateToCanvas: async (template: TemplateItem) => {
      const resolvedDoc = await resolveTemplateDocument(template.id, template.document);
      if (!resolvedDoc) return;

      const rawCopy: any = JSON.parse(JSON.stringify(resolvedDoc));
      if (!rawCopy.pages?.[0]?.elements && Array.isArray(rawCopy.elements)) {
        rawCopy.pages = [
          {
            id: 'page-1',
            name: 'Portada',
            elements: rawCopy.elements
          }
        ];
      }
      const docCopy: WeddingDesignDocument = normalizeCanvasDocument(rawCopy);
      docCopy.id = template.id;
      const state = get();

      syncDocumentWithEventData(docCopy, state.eventData);
      if (docCopy.pages?.[0]?.elements) {
        syncElementZIndexes(docCopy.pages[0].elements);
      }
      loadDocumentFonts(docCopy);
      const docHash = computeDocHashFast(docCopy);

      set({
        document: docCopy,
        docVersion: state.docVersion + 1,
        currentTemplateId: template.id,
        currentTemplateName: template.name,
        lastSavedHash: docHash,
        history: { past: [], future: [] },
        selectedElementIds: []
      });

      pruneUnusedEditorImages(collectReferencedImageUrls(docCopy, { past: [], future: [] }));
    },

    saveTemplate: async (name: string, overwrite = false, targetIdOverride?: string) => {
      const state = get();

      let targetId: string;
      let finalName = name.trim() || 'Sin Nombre';

      if (overwrite) {
        if (targetIdOverride) {
          targetId = targetIdOverride;
        } else if (state.currentTemplateId) {
          targetId = state.currentTemplateId;
        } else {
          const existingByName = state.templates.find(
            t => t.name.trim().toLowerCase() === finalName.toLowerCase()
          );
          targetId = existingByName ? existingByName.id : Date.now().toString();
        }
      } else {
        const existingNames = [
          ...state.templates.map(t => t.name),
          ...RESTORED_MASTER_TEMPLATES.map(t => t.name)
        ];
        finalName = getUniqueTemplateName(finalName, existingNames);
        targetId = Date.now().toString();
      }

      const newDoc = JSON.parse(JSON.stringify(state.document));
      newDoc.id = targetId;
      newDoc.metadata = {
        ...newDoc.metadata,
        lastModified: Date.now()
      };

      const cleanDoc = sanitizeForFirestore(newDoc);
      const existingTemplate = state.templates.find(t => t.id === targetId);

      let thumb = '';
      try {
        thumb = generateDocumentSquareThumbnail(cleanDoc, 320) || '';
      } catch (e) {
        console.warn('Error generating square thumbnail for template:', e);
      }

      const templateData: TemplateItem = {
        id: targetId,
        name: finalName,
        document: cleanDoc,
        author: 'Romina / Herly Lizarazo',
        thumbnail: thumb || existingTemplate?.thumbnail || '',
        createdAt: (existingTemplate && overwrite) ? (existingTemplate.createdAt || Date.now()) : Date.now(),
        updatedAt: Date.now()
      };

      const summary = await offloadTemplatePayload(templateData);
      const existingList = state.templates.filter(t => t.id !== targetId);
      const updatedSummaries = [summary, ...existingList];
      await saveTemplateIndex(updatedSummaries);

      const docHash = computeDocHashFast(state.document);
      set({
        currentTemplateId: targetId,
        currentTemplateName: templateData.name,
        lastSavedHash: docHash,
        templates: updatedSummaries
      });

      try {
        await saveTemplateToHosting(templateData);
      } catch (hostErr) {
        console.warn('Error saving template to hosting storage:', hostErr);
      }

      return { success: true, id: targetId, name: templateData.name };
    },

    publishDesign: async () => {
      const state = get();
      const eventId = state.eventData?.eventId || 'default_wedding';
      const canonicalSlug = normalizeToCanonicalSlug(eventId, state.eventData);

      const docToPublish = sanitizeForFirestore(JSON.parse(JSON.stringify(state.document)));
      bakeDataBindingsIntoDocument(docToPublish, state.eventData);
      docToPublish.parentEventId = canonicalSlug;

      const now = Date.now();
      docToPublish.metadata = {
        ...docToPublish.metadata,
        lastModified: now,
        publishedAt: now,
        version: (docToPublish.metadata?.version || 1) + 1,
      };

      try {
        const success = await savePublishedDesignToHosting(canonicalSlug, docToPublish);
        if (!success) {
          throw new Error('El servidor de Casanovia no pudo confirmar el almacenamiento del diseño.');
        }

        try {
          await saveWeddingToHost({
            id: canonicalSlug,
            coupleNames: state.eventData?.coupleNames,
            weddingDate: state.eventData?.eventDate,
            weddingCraftDesign: docToPublish,
            updatedAt: new Date().toISOString()
          }).catch(() => null);
        } catch (locErr) {
          console.warn('Error updating wedding record:', locErr);
        }

        registerPublishedDesignInMemory(canonicalSlug, docToPublish);

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('weddingcraft_design_updated', {
            detail: { eventId: canonicalSlug, document: docToPublish }
          }));
        }

        const publishedHash = computeDocHashFast(state.document);
        const thumbnail = generateDocumentSquareThumbnail(docToPublish, 320);
        set({ lastSavedHash: publishedHash, publishedThumbnail: thumbnail });

        return { success: true };
      } catch (err: any) {
        console.error('Error publishing WeddingCraft design:', err);
        return { success: false, error: err.message };
      }
    },

    loadWebInvitados: async () => {
      const state = get();
      const eventId = state.eventData?.eventId || 'default_wedding';
      const canonicalSlug = normalizeToCanonicalSlug(eventId, state.eventData);

      const sanitizeDoc = (doc: any) => {
        const normalized = normalizeCanvasDocument(doc);
        if (normalized?.canvas) {
          if (normalized.canvas.backgroundColor === '#FAF8F5') {
            normalized.canvas.backgroundColor = '#EBEBEB';
          }
          if (normalized.canvas.width === 375) {
            normalized.canvas.width = 720;
            if (normalized.pages?.[0]?.elements) {
              normalized.pages[0].elements = reflowCanvasElements(normalized.pages[0].elements, 720, 375);
            }
          }
        }
        syncDocumentWithEventData(normalized, state.eventData);
        if (normalized?.pages?.[0]?.elements) {
          syncElementZIndexes(normalized.pages[0].elements);
        }
        return normalized;
      };

      try {
        const hostingDoc = await fetchPublishedDesignFromHosting(canonicalSlug);
        if (hostingDoc) {
          const docCopy = sanitizeDoc(JSON.parse(JSON.stringify(hostingDoc)));
          loadDocumentFonts(docCopy);
          const docHash = computeDocHashFast(docCopy);
          set({
            document: docCopy,
            docVersion: state.docVersion + 1,
            currentTemplateId: `web_invitados_${canonicalSlug}`,
            currentTemplateName: 'Web Invitados (Publicada)',
            lastSavedHash: docHash,
            history: { past: [], future: [] },
            selectedElementIds: []
          });
          pruneUnusedEditorImages(collectReferencedImageUrls(docCopy, { past: [], future: [] }));
          return { success: true, source: 'published' };
        }
      } catch (hostErr) {
        console.warn('Error reading published design from hosting storage:', hostErr);
      }

      const newDoc = createDefaultWebInvitationDocument({
        eventId: state.eventData?.eventId,
        coupleNames: state.eventData?.coupleNames,
        eventDate: state.eventData?.eventDate,
        venueName: state.eventData?.venueName,
        venueAddress: state.eventData?.venueAddress,
        romanticQuote: state.eventData?.romanticQuote
      });

      loadDocumentFonts(newDoc);
      const docHash = computeDocHashFast(newDoc);
      set({
        document: newDoc,
        docVersion: state.docVersion + 1,
        currentTemplateId: `web_invitados_${canonicalSlug}`,
        currentTemplateName: 'Web Invitados',
        lastSavedHash: docHash,
        history: { past: [], future: [] },
        selectedElementIds: []
      });

      return { success: true, source: 'generated' };
    },

    duplicateTemplate: async (templateId: string) => {
      const state = get();
      const original = state.templates.find(t => t.id === templateId);
      if (!original) return false;

      const origDoc = await resolveTemplateDocument(templateId, original.document);
      if (!origDoc) return false;

      const newId = Date.now().toString();
      const existingNames = [
        ...state.templates.map(t => t.name),
        ...RESTORED_MASTER_TEMPLATES.map(t => t.name)
      ];
      const newName = getUniqueTemplateName(`${original.name} (Copia)`, existingNames);
      const newDoc = JSON.parse(JSON.stringify(origDoc));
      newDoc.id = newId;
      newDoc.metadata = {
        ...newDoc.metadata,
        createdAt: Date.now(),
        lastModified: Date.now()
      };

      const cleanDoc = sanitizeForFirestore(newDoc);
      let thumb = original.thumbnail || '';
      if (!thumb) {
        try {
          thumb = generateDocumentSquareThumbnail(cleanDoc, 320) || '';
        } catch {}
      }

      const duplicatedTemplate: TemplateItem = {
        id: newId,
        name: newName,
        document: cleanDoc,
        author: 'Romina / Herly Lizarazo',
        thumbnail: thumb,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const summary = await offloadTemplatePayload(duplicatedTemplate);
      const updatedSummaries = [summary, ...state.templates];
      await saveTemplateIndex(updatedSummaries);
      set({ templates: updatedSummaries });

      try {
        await saveTemplateToHosting(duplicatedTemplate);
      } catch (hostErr) {
        console.warn('Error duplicating template to hosting storage:', hostErr);
      }

      return true;
    },

    deleteTemplate: async (templateId: string) => {
      const state = get();
      const updated = state.templates.filter(t => t.id !== templateId);

      if (state.currentTemplateId === templateId) {
        set({ currentTemplateId: null, currentTemplateName: null, lastSavedHash: null });
      }
      set({ templates: updated });

      await removeTemplatePayload(templateId);
      await saveTemplateIndex(updated);

      try {
        await deleteTemplateFromHosting(templateId);
      } catch (hostErr) {
        console.warn('Error deleting template from hosting storage:', hostErr);
      }

      return true;
    },

    setEventData: (data) => {
      set(state => {
        const updatedDoc = syncDocumentWithEventDataImmutable(state.document, data);
        return {
          eventData: data,
          document: updatedDoc,
          docVersion: updatedDoc !== state.document ? state.docVersion + 1 : state.docVersion
        };
      });
    },

    initializeDocument: (doc) => {
      const normalized = normalizeCanvasDocument(doc);
      const state = get();
      syncDocumentWithEventData(normalized, state.eventData);
      if (normalized?.pages?.[0]?.elements) {
        syncElementZIndexes(normalized.pages[0].elements);
      }
      loadDocumentFonts(normalized);
      const emptyHistory: IncrementalHistoryState = { past: [], future: [] };
      set({
        document: normalized,
        docVersion: state.docVersion + 1,
        history: emptyHistory
      });
      pruneUnusedEditorImages(collectReferencedImageUrls(normalized, emptyHistory));
    },

    commitHistory: (coalesceKey?: string) => {
      pendingSyncBatchKey = coalesceKey || `batch_${Date.now()}`;
      scheduleClearSyncBatchKey();
    },

    addElement: (element) => {
      let createdId = '';
      applyDocMutation((draft) => {
        const canvasW = draft.canvas.width || 720;
        const canvasH = draft.canvas.height || 980;
        const isFallingPetals = element.type === 'falling-petals';
        const elW = element.transform?.width || (isFallingPetals ? canvasW : 240);
        const elH = element.transform?.height || (isFallingPetals ? Math.min(600, canvasH) : 120);
        const defaultX = isFallingPetals ? 0 : Math.max(20, Math.round((canvasW - elW) / 2));
        const defaultY = isFallingPetals ? 0 : Math.max(20, Math.round((canvasH / 2) - (elH / 2)));

        const xVal = isFallingPetals
          ? (element.transform?.x !== undefined ? element.transform.x : defaultX)
          : ((element.transform?.x !== undefined && element.transform.x > 0 && element.transform.x !== 100) ? element.transform.x : defaultX);
        const yVal = isFallingPetals
          ? (element.transform?.y !== undefined ? element.transform.y : defaultY)
          : ((element.transform?.y !== undefined && element.transform.y > 20 && element.transform.y !== 120 && element.transform.y !== 200) ? element.transform.y : defaultY);

        const rawTransform = {
          x: xVal,
          y: yVal,
          width: element.transform?.width || elW,
          height: element.transform?.height || elH,
          rotation: element.transform?.rotation || 0,
          scaleX: 1,
          scaleY: 1
        };

        const normalizedInput = {
          ...element,
          transform: isFallingPetals
            ? clampFallingPetalsTransform(rawTransform, canvasW, canvasH)
            : rawTransform,
          content: isFallingPetals
            ? normalizeFallingPetalsConfig(element.content)
            : element.content
        };

        const newElem = normalizeCanvasElement(normalizedInput, draft.pages[0]?.elements.length || 0, canvasW, canvasH);
        createdId = newElem.id;
        draft.pages[0].elements.push(newElem);
        syncElementZIndexes(draft.pages[0].elements);
        draft.metadata.lastModified = Date.now();
      });

      if (createdId) {
        set({ selectedElementIds: [createdId] });
      }
    },

    updateCanvas: (updates, options) => {
      applyDocMutation((draft) => {
        const oldWidth = draft.canvas.width;
        Object.assign(draft.canvas, updates);
        draft.metadata.lastModified = Date.now();

        if (updates.width && updates.width !== oldWidth && draft.pages[0]?.elements) {
          draft.pages[0].elements = reflowCanvasElements(
            draft.pages[0].elements,
            updates.width,
            oldWidth
          );
          syncElementZIndexes(draft.pages[0].elements);
        }

        if ((updates.width || updates.height) && draft.pages[0]?.elements) {
          const cw = draft.canvas.width || 800;
          const ch = draft.canvas.height || 1200;
          draft.pages[0].elements.forEach((el) => {
            if (el.type === 'falling-petals') {
              el.transform = clampFallingPetalsTransform(el.transform, cw, ch);
            }
          });
        }
      }, {
        recordHistory: options?.recordHistory,
        coalesceKey: options?.coalesceKey
      });
    },

    updateElement: (id, updates, options) => {
      applyDocMutation((draft) => {
        const el = draft.pages[0].elements.find(e => e.id === id);
        if (!el) return;

        const cw = draft.canvas.width || 800;
        const ch = draft.canvas.height || 1200;
        if (updates.transform) {
          const mergedTransform = { ...el.transform, ...updates.transform };
          el.transform = el.type === 'falling-petals'
            ? clampFallingPetalsTransform(mergedTransform, cw, ch)
            : mergedTransform;
        }
        if (updates.style) {
          el.style = { ...el.style, ...updates.style };
        }
        if (updates.content) {
          if (typeof updates.content === 'object' && updates.content !== null && !Array.isArray(updates.content)) {
            const mergedContent = { ...(el.content || {}), ...updates.content };
            el.content = el.type === 'falling-petals'
              ? normalizeFallingPetalsConfig(mergedContent)
              : mergedContent;
          } else {
            el.content = updates.content;
          }
        }
        if (updates.dataBinding !== undefined) {
          el.dataBinding = updates.dataBinding;
        }
        if (updates.animation !== undefined) {
          if (updates.animation === null) {
            el.animation = undefined;
          } else {
            el.animation = { ...(el.animation || {}), ...updates.animation };
            if (updates.animation.entrance === null) delete (el.animation as any).entrance;
            if (updates.animation.permanent === null) delete (el.animation as any).permanent;
            if (updates.animation.exit === null) delete (el.animation as any).exit;
            if (updates.animation.specialEffect === null) delete (el.animation as any).specialEffect;
            if (!el.animation.entrance && !el.animation.permanent && !el.animation.exit && !el.animation.specialEffect) {
              el.animation = undefined;
            }
          }
        }
        if (updates.locked !== undefined) el.locked = updates.locked;
        if (updates.visible !== undefined) el.visible = updates.visible;
        if (updates.zIndex !== undefined) el.zIndex = updates.zIndex;
        if (updates.type !== undefined) el.type = updates.type;
        if (updates.parentGroup !== undefined) el.parentGroup = updates.parentGroup;

        draft.metadata.lastModified = Date.now();
      }, {
        recordHistory: options?.recordHistory,
        coalesceKey: options?.coalesceKey
      });
    },

    deleteElements: (ids) => {
      if (!ids || ids.length === 0) return;
      applyDocMutation((draft) => {
        draft.pages[0].elements = draft.pages[0].elements.filter(e => !ids.includes(e.id));
        syncElementZIndexes(draft.pages[0].elements);
        draft.metadata.lastModified = Date.now();
      });

      set(state => ({
        selectedElementIds: state.selectedElementIds.filter(id => !ids.includes(id))
      }));

      const s = get();
      pruneUnusedEditorImages(collectReferencedImageUrls(s.document, s.history));
    },

    duplicateElements: (ids) => {
      if (!ids || ids.length === 0) return;
      const newIds: string[] = [];

      applyDocMutation((draft) => {
        const elements = draft.pages[0].elements;
        const targetElements = elements.filter(e => ids.includes(e.id));
        if (targetElements.length === 0) return;

        const groupMap: Record<string, string> = {};

        targetElements.forEach((el) => {
          const newId = uuidv4();
          newIds.push(newId);

          let newGroup = el.parentGroup;
          if (el.parentGroup) {
            if (!groupMap[el.parentGroup]) {
              groupMap[el.parentGroup] = 'group_' + uuidv4();
            }
            newGroup = groupMap[el.parentGroup];
          }

          // Structural clone: keeps Base64 / SVG strings shared by reference in RAM
          const clone = cloneElementStructurally(el);
          clone.id = newId;
          clone.parentGroup = newGroup;
          clone.transform.x = (clone.transform.x || 0) + 20;
          clone.transform.y = (clone.transform.y || 0) + 20;
          if (clone.type === 'falling-petals') {
            const cw = draft.canvas.width || 800;
            const ch = draft.canvas.height || 1200;
            clone.transform = clampFallingPetalsTransform(clone.transform, cw, ch);
          }

          elements.push(clone);
        });

        syncElementZIndexes(elements);
        draft.metadata.lastModified = Date.now();
      });

      if (newIds.length > 0) {
        set({ selectedElementIds: newIds });
      }
    },

    groupElements: (ids) => {
      if (!ids || ids.length < 2) return;
      const newGroupId = 'group_' + uuidv4();
      applyDocMutation((draft) => {
        draft.pages[0].elements.forEach(el => {
          if (ids.includes(el.id)) {
            el.parentGroup = newGroupId;
          }
        });
        draft.metadata.lastModified = Date.now();
      });
    },

    ungroupElements: (ids) => {
      if (!ids || ids.length === 0) return;
      applyDocMutation((draft) => {
        const targetElements = draft.pages[0].elements.filter(e => ids.includes(e.id));
        const targetGroups = new Set(targetElements.map(e => e.parentGroup).filter(Boolean));

        draft.pages[0].elements.forEach(el => {
          if (ids.includes(el.id) || (el.parentGroup && targetGroups.has(el.parentGroup))) {
            el.parentGroup = undefined;
          }
        });
        draft.metadata.lastModified = Date.now();
      });
    },

    selectElements: (ids) => set({ selectedElementIds: ids }),

    setZoom: (zoom) => set({ zoom }),

    undo: () => {
      set((state) => {
        if (state.history.past.length === 0) return state;
        const past = [...state.history.past];
        const patch = past.pop();
        if (!patch) return state;

        const restoredDoc = applyHistoryPatch(state.document, patch, 'undo');
        return {
          document: restoredDoc,
          docVersion: state.docVersion + 1,
          history: {
            past,
            future: [patch, ...state.history.future]
          }
        };
      });
    },

    redo: () => {
      set((state) => {
        if (state.history.future.length === 0) return state;
        const future = [...state.history.future];
        const patch = future.shift();
        if (!patch) return state;

        const restoredDoc = applyHistoryPatch(state.document, patch, 'redo');
        return {
          document: restoredDoc,
          docVersion: state.docVersion + 1,
          history: {
            past: [...state.history.past, patch],
            future
          }
        };
      });
    },

    bringToFront: (id) => {
      applyDocMutation((draft) => {
        const elements = draft.pages[0].elements;
        const index = elements.findIndex(el => el.id === id);
        if (index > -1 && index < elements.length - 1) {
          const [el] = elements.splice(index, 1);
          elements.push(el);
          syncElementZIndexes(elements);
          draft.metadata.lastModified = Date.now();
        }
      });
    },

    sendToBack: (id) => {
      applyDocMutation((draft) => {
        const elements = draft.pages[0].elements;
        const index = elements.findIndex(el => el.id === id);
        if (index > 0) {
          const [el] = elements.splice(index, 1);
          elements.unshift(el);
          syncElementZIndexes(elements);
          draft.metadata.lastModified = Date.now();
        }
      });
    },

    bringForward: (id) => {
      applyDocMutation((draft) => {
        const elements = draft.pages[0].elements;
        const index = elements.findIndex(el => el.id === id);
        if (index > -1 && index < elements.length - 1) {
          const el = elements[index];
          elements[index] = elements[index + 1];
          elements[index + 1] = el;
          syncElementZIndexes(elements);
          draft.metadata.lastModified = Date.now();
        }
      });
    },

    sendBackward: (id) => {
      applyDocMutation((draft) => {
        const elements = draft.pages[0].elements;
        const index = elements.findIndex(el => el.id === id);
        if (index > 0) {
          const el = elements[index];
          elements[index] = elements[index - 1];
          elements[index - 1] = el;
          syncElementZIndexes(elements);
          draft.metadata.lastModified = Date.now();
        }
      });
    },

    reorderElement: (id, targetIndex) => {
      applyDocMutation((draft) => {
        const elements = draft.pages[0].elements;
        const currentIndex = elements.findIndex(el => el.id === id);
        if (currentIndex === -1 || targetIndex < 0 || targetIndex >= elements.length || currentIndex === targetIndex) return;
        const [el] = elements.splice(currentIndex, 1);
        elements.splice(targetIndex, 0, el);
        syncElementZIndexes(elements);
        draft.metadata.lastModified = Date.now();
      });
    },

    setTheme: (theme) => {
      applyDocMutation((draft) => {
        draft.theme = theme;
        draft.canvas.backgroundColor = theme.palette.background;
      });
      document.documentElement.style.setProperty('--wc-primary', theme.palette.primary);
      document.documentElement.style.setProperty('--wc-secondary', theme.palette.secondary);
      document.documentElement.style.setProperty('--wc-bg', theme.palette.background);
      document.documentElement.style.setProperty('--wc-text', theme.palette.text);
    },

    addCustomTheme: (theme) => {
      applyDocMutation((draft) => {
        if (!draft.customThemes) draft.customThemes = [];
        draft.customThemes.push(theme);
      }, { recordHistory: false });
    },

    updateCustomTheme: (id, theme) => {
      applyDocMutation((draft) => {
        if (!draft.customThemes) return;
        const index = draft.customThemes.findIndex((t: any) => t.id === id);
        if (index !== -1) {
          draft.customThemes[index] = theme;
          if (draft.theme.id === id) {
            draft.theme = theme;
            draft.canvas.backgroundColor = theme.palette.background;
          }
        }
      }, { recordHistory: false });
    },

    deleteCustomTheme: (id) => {
      applyDocMutation((draft) => {
        if (!draft.customThemes) return;
        draft.customThemes = draft.customThemes.filter((t: any) => t.id !== id);
        if (draft.theme.id === id) {
          draft.theme = predefinedThemes[0];
          draft.canvas.backgroundColor = predefinedThemes[0].palette.background;
        }
      }, { recordHistory: false });
    },

    applyThemeToExistingElements: (theme) => {
      applyDocMutation((draft) => {
        draft.pages[0].elements.forEach(el => {
          if (el.style.isDefaultStyle) {
            if (el.type === 'text') {
              el.style.fill = theme.palette.text;
              el.style.fontFamily = theme.typography.displayFont;
            } else if (el.type === 'svg-shape') {
              el.style.fill = theme.palette.primary;
            }
          }
        });
      });
    }
  };
});
