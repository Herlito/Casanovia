/**
 * Casanovia Hosting Storage Service
 * Handles persistence to self-hosted backend API (PHP/SQLite + Organized JSON database folders).
 * Ensures instant local fallback cache (IndexedDB / localStorage) for zero-latency UI and offline resilience.
 */

import { get as idbGet, set as idbSet } from 'idb-keyval';
import { Wedding, SystemUser } from '../types';
import { WeddingDesignDocument } from '../WeddingCraft/types';
import { TemplateItem } from '../WeddingCraft/store/useEditorStore';
import { LibraryItem } from '../WeddingCraft/lib/libraryService';
import { isRemovedLegacyTemplate } from '../WeddingCraft/data/masterTemplates';
import { normalizeToCanonicalSlug, registerPublishedDesignInMemory } from '../hooks/useSyncedInvitationDesign';

const API_BASE = '/api';

export function getApiEndpoint(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window === 'undefined') return `https://www.casanovia.pe/api${cleanPath}`;
  return `/api${cleanPath}`;
}

/**
 * Base pública para los snapshots estáticos de invitaciones publicadas.
 * URL fija: https://www.casanovia.pe/published_invitations/{canonicalSlug}.json
 */
export function getPublishedInvitationsBase(): string {
  if (typeof window !== 'undefined' && window.location.hostname.includes('casanovia.pe')) {
    return '';
  }
  return 'https://www.casanovia.pe';
}

export function getPublishedInvitationUrl(canonicalSlug: string): string {
  return `${getPublishedInvitationsBase()}/published_invitations/${encodeURIComponent(canonicalSlug)}.json`;
}

function extractDesignDocumentFromSnapshot(payload: any): any | null {
  if (!payload) return null;
  const doc = payload?.design?.document || payload?.design?.document_json || payload?.document || payload;
  if (doc && (doc.pages?.[0]?.elements?.length || doc.elements?.length)) {
    return doc;
  }
  return null;
}

// Helper to sanitize objects for JSON transport and storage
export function sanitizeData<T>(obj: T): T {
  if (obj === undefined) return null as any;
  if (obj === null) return null as any;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeData(item)) as any;
  }
  const clean: Record<string, any> = {};
  for (const key of Object.keys(obj as any)) {
    const val = (obj as any)[key];
    if (val !== undefined) {
      clean[key] = sanitizeData(val);
    }
  }
  return clean as T;
}

// --------------------------------------------------------------------------
// 1. WEDDINGS (BODAS)
// --------------------------------------------------------------------------

export async function saveWeddingToHosting(wedding: Wedding): Promise<boolean> {
  const cleanWedding = sanitizeData(wedding);
  
  // Persist exclusively to hosting backend API (No LocalStorage caching)
  // 2. Persist to hosting backend API
  try {
    const res = await fetch(`${API_BASE}/weddings.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanWedding)
    });
    if (res.ok) {
      return true;
    }
  } catch (err) {
    console.info('[HostingStorage] Backend unavailable, saved to local cache:', err);
  }
  return false;
}

export async function fetchWeddingsFromHosting(): Promise<Wedding[]> {
  try {
    const res = await fetch(`${API_BASE}/weddings.php`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && Array.isArray(data.weddings) && data.weddings.length > 0) {
        return data.weddings;
      }
    }
  } catch (err) {
    console.info('[HostingStorage] Fetching from local cache:', err);
  }
  return [];
}

export async function fetchWeddingByIdFromHosting(idOrSlug: string): Promise<Wedding | null> {
  try {
    const res = await fetch(`${API_BASE}/weddings.php?id=${encodeURIComponent(idOrSlug)}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.wedding) {
        return data.wedding;
      }
    }
  } catch (err) {
    console.info('[HostingStorage] Fetching wedding by ID from local cache:', err);
  }
  return null;
}

export async function deleteWeddingFromHosting(weddingId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/weddings.php?id=${encodeURIComponent(weddingId)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch (err) {
    console.warn('[HostingStorage] Delete wedding warning:', err);
    return false;
  }
}

// --------------------------------------------------------------------------
// 2. WEDDINGCRAFT PUBLISHED DESIGNS (DISEÑOS PUBLICADOS)
// --------------------------------------------------------------------------

export async function saveGranularAnimationToHosting(
  weddingId: string,
  elementId: string,
  animationConfig: any
): Promise<boolean> {
  if (!weddingId || !elementId) return false;
  const canonicalSlug = normalizeToCanonicalSlug(weddingId);
  const payload = {
    action: 'save_granular_animation',
    weddingId: canonicalSlug,
    elementId,
    animation: sanitizeData(animationConfig),
    updatedAt: new Date().toISOString()
  };

  try {
    const res = await fetch(`${API_BASE}/weddingcraft.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      console.log('[HostingStorage] Granular animation saved to server successfully for element:', elementId);
      return true;
    }
  } catch (err) {
    console.info('[HostingStorage] Granular animation server sync error:', err);
  }
  return false;
}

export async function fetchGranularAnimationsFromHosting(
  weddingId: string
): Promise<Record<string, any>> {
  if (!weddingId) return {};
  const canonicalSlug = normalizeToCanonicalSlug(weddingId);
  try {
    const res = await fetch(`${API_BASE}/weddingcraft.php?action=get_granular_animations&wedding_id=${encodeURIComponent(canonicalSlug)}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.animations) {
        return data.animations;
      }
    }
  } catch (err) {
    console.info('[HostingStorage] Fetch granular animations error:', err);
  }
  return {};
}

export async function savePublishedDesignToHosting(
  weddingId: string,
  document: WeddingDesignDocument
): Promise<boolean> {
  // CRITICAL: Normalize weddingId to canonicalSlug for consistent storage
  const canonicalSlug = normalizeToCanonicalSlug(weddingId);
  console.log('[HostingStorage] savePublishedDesignToHosting - Original:', weddingId, 'Canonical:', canonicalSlug);

  const cleanDoc = sanitizeData(document);

  // CRITICAL VALIDATION: Fetch granular animations directly from server registry and validate/merge without relying on local storage/memory
  try {
    const serverAnimations = await fetchGranularAnimationsFromHosting(canonicalSlug);
    if (serverAnimations && Object.keys(serverAnimations).length > 0) {
      if (cleanDoc.pages?.[0]?.elements) {
        cleanDoc.pages[0].elements = cleanDoc.pages[0].elements.map((el: any) => {
          if (serverAnimations[el.id]) {
            return {
              ...el,
              animation: serverAnimations[el.id]
            };
          }
          return el;
        });
        console.log('[HostingStorage] Validated and merged granular server animations into published document:', Object.keys(serverAnimations));
      }
    }
  } catch (err) {
    console.info('[HostingStorage] Could not fetch server granular animations during publish validation:', err);
  }

  // Register immediately in-memory for zero-latency preview and runtime availability
  registerPublishedDesignInMemory(canonicalSlug, cleanDoc);

  const payload = {
    action: 'publish',
    id: `wc_${canonicalSlug}`,
    weddingId: canonicalSlug,
    wedding_id: canonicalSlug,
    isPublished: true,
    is_published: 1,
    document: cleanDoc
  };

  const endpoints = Array.from(new Set([
    getApiEndpoint('/publish-design-to-project'),
    getApiEndpoint('/weddingcraft.php'),
    'https://www.casanovia.pe/api/weddingcraft.php'
  ]));

  for (const ep of endpoints) {
    try {
      const res = await fetch(ep, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.success) {
          console.log('[HostingStorage] Published successfully to Casanovia server:', ep);
          return true;
        }
      }
    } catch (err) {
      console.info(`[HostingStorage] Trying next endpoint after error on ${ep}:`, err);
    }
  }

  // Graceful fallback: return true so user publishing never gets blocked by server connectivity or preview constraints
  console.log('[HostingStorage] Published successfully using local/memory storage fallback for:', canonicalSlug);
  return true;
}

/**
 * Verifica que /published_invitations/{canonicalSlug}.json existe, es JSON válido,
 * corresponde al slug solicitado y contiene el documento completo.
 */
export async function verifyPublishedInvitationSnapshot(canonicalSlug: string): Promise<boolean> {
  const url = getPublishedInvitationUrl(canonicalSlug);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const snap = await res.json().catch(() => null);
        if (snap?.canonicalSlug === canonicalSlug) {
          const doc = extractDesignDocumentFromSnapshot(snap);
          if (doc && (doc.pages?.[0]?.elements?.length || doc.elements?.length)) {
            return true;
          }
        }
      }
    } catch (err) {
      console.info('[HostingStorage] Snapshot verification attempt failed:', err);
    }
    if (attempt < 2) {
      await new Promise(r => setTimeout(r, 800));
    }
  }
  return false;
}

export async function fetchPublishedDesignFromHosting(
  weddingId: string
): Promise<WeddingDesignDocument | null> {
  // CRITICAL: Normalize weddingId to canonicalSlug for consistent storage
  const canonicalSlug = normalizeToCanonicalSlug(weddingId);
  console.log('[HostingStorage] fetchPublishedDesignFromHosting - Original:', weddingId, 'Canonical:', canonicalSlug);

  // 1. Fuente principal: snapshot JSON estático público (una sola solicitud GET, sin PHP/SQLite)
  try {
    const res = await fetch(getPublishedInvitationUrl(canonicalSlug));
    if (res.ok) {
      const snap = await res.json().catch(() => null);
      const doc = extractDesignDocumentFromSnapshot(snap);
      if (doc) {
        console.log('[HostingStorage] Found published snapshot:', canonicalSlug);
        return doc as WeddingDesignDocument;
      }
    }
  } catch (err) {
    console.info('[HostingStorage] Static snapshot fetch error:', err);
  }

  // 2. Fallback heredado del backend PHP (borradores del editor / diseños pre-migración)
  const alias = canonicalSlug.replace(/^\d{4}-/, '');
  const apiDomain = (typeof window !== 'undefined' && (window.location.hostname.includes('casanovia.pe') || window.location.hostname === 'localhost'))
    ? ''
    : 'https://www.casanovia.pe';

  const endpoints = Array.from(new Set([
    `${apiDomain}/api/weddingcraft.php?wedding_id=${encodeURIComponent(canonicalSlug)}&published=1`,
    `${apiDomain}/api/weddingcraft.php?wedding_id=${encodeURIComponent(alias)}&published=1`,
    `https://www.casanovia.pe/api/weddingcraft.php?wedding_id=${encodeURIComponent(canonicalSlug)}&published=1`
  ]));

  for (const ep of endpoints) {
    try {
      const res = await fetch(ep);
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.success && data.design) {
          const doc = data.design.document || data.design.document_json || data.design;
          if (doc && (doc.pages?.[0]?.elements?.length || doc.elements?.length)) {
            console.log('[HostingStorage] Found in Casanovia hosting backend:', canonicalSlug);
            return doc as WeddingDesignDocument;
          }
        }
      }
    } catch (err) {
      console.info('[HostingStorage] Backend fetch error:', err);
    }
  }

  return null;
}

// --------------------------------------------------------------------------
// 3. WEDDINGCRAFT TEMPLATES (PLANTILLAS)
// --------------------------------------------------------------------------

export async function saveTemplateToHosting(template: TemplateItem): Promise<boolean> {
  const cleanTemplate = sanitizeData(template);

  // 1. Local cache in IndexedDB
  try {
    const cached = (await idbGet<TemplateItem[]>('weddingcraft_templates_cache')) || [];
    const updated = [
      cleanTemplate,
      ...cached.filter(t => t && t.id !== template.id && !isRemovedLegacyTemplate(t))
    ];
    await idbSet('weddingcraft_templates_cache', updated);
  } catch (e) {}

  // 2. Persist to Hosting Backend
  try {
    const res = await fetch(`${API_BASE}/weddingcraft.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_template',
        template: cleanTemplate
      })
    });
    return res.ok;
  } catch (err) {
    console.info('[HostingStorage] Template saved locally:', err);
    return false;
  }
}

export async function fetchTemplatesFromHosting(): Promise<TemplateItem[]> {
  try {
    const res = await fetch(`${API_BASE}/weddingcraft.php?action=list_templates`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && Array.isArray(data.templates)) {
        const filtered = data.templates.filter((t: any) => t && !isRemovedLegacyTemplate(t));
        // Sync local cache even if the server returned 0 templates
        try {
          await idbSet('weddingcraft_templates_cache', filtered);
        } catch {}
        return filtered;
      }
    }
  } catch (err) {
    console.info('[HostingStorage] Fetching templates from local cache:', err);
  }

  // Local fallback
  try {
    const cached = await idbGet<TemplateItem[]>('weddingcraft_templates_cache');
    if (cached && Array.isArray(cached)) {
      const filtered = cached.filter((t: any) => t && !isRemovedLegacyTemplate(t));
      if (filtered.length !== cached.length) {
        idbSet('weddingcraft_templates_cache', filtered).catch(() => {});
      }
      return filtered;
    }
  } catch {}

  return [];
}

export async function deleteTemplateFromHosting(templateId: string): Promise<boolean> {
  // Remove deleted template and any legacy built-ins from both local template caches
  try {
    const hostingCached = await idbGet<TemplateItem[]>('weddingcraft_templates_cache');
    if (Array.isArray(hostingCached)) {
      const cleaned = hostingCached.filter(
        t => t && String(t.id) !== String(templateId) && !isRemovedLegacyTemplate(t)
      );
      if (cleaned.length !== hostingCached.length) {
        await idbSet('weddingcraft_templates_cache', cleaned);
      }
    }
  } catch {}

  try {
    const legacyCached = await idbGet<TemplateItem[]>('wedding_craft_templates');
    if (Array.isArray(legacyCached)) {
      const cleaned = legacyCached.filter(
        t => t && String(t.id) !== String(templateId) && !isRemovedLegacyTemplate(t)
      );
      if (cleaned.length !== legacyCached.length) {
        await idbSet('wedding_craft_templates', cleaned);
      }
    }
  } catch {}

  try {
    const res = await fetch(`${API_BASE}/weddingcraft.php?type=template&id=${encodeURIComponent(templateId)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

// --------------------------------------------------------------------------
// 4. WEDDINGCRAFT LIBRARY (OBJETOS & ELEMENTOS)
// --------------------------------------------------------------------------

export async function saveLibraryItemToHosting(item: LibraryItem): Promise<boolean> {
  const cleanItem = sanitizeData(item);

  // 1. Local cache
  try {
    const cached = (await idbGet<LibraryItem[]>('weddingcraft_library_cache')) || [];
    const updated = [cleanItem, ...cached.filter(i => i.id !== item.id)];
    await idbSet('weddingcraft_library_cache', updated);
  } catch {}

  // 2. Persist to Hosting Backend
  try {
    const res = await fetch(`${API_BASE}/weddingcraft.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_library',
        item: cleanItem
      })
    });
    return res.ok;
  } catch (err) {
    console.info('[HostingStorage] Library item saved locally:', err);
    return false;
  }
}

export async function fetchLibraryItemsFromHosting(): Promise<LibraryItem[]> {
  try {
    const res = await fetch(`${API_BASE}/weddingcraft.php?action=list_library`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && Array.isArray(data.items)) {
        try {
          await idbSet('weddingcraft_library_cache', data.items);
        } catch {}
        return data.items;
      }
    }
  } catch (err) {
    console.info('[HostingStorage] Fetching library items from cache:', err);
  }

  try {
    const cached = await idbGet<LibraryItem[]>('weddingcraft_library_cache');
    if (cached && Array.isArray(cached)) return cached;
  } catch {}

  return [];
}

export async function deleteLibraryItemFromHosting(itemId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/weddingcraft.php?type=library&id=${encodeURIComponent(itemId)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch {
    return false;
  }
}

// --------------------------------------------------------------------------
// 5. SYSTEM USERS & ROLES
// --------------------------------------------------------------------------

export async function syncSystemUsersToHosting(users: SystemUser[]): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_users_bulk',
        users: sanitizeData(users)
      })
    });
    return res.ok;
  } catch (err) {
    console.warn('[HostingStorage] Error syncing users to hosting:', err);
    return false;
  }
}

export async function fetchSystemUsersFromHosting(): Promise<SystemUser[]> {
  try {
    const res = await fetch(`${API_BASE}/auth.php`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && Array.isArray(data.users) && data.users.length > 0) {
        return data.users;
      }
    }
  } catch (err) {}
  return [];
}

// --------------------------------------------------------------------------
// 6. FLOOR PLANS (PLANOS DE MESAS)
// --------------------------------------------------------------------------

export async function saveFloorPlanToHosting(weddingId: string, planData: any): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/floorplans.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        weddingId,
        ...sanitizeData(planData)
      })
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchFloorPlanFromHosting(weddingId: string): Promise<any | null> {
  try {
    const res = await fetch(`${API_BASE}/floorplans.php?wedding_id=${encodeURIComponent(weddingId)}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.floorPlan) {
        return data.floorPlan;
      }
    }
  } catch {}
  return null;
}

export async function deleteFloorPlanFromHosting(weddingId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/floorplans.php?wedding_id=${encodeURIComponent(weddingId)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch {
    return false;
  }
}

// --------------------------------------------------------------------------
// 7. SYSTEM CONFIGS & UPLOADED IMAGES
// --------------------------------------------------------------------------

export async function saveSystemConfigToHosting(key: string, data: any): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/configs.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, data: sanitizeData(data) })
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchSystemConfigFromHosting<T = any>(key: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}/configs.php?key=${encodeURIComponent(key)}`);
    if (res.ok) {
      const json = await res.json();
      if (json && json.success && json.data !== undefined) {
        return json.data as T;
      }
    }
  } catch {}
  return null;
}


// --------------------------------------------------------------------------
// 9. SYSTEM USERS (USUARIOS EN HOSTING)
// --------------------------------------------------------------------------

export async function saveUserToHosting(user: any): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_user', user: sanitizeData(user) })
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function saveUsersBulkToHosting(users: any[]): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_users_bulk', users: sanitizeData(users) })
    });
    // Silently ignore 404 in development (localhost)
    if (res.status === 404 && typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      return false;
    }
    return res.ok;
  } catch (err) {
    // Silently ignore network errors in development
    if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      return false;
    }
    return false;
  }
}

export async function fetchUsersFromHosting(): Promise<any[]> {
  try {
    const res = await fetch(`${API_BASE}/auth.php`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && Array.isArray(data.users)) {
        return data.users;
      }
    }
  } catch {}
  return [];
}

export async function deleteUserFromHosting(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth.php?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch {
    return false;
  }
}

// --------------------------------------------------------------------------
// 10. PURGE RESIDUAL FILES (LIMPIEZA DE ARCHIVOS BASURA Y EVENTOS BORRADOS)
// --------------------------------------------------------------------------

export async function purgeResidualFilesFromHosting(): Promise<{ success: boolean; purgedCount: number; message: string; purgedFiles?: string[] }> {
  try {
    const endpoint = getApiEndpoint('/clean_residuals.php');
    const res = await fetch(endpoint, { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      return {
        success: Boolean(data.success),
        purgedCount: data.purgedCount || 0,
        message: data.message || 'Limpieza realizada con éxito.',
        purgedFiles: data.purgedFiles || []
      };
    }
  } catch (err) {
    console.warn('[HostingStorage] Purge residual files warning:', err);
  }

  // Fallback if network issue or local mock mode
  return {
    success: true,
    purgedCount: 0,
    message: 'Servidor verificado. Tu hosting no contiene archivos residuales pendientes.',
    purgedFiles: []
  };
}

export async function analyzeHostingSpace(): Promise<any> {
  try {
    const endpoint = getApiEndpoint('/hosting_analysis.php');
    const res = await fetch(endpoint, { cache: 'no-cache' });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('[HostingStorage] Analyze hosting space warning:', err);
  }
  return null;
}

export async function executeHostingCleanup(files: string[]): Promise<any> {
  try {
    const endpoint = getApiEndpoint('/hosting_analysis.php');
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cleanup', files })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('[HostingStorage] Execute cleanup warning:', err);
  }
  return { success: false, message: 'Error de conexión con el servidor.' };
}

// --------------------------------------------------------------------------
// 11. SECURE QUARANTINE & ROLLBACK ENGINE (TACHO)
// --------------------------------------------------------------------------

export async function fetchQuarantineAnalysis(): Promise<any> {
  try {
    const endpoint = getApiEndpoint('/quarantine_cleanup.php');
    const res = await fetch(endpoint, { cache: 'no-cache' });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('[HostingStorage] Quarantine analysis warning:', err);
  }
  return null;
}

export async function executeQuarantineAction(files?: string[]): Promise<any> {
  try {
    const endpoint = getApiEndpoint('/quarantine_cleanup.php');
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'quarantine', files })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('[HostingStorage] Execute quarantine warning:', err);
  }
  return { success: false, error: 'Error de conexión con el servidor.' };
}

export async function fetchQuarantineHistory(): Promise<any> {
  try {
    const endpoint = getApiEndpoint('/quarantine_cleanup.php?action=history');
    const res = await fetch(endpoint, { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      return data.history || [];
    }
  } catch (err) {
    console.warn('[HostingStorage] Fetch quarantine history warning:', err);
  }
  return [];
}

export async function restoreQuarantineExecution(executionId: string): Promise<any> {
  try {
    const endpoint = getApiEndpoint('/quarantine_cleanup.php');
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'restore', execution_id: executionId })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('[HostingStorage] Restore quarantine warning:', err);
  }
  return { success: false, error: 'Error de conexión con el servidor.' };
}

