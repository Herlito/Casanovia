import { useState, useEffect, useRef } from 'react';
import { WeddingDesignDocument } from '../WeddingCraft/types';
import { useEditorStore } from '../WeddingCraft/store/useEditorStore';
import { createDefaultWebInvitationDocument, reflowCanvasElements } from '../WeddingCraft/lib/defaultWebTemplate';
import { RESTORED_MASTER_TEMPLATES } from '../WeddingCraft/data/masterTemplates';
import { parseDateSafe, formatSpanishDateLong } from '../lib/dateUtils';
import { normalizeImageUrl } from '../lib/imageUtils';
import { loadDocumentFonts } from '../WeddingCraft/lib/fontLoader';
import publishedDesignsData from '../data/publishedDesignsData.json';
import { normalizeToCanonicalSlug } from '../lib/slugUtils';
export { normalizeToCanonicalSlug };

// Dynamic in-memory registry initialized from static bundle for 0ms synchronous access
const RUNTIME_PUBLISHED_DESIGNS: Record<string, WeddingDesignDocument> = {
  ...(publishedDesignsData as Record<string, any>)
};

export function registerPublishedDesignInMemory(eventId: string, doc: WeddingDesignDocument) {
  if (!eventId || !doc) return;
  const canonicalSlug = normalizeToCanonicalSlug(eventId);
  const alias = canonicalSlug.replace(/^\d{4}-/, '');

  RUNTIME_PUBLISHED_DESIGNS[canonicalSlug] = doc;
  if (alias && alias !== canonicalSlug) {
    RUNTIME_PUBLISHED_DESIGNS[alias] = doc;
  }
}

/**
 * Loads dynamic Google Fonts into document.head so custom typography
 * selected in the WeddingCraft editor renders identically on the guest page.
 */

function withTimeout<T>(promise: Promise<T>, ms = 6000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Timeout after ' + ms + 'ms')), ms))
  ]);
}

function extractAllImageUrls(doc: WeddingDesignDocument | null): string[] {
  if (!doc) return [];
  const urls: string[] = [];
  if (doc.canvas?.backgroundImage) urls.push(doc.canvas.backgroundImage);
  if ((doc.canvas as any)?.webBackgroundImage) urls.push((doc.canvas as any).webBackgroundImage);
  const elements = doc.pages?.[0]?.elements || [];
  for (const el of elements) {
    if (el.content?.src) urls.push(el.content.src);
    if (el.content?.imageSrc) urls.push(el.content.imageSrc);
    if (el.content?.avatarUrl) urls.push(el.content.avatarUrl);
    if (el.content?.photoUrl) urls.push(el.content.photoUrl);
    if (el.content?.qrCodeUrl) urls.push(el.content.qrCodeUrl);
    if (el.content?.bgImage) urls.push(el.content.bgImage);
  }
  return urls;
}

function preloadAllDocumentImages(doc: WeddingDesignDocument | null): Promise<void> {
  const urls = extractAllImageUrls(doc);
  const validUrls = urls
    .filter(u => u && typeof u === 'string' && u.trim().length > 0 && !u.startsWith('data:image/'))
    .map(u => normalizeImageUrl(u));

  if (validUrls.length === 0) return Promise.resolve();

  const promises = validUrls.map((url) => {
    return new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = url;
    });
  });

  return Promise.race([
    Promise.all(promises).then(() => {}),
    new Promise<void>((resolve) => setTimeout(resolve, 2500))
  ]);
}

function injectGoogleFonts(documentData: WeddingDesignDocument | null) {
  if (!documentData || typeof window === 'undefined') return;
  loadDocumentFonts(documentData);
}

export interface SyncFallbackOptions {
  eventId?: string;
  coupleNames?: [string, string] | string[];
  eventDate?: string;
  venueName?: string;
  venueAddress?: string;
  romanticQuote?: string;
  ceremonyVenue?: any;
  receptionVenue?: any;
  hasReligiousCeremony?: boolean;
  dressCodeStyle?: string;
  dressCodeDescription?: string;
  suggestedColors?: Array<{ name: string; hex: string }>;
  sampleWishes?: Array<{ author: string; message: string; protocolRoleTitle?: string }>;
  publishedDesign?: any;
}

/**
 * Sanitizes and ensures consistent canvas sizing, backgrounds, and binds live configuration
 * data (such as eventDate, coupleNames, venue) without clobbering custom styling or text.
 *
 * CRITICAL: If the document was already published (has publishedAt timestamp), do NOT apply
 * data bindings because they were already baked during publication. This ensures 100% parity
 * between published elements and guest web display.
 */
function sanitizeDesignDocument(parsed: any, liveSettings?: SyncFallbackOptions): WeddingDesignDocument | null {
  if (!parsed) return null;
  if (!parsed.pages?.[0]?.elements && Array.isArray(parsed.elements) && parsed.elements.length > 0) {
    parsed = {
      ...parsed,
      pages: [{ id: 'page-1', name: 'Portada', elements: parsed.elements }]
    };
  }
  if (!parsed.pages?.[0]?.elements) return null;
  const docCopy = JSON.parse(JSON.stringify(parsed));

  // CRITICAL: Check if document was already published (has publishedAt timestamp)
  // If published, data bindings were already baked, so skip dynamic binding to ensure parity
  const isPublishedDocument = Boolean(docCopy.metadata?.publishedAt);

  // Adapt canvas width if it was old mobile 375 and needs responsive reflow to standard 720
  if (docCopy.canvas) {
    if (docCopy.canvas.width === 375) {
      docCopy.canvas.width = 720;
      if (docCopy.pages?.[0]?.elements) {
        docCopy.pages[0].elements = reflowCanvasElements(docCopy.pages[0].elements, 720, 375);
      }
    }
  }

  // Only bind live configuration if:
  // 1. Document is NOT published (not baked yet)
  // 2. Element explicitly defines a dataBinding field
  // 3. Element is not marked as custom
  if (!isPublishedDocument && liveSettings) {
    const rawVenue = liveSettings?.receptionVenue?.name?.trim() || (liveSettings?.venueName && liveSettings.venueName.trim().toLowerCase() !== 'lugar' ? liveSettings.venueName.trim() : '') || liveSettings?.ceremonyVenue?.name?.trim() || liveSettings?.venueName;
    const effectiveVenue = (rawVenue && rawVenue.trim().toLowerCase() !== 'lugar') ? rawVenue.trim() : '';

    if (docCopy.pages?.[0]?.elements) {
      const eventDate = liveSettings?.eventDate;
      const coupleNames = liveSettings?.coupleNames;
      const romanticQuote = liveSettings?.romanticQuote;
      const formattedDate = eventDate ? formatSpanishDateLong(eventDate) : null;
      const targetIsoDate = eventDate ? parseDateSafe(eventDate).toISOString() : null;

      docCopy.pages[0].elements = docCopy.pages[0].elements.map((el: any) => {
        // 1. Explicit Event Date Binding
        if (formattedDate && el.dataBinding?.field === 'eventDate' && !el.content?.isCustomText) {
          return {
            ...el,
            content: { ...el.content, text: formattedDate }
          };
        }

        // 2. Countdown Widget Target Date Binding (keeps countdown synchronized with wedding date)
        if (el.type === 'countdown-widget' && targetIsoDate) {
          return {
            ...el,
            content: {
              ...el.content,
              targetDate: targetIsoDate
            }
          };
        }

        // 3. Couple Names Binding ONLY if explicitly bound
        if (coupleNames && coupleNames.length >= 2 && coupleNames[0] && coupleNames[1] && el.dataBinding?.field === 'coupleNames' && !el.content?.isCustomText) {
          return {
            ...el,
            content: { ...el.content, text: `${coupleNames[0]} & ${coupleNames[1]}` }
          };
        }

        // 4. Venue Name Binding (only if effectiveVenue is provided and element is bound or placeholder 'lugar')
        const isLugarText = el.type === 'text' && (el.content?.text || '').trim().toLowerCase() === 'lugar';
        if (((el.dataBinding?.field === 'venueName' && !el.content?.isCustomText) || isLugarText) && effectiveVenue) {
          return {
            ...el,
            content: { ...el.content, text: effectiveVenue },
            dataBinding: { field: 'venueName' }
          };
        }

        // 5. Romantic Quote Binding
        if (romanticQuote && el.dataBinding?.field === 'romanticQuote' && !el.content?.isCustomText) {
          return {
            ...el,
            content: { ...el.content, text: `"${romanticQuote}"` }
          };
        }

        // 6. Couple Contacts Card Binding
        if (el.type === 'couple-quote-contacts-card') {
          const updatedContent = { ...el.content };
          if (formattedDate && !updatedContent.weddingDate) updatedContent.weddingDate = formattedDate;
          if (coupleNames && coupleNames.length >= 2 && !updatedContent.coupleNames) updatedContent.coupleNames = `${coupleNames[0]} & ${coupleNames[1]}`;
          if (romanticQuote && !updatedContent.quote) updatedContent.quote = romanticQuote;
          return {
            ...el,
            content: updatedContent
          };
        }

        return el;
      });
    }
  }

  return docCopy;
}

import { clampFallingPetalsTransform, normalizeFallingPetalsConfig } from '../WeddingCraft/lib/fallingPetalsEngine';

/**
 * Helper to compute the richness/quality score of a design document.
 * A custom design with floral images, photos, customized layouts has higher priority than an auto-generated fallback.
 */
function getDocumentQualityScore(doc: any): number {
  if (!doc) return 0;
  const page = doc.pages?.[0];
  const elements = page?.elements || doc.elements || [];
  if (!elements.length) return 0;
  let score = elements.length * 10;
  for (const el of elements) {
    if (el.type === 'image' && (el.content?.src || el.content?.url)) score += 50;
    if (el.type === 'image-frame') score += 50;
    if (el.type === 'falling-petals') score += 80;
    if (el.type === 'svg-shape') score += 20;
    if (el.style?.fontFamily && el.style.fontFamily !== 'Montserrat' && el.style.fontFamily !== 'Arial' && el.style.fontFamily !== 'sans-serif') score += 20;
    if (el.type === 'interactive-button') score += 10;
    if (el.animation && (
      (el.animation.entrance && el.animation.entrance.type && el.animation.entrance.type !== 'none') ||
      (el.animation.permanent && el.animation.permanent.type && el.animation.permanent.type !== 'none') ||
      (el.animation.specialEffect && el.animation.specialEffect !== 'none')
    )) {
      score += 100;
    }
  }
  return score;
}

/**
 * Reactive bridge hook connecting the visual WeddingCraft Editor canvas state
 * directly with the Casanovia Guest Web DOM, ensuring 100% visual parity
 * between the visual editor and "Web Invitados".
 */
export function findSynchronousPublishedDesign(eventId?: string, fallbackData?: SyncFallbackOptions): WeddingDesignDocument | null {
  if (!eventId || typeof window === 'undefined') return null;

  // 1. Check live in-memory editor store first (highest priority if editor is actively open)
  const activeStore = useEditorStore.getState();
  if (activeStore.eventData?.eventId === eventId && activeStore.document?.pages?.[0]?.elements?.length) {
    console.log('[findSynchronousPublishedDesign] Found in active editor store');
    const sanitized = sanitizeDesignDocument(activeStore.document, fallbackData);
    if (sanitized) return sanitized;
  }

  const canonicalSlug = normalizeToCanonicalSlug(eventId);

  // 2. Collect all available design candidates and pick the highest quality/newest candidate
  const candidates: Array<{ doc: any; timestamp: number; score: number; source: string }> = [];

  // Candidate A: Explicit publishedDesign passed in fallbackData / active wedding object
  if (fallbackData?.publishedDesign?.pages?.[0]?.elements?.length || fallbackData?.publishedDesign?.elements?.length) {
    const doc = fallbackData.publishedDesign;
    const ts = doc.metadata?.lastModified || (doc.metadata as any)?.publishedAt || 1;
    const score = getDocumentQualityScore(doc);
    candidates.push({ doc, timestamp: ts, score, source: 'fallbackData.publishedDesign' });
  }

  // Candidate B: RUNTIME_PUBLISHED_DESIGNS in-memory registry
  if (RUNTIME_PUBLISHED_DESIGNS[canonicalSlug]?.pages?.[0]?.elements?.length) {
    const doc = RUNTIME_PUBLISHED_DESIGNS[canonicalSlug];
    const ts = doc.metadata?.lastModified || (doc.metadata as any)?.publishedAt || 1;
    const score = getDocumentQualityScore(doc);
    candidates.push({ doc, timestamp: ts, score, source: 'RUNTIME_PUBLISHED_DESIGNS' });
  }

  // Candidate C: Static embedded published registry (publishedDesignsData.json)
  const pubRegistry = publishedDesignsData as Record<string, any>;
  if (pubRegistry[canonicalSlug]?.pages?.[0]?.elements?.length) {
    const doc = pubRegistry[canonicalSlug];
    const ts = doc.metadata?.lastModified || (doc.metadata as any)?.publishedAt || 1;
    const score = getDocumentQualityScore(doc);
    candidates.push({ doc, timestamp: ts, score, source: 'publishedDesignsData.json' });
  }

  // Pick candidate with highest score (and timestamp as tie-breaker)
  if (candidates.length > 0) {
    candidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.timestamp - a.timestamp;
    });
    console.log('[findSynchronousPublishedDesign] Found candidates for', canonicalSlug, candidates.map(c => ({ source: c.source, score: c.score, timestamp: c.timestamp })));
    const best = candidates[0];
    const sanitized = sanitizeDesignDocument(best.doc, fallbackData);
    if (sanitized) return sanitized;
  }

  // 7. Check RESTORED_MASTER_TEMPLATES for legacy matches if parentEventId matches
  const masterMatch = RESTORED_MASTER_TEMPLATES.find(
    (t) =>
      t.document?.parentEventId === canonicalSlug ||
      t.id === `template-${canonicalSlug}`
  );
  if (masterMatch?.document) {
    console.log('[findSynchronousPublishedDesign] Found in RESTORED_MASTER_TEMPLATES');
    const parsed = sanitizeDesignDocument(masterMatch.document, fallbackData);
    if (parsed) return parsed;
  }

  console.warn('[findSynchronousPublishedDesign] Design NOT found for:', eventId, 'canonical:', canonicalSlug);
  return null;
}

/**
 * Reactive bridge hook connecting the visual WeddingCraft Editor canvas state
 * directly with the Casanovia Guest Web DOM, ensuring 100% visual parity.
 */
export function useSyncedInvitationDesign(eventId?: string, fallbackData?: SyncFallbackOptions) {
  const [syncedDoc, setSyncedDoc] = useState<WeddingDesignDocument | null>(null);
  const [hasCustomDesign, setHasCustomDesign] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const currentDocRef = useRef<WeddingDesignDocument | null>(null);
  const lastAppliedJsonRef = useRef<string>('');

  useEffect(() => {
    currentDocRef.current = syncedDoc;
    if (syncedDoc) {
      loadDocumentFonts(syncedDoc);
    }
  }, [syncedDoc]);

  useEffect(() => {
    if (!eventId) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    // Helper to safely apply a candidate design, inject typography, and preload all images asynchronously
    const safelyApplyDesign = async (candidate: any, forceUpdate?: boolean) => {
      if (!candidate || !isMounted) return false;
      const sanitized = sanitizeDesignDocument(candidate, fallbackData);
      if (!sanitized || !sanitized.pages?.[0]?.elements?.length) return false;

      // Quick serialization check to avoid infinite re-renders or heavy DOM churn
      const candidateJson = JSON.stringify({ canvas: sanitized.canvas, elements: sanitized.pages[0].elements });
      if (!forceUpdate && candidateJson === lastAppliedJsonRef.current) {
        return true;
      }

      lastAppliedJsonRef.current = candidateJson;
      setSyncedDoc(sanitized);
      currentDocRef.current = sanitized;
      setHasCustomDesign(true);
      injectGoogleFonts(sanitized);
      // Asynchronously preload images in background without blocking paint
      preloadAllDocumentImages(sanitized).catch(() => {});
      return true;
    };

    // Apply synchronous candidate immediately for 0ms render
    const syncDoc = findSynchronousPublishedDesign(eventId, fallbackData);
    if (syncDoc) {
      setSyncedDoc(syncDoc);
      currentDocRef.current = syncDoc;
      setHasCustomDesign(true);
      injectGoogleFonts(syncDoc);
    }

    const loadDesignFromServer = async () => {
      try {
        // Strict normalization to canonical slug (e.g. 1212-pamelajesus)
        const canonicalSlug = normalizeToCanonicalSlug(eventId);

        const staticBase = '';

        // 1. Primary source: static published JSON snapshot on server
        const staticUrl = `${staticBase}/published_invitations/${encodeURIComponent(canonicalSlug)}.json`;
        let loadedDoc: any = null;

        try {
          const res = await withTimeout(fetch(staticUrl), 8000);
          if (res && res.ok) {
            const data = await res.json().catch(() => null);
            loadedDoc = data?.design?.document || data?.design?.document_json || data?.document || data;
          }
        } catch (err) {
          console.info('[useSyncedInvitationDesign] Static snapshot fetch error, trying API endpoint:', err);
        }

        // 2. Secondary source: Server API endpoint on casanovia.pe
        if (!loadedDoc) {
          try {
            const apiUrl = `${staticBase}/api/weddingcraft.php?wedding_id=${encodeURIComponent(canonicalSlug)}&published=1`;
            const apiRes = await withTimeout(fetch(apiUrl), 8000);
            if (apiRes && apiRes.ok) {
              const apiData = await apiRes.json().catch(() => null);
              if (apiData?.success && apiData?.design) {
                loadedDoc = apiData.design.document || apiData.design.document_json || apiData.design;
              }
            }
          } catch (apiErr) {
            console.warn('[useSyncedInvitationDesign] Server API fetch error:', apiErr);
          }
        }

        if (loadedDoc && (loadedDoc.pages?.[0]?.elements?.length || loadedDoc.elements?.length) && isMounted) {
          const currentScore = getDocumentQualityScore(currentDocRef.current);
          const loadedScore = getDocumentQualityScore(loadedDoc);

          if (currentDocRef.current && currentScore > loadedScore) {
            console.log('[useSyncedInvitationDesign] Local design has higher quality score/animations than server snapshot. Keeping local version.', { currentScore, loadedScore });
            setIsLoading(false);
            return;
          }

          console.log('[useSyncedInvitationDesign] Loaded published design strictly from server:', canonicalSlug);
          if (await safelyApplyDesign(loadedDoc, true)) {
            setIsLoading(false);
            return;
          }
        }

        // If no published snapshot found on server
        if (isMounted) {
          console.warn('[useSyncedInvitationDesign] No published snapshot found on server for:', canonicalSlug);
          if (!currentDocRef.current) {
            setSyncedDoc(null);
            setHasCustomDesign(false);
          }
        }
      } catch (serverErr) {
        console.warn('[useSyncedInvitationDesign] Server snapshot fetch error:', serverErr);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadDesignFromServer();

    // Listen for instant broadcast events dispatched by the editor on publish or draft save
    const handleBroadcast = (e: Event) => {
      const customEvent = e as CustomEvent<{ eventId: string; document: WeddingDesignDocument }>;
      if (!customEvent.detail?.document || !eventId) return;

      const targetCanonical = normalizeToCanonicalSlug(eventId);
      const detailCanonical = normalizeToCanonicalSlug(customEvent.detail.eventId);

      if (detailCanonical === targetCanonical) {
        safelyApplyDesign(customEvent.detail.document, true);
      }
    };

    window.addEventListener('weddingcraft_design_updated', handleBroadcast);

    // Subscribe to real-time changes in useEditorStore if actively editing this wedding
    const unsubStore = useEditorStore.subscribe((state) => {
      if (state.eventData?.eventId === eventId && state.document?.pages?.[0]?.elements) {
        safelyApplyDesign(state.document, true);
      }
    });

    return () => {
      isMounted = false;
      window.removeEventListener('weddingcraft_design_updated', handleBroadcast);
      unsubStore();
    };
  }, [eventId]);

  return {
    document: syncedDoc,
    hasCustomDesign: Boolean(syncedDoc),
    isLiveEditing: useEditorStore.getState().eventData?.eventId === eventId,
    isLoading
  };
}
