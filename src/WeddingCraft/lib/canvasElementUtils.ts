import { clampFallingPetalsTransform, normalizeFallingPetalsConfig } from './fallingPetalsEngine';

export function normalizeCanvasDocument(doc: any) {
  if (!doc) return doc;
  // Ensure document has required structure
  if (!doc.pages) doc.pages = [];
  if (!doc.canvas) doc.canvas = { width: 720, height: 980, backgroundColor: '#EBEBEB' };
  if (!doc.metadata) doc.metadata = { createdAt: Date.now(), lastModified: Date.now(), version: '1.0.0' };
  if (Array.isArray(doc.pages[0]?.elements)) {
    const cw = doc.canvas.width || 720;
    const ch = doc.canvas.height || 980;
    doc.pages[0].elements = doc.pages[0].elements.map((el: any, idx: number) =>
      normalizeCanvasElement(el, idx, cw, ch)
    );
  }
  return doc;
}

export function normalizeCanvasElement(el: any, index?: number, canvasWidth = 800, canvasHeight = 1200) {
  if (!el) return el;
  // Ensure element has required structure
  if (!el.id) el.id = `el_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  if (!el.transform) el.transform = { x: 0, y: 0, width: 100, height: 100, rotation: 0, scaleX: 1, scaleY: 1 };
  if (!el.style) el.style = {};
  if (!el.content) el.content = {};
  if (el.zIndex === undefined) el.zIndex = index !== undefined ? index + 1 : 1;
  if (el.visible === undefined) el.visible = true;
  if (el.locked === undefined) el.locked = false;
  if (el.type === 'falling-petals') {
    el.transform = clampFallingPetalsTransform(el.transform, canvasWidth, canvasHeight);
    el.content = normalizeFallingPetalsConfig(el.content);
  }
  return el;
}

export function isValidDraftDocument(doc: any) {
  if (!doc) return false;
  if (!doc.pages || !Array.isArray(doc.pages) || doc.pages.length === 0) return false;
  if (!doc.canvas) return false;
  if (!doc.pages[0].elements || !Array.isArray(doc.pages[0].elements)) return false;
  return true;
}

/**
 * Ensures image URLs are normalized to absolute URLs where appropriate.
 */
export function normalizeImageUrl(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }
  let cleanPath = trimmed.replace(/^(\.\/|\.\.\/)+/, '');
  if (cleanPath.includes('cpanel-backend/uploads/')) {
    cleanPath = cleanPath.replace(/.*cpanel-backend\/uploads\//, 'uploads/');
  }
  if (!cleanPath.startsWith('/')) {
    cleanPath = '/' + cleanPath;
  }
  const origin = (typeof window !== 'undefined' && window.location.origin) ? window.location.origin : 'https://www.casanovia.pe';
  if (origin.includes('localhost') || origin.includes('3000') || origin.includes('run.app')) {
    if (cleanPath.startsWith('/uploads/')) {
      return `https://www.casanovia.pe${cleanPath}`;
    }
  }
  return `${origin}${cleanPath}`;
}

/**
 * Ensures template names are unique by appending (1), (2), etc. if the name already exists.
 */
export function getUniqueTemplateName(
  candidateName: string,
  existingNames: string[],
  ignoreTemplateId?: string,
  existingTemplates?: any[]
): string {
  const trimmed = candidateName?.trim() || 'Plantilla Sin Nombre';

  const lowerExistingList: string[] = [];

  if (existingTemplates && ignoreTemplateId) {
    existingTemplates.forEach((t: any) => {
      if (t.id !== ignoreTemplateId && t.name) {
        lowerExistingList.push(t.name.trim().toLowerCase());
      }
    });
  } else {
    existingNames.forEach(n => {
      if (n) lowerExistingList.push(n.trim().toLowerCase());
    });
  }

  const existingSet = new Set(lowerExistingList);

  if (!existingSet.has(trimmed.toLowerCase())) {
    return trimmed;
  }

  // Clean base if it already ends with (Number) or Number
  let cleanBase = trimmed;
  const match = trimmed.match(/^(.*?)(?:\s*\(\d+\)|\s+\d+)$/);
  if (match && match[1].trim()) {
    cleanBase = match[1].trim();
  }

  let counter = 1;
  while (true) {
    const candidate = `${cleanBase} (${counter})`;
    if (!existingSet.has(candidate.toLowerCase())) {
      return candidate;
    }
    counter++;
  }
}

/**
 * Normalizes external Google Maps / Waze / web URLs so they open cleanly in a new tab.
 */
export function normalizeExternalMapsUrl(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|waze:\/\/|geo:|mailto:|tel:|#|\/)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Resolves the Google Maps / Waze link stored in "Sede de la Recepción & Fiesta" (receptionVenue).
 */
export function resolveReceptionMapsUrl(receptionVenue?: any, fallbackUrl?: string): string {
  const raw = (
    receptionVenue?.googleMapsUrl ||
    receptionVenue?.wazeUrl ||
    fallbackUrl ||
    ''
  ).trim();
  return normalizeExternalMapsUrl(raw);
}

/**
 * Determines whether a WeddingCraft element represents the "Ubicación" action button
 * (including newly inserted buttons, legacy #event-details-section buttons, and standalone UBICACIÓN labels).
 */
export function isReceptionLocationElement(el: any): boolean {
  if (!el) return false;
  const type = el.type;
  const content = el.content || {};
  const actionType = content.actionType;
  const linkUrl = (content.linkUrl || '').trim();
  const rawText = (content.text || '').toString().trim();
  const normalizedText = rawText
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (content.locationSource === 'receptionVenue' || actionType === 'reception-maps') {
    return true;
  }

  if (type === 'interactive-button') {
    if (linkUrl === '#event-details-section') {
      return true;
    }
    if (
      actionType !== 'copy-link' &&
      actionType !== 'rsvp' &&
      (!linkUrl || linkUrl.startsWith('#')) &&
      /ubica|como\s*llegar|ver\s*mapa|google\s*maps|waze/.test(normalizedText)
    ) {
      return true;
    }
  }

  if (
    type === 'text' &&
    /^(?:📍\s*)?(?:ubicacion|ver\s+ubicacion|como\s+llegar|ver\s+mapa)$/.test(normalizedText)
  ) {
    return true;
  }

  return false;
}

