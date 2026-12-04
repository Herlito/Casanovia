import type {
  DirectoryCategory,
  DirectoryCity,
  DirectorySession,
  DirectoryStats,
  InvitationShareInfo,
  PaginationInfo,
  ProviderAdditional,
  ProviderInvitation,
  ProviderListFilters,
  ProviderPackage,
  ProviderProfile,
  ProviderStatus,
  ProviderSummary,
  PublicProviderSummary,
} from '../types';

let inMemoryAuthToken: string | null = null;

export function setDirectoryAuthToken(token: string | null) {
  inMemoryAuthToken = token;
}

export function getDirectoryAuthToken(): string | null {
  return inMemoryAuthToken;
}

export class DirectoryApiError extends Error {
  status: number;
  backendUnavailable: boolean;
  constructor(message: string, status = 400, backendUnavailable = false) {
    super(message);
    this.name = 'DirectoryApiError';
    this.status = status;
    this.backendUnavailable = backendUnavailable;
  }
}

function extractReadableError(payload: any): string {
  if (!payload) return 'Error en la operación.';
  const rawErr = payload?.error;
  if (typeof rawErr === 'string' && rawErr.trim()) return rawErr.trim();
  if (rawErr && typeof rawErr === 'object') {
    if (typeof rawErr.message === 'string' && rawErr.message.trim()) return rawErr.message.trim();
    if (typeof rawErr.error === 'string' && rawErr.error.trim()) return rawErr.error.trim();
  }
  if (typeof payload?.message === 'string' && payload.message.trim()) return payload.message.trim();
  return 'Error en la operación.';
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (inMemoryAuthToken) {
    headers.set('Authorization', `Bearer ${inMemoryAuthToken}`);
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers,
      credentials: 'include',
      cache: 'no-store',
    });
  } catch {
    throw new DirectoryApiError('No se pudo conectar con el servidor.', 0, true);
  }

  let payload: any = null;
  try {
    payload = await res.json();
  } catch {
    throw new DirectoryApiError('Respuesta inesperada del servidor.', res.status, true);
  }

  const hasApiShape =
    payload !== null &&
    typeof payload === 'object' &&
    typeof payload.success === 'boolean';

  if (!res.ok || payload?.success === false) {
    const backendMissing =
      !hasApiShape ||
      res.status === 404 ||
      res.status === 405 ||
      res.status === 501 ||
      res.status === 502 ||
      res.status === 503 ||
      res.status === 504;
    throw new DirectoryApiError(extractReadableError(payload), res.status, backendMissing);
  }

  return payload as T;
}

function isBackendUnavailable(err: unknown): boolean {
  return (
    err instanceof DirectoryApiError &&
    (err.backendUnavailable ||
      err.status === 404 ||
      err.status === 405 ||
      err.status === 501 ||
      err.status === 502 ||
      err.status === 503 ||
      err.status === 504 ||
      err.message === 'Respuesta inesperada del servidor.')
  );
}

export const directoryApi = {
  // ---- AUTH ----
  async me() {
    try {
      return await requestJson<{
        success: true;
        session: DirectorySession | null;
        adminClaimRequired: boolean;
      }>('/api/provider_auth.php?action=me');
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { getFallbackSession } = await import('./localPanelFallback');
        return {
          success: true as const,
          session: getFallbackSession(),
          adminClaimRequired: false,
        };
      }
      throw err;
    }
  },

  async claimAdmin(data: { username: string; email: string; password: string }) {
    const res = await requestJson<{
      success: true;
      token: string;
      session: DirectorySession;
    }>('/api/provider_auth.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'claim_admin', ...data }),
    });
    if (res.token) setDirectoryAuthToken(res.token);
    return res;
  },

  async adminLogin(data: { username: string; password: string }) {
    const res = await requestJson<{
      success: true;
      token: string;
      session: DirectorySession;
    }>('/api/provider_auth.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_login', ...data }),
    });
    if (res.token) setDirectoryAuthToken(res.token);
    return res;
  },

  async validateInvitation(token: string) {
    try {
      const res = await fetch(
        `/api/provider_auth.php?action=validate_invitation&token=${encodeURIComponent(token)}`,
        {
          credentials: 'include',
          cache: 'no-store',
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
        },
      );
      const payload = await res.json().catch(() => null);
      if (
        !payload ||
        typeof payload.valid !== 'boolean' ||
        res.status === 404 ||
        res.status === 405 ||
        res.status >= 500
      ) {
        const { fallbackValidateInvitation } = await import('./localPanelFallback');
        return fallbackValidateInvitation(token);
      }
      return payload as {
        success: boolean;
        valid: boolean;
        error: string | null;
        invitation?: {
          id: string;
          code: string;
          maxUses: number;
          usedCount: number;
          remainingUses: number;
          status: string;
        };
      };
    } catch {
      const { fallbackValidateInvitation } = await import('./localPanelFallback');
      return fallbackValidateInvitation(token);
    }
  },

  async registerProvider(data: {
    token: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    acceptTerms: boolean;
    acceptPrivacy: boolean;
  }) {
    try {
      const res = await requestJson<{
        success: true;
        token: string;
        session: DirectorySession;
        invitationShare: InvitationShareInfo;
      }>('/api/provider_auth.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'register_provider', ...data }),
      });
      if (res.token) setDirectoryAuthToken(res.token);
      return res;
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackRegisterProvider } = await import('./localPanelFallback');
        const res = await fallbackRegisterProvider(data);
        setDirectoryAuthToken(res.token);
        return res;
      }
      throw err;
    }
  },

  async getRandomPanelUser(excludeProviderId = '') {
    try {
      const qs = new URLSearchParams({ action: 'panel_random_user' });
      if (excludeProviderId) qs.set('excludeProviderId', excludeProviderId);
      const res = await requestJson<{
        success: true;
        user: {
          providerId: string;
          identifier: string;
          businessName: string;
          categoryName: string;
        };
      }>(`/api/provider_auth.php?${qs.toString()}`);
      return res.user;
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackGetRandomPanelUser } = await import('./localPanelFallback');
        return fallbackGetRandomPanelUser(excludeProviderId);
      }
      throw err;
    }
  },

  async panelLogin(data: { identifier?: string; password: string; excludeProviderId?: string }) {
    try {
      const res = await requestJson<{
        success: true;
        token: string;
        session: DirectorySession;
      }>('/api/provider_auth.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'panel_login', ...data }),
      });
      if (res.token) setDirectoryAuthToken(res.token);
      return res;
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackPanelLogin } = await import('./localPanelFallback');
        const res = await fallbackPanelLogin(data);
        setDirectoryAuthToken(res.token);
        return res;
      }
      throw err;
    }
  },

  async providerLogin(data: { identifier: string; password: string }) {
    return this.panelLogin(data);
  },

  async changePassword(data: { currentPassword: string; newPassword: string; confirmPassword: string }) {
    return requestJson<{ success: true; message: string }>('/api/provider_auth.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'change_password', ...data }),
    });
  },

  async logout() {
    const { clearFallbackSession } = await import('./localPanelFallback');
    try {
      await requestJson<{ success: true }>('/api/provider_auth.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'logout' }),
      });
    } catch {
      // Ignorar si no existe backend
    } finally {
      clearFallbackSession();
      setDirectoryAuthToken(null);
    }
  },

  // ---- UPLOAD FÍSICO DE IMÁGENES ----
  async uploadImage(file: File): Promise<string> {
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await requestJson<{ success: true; url: string }>('/api/provider_upload.php', {
        method: 'POST',
        body: form,
      });
      return res.url;
    } catch (err) {
      if (isBackendUnavailable(err)) {
        return await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
          reader.readAsDataURL(file);
        });
      }
      throw err;
    }
  },

  // ---- CATÁLOGOS Y DIRECTORIO PÚBLICO ----
  async getPublicCatalogs() {
    try {
      return await requestJson<{
        success: true;
        categories: DirectoryCategory[];
        cities: DirectoryCity[];
      }>('/api/providers_directory.php?action=public_catalogs');
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { TEMP_DEMO_CATEGORIES, TEMP_DEMO_CITIES } = await import('../data/tempDemoDirectory');
        return {
          success: true as const,
          categories: TEMP_DEMO_CATEGORIES,
          cities: TEMP_DEMO_CITIES,
        };
      }
      throw err;
    }
  },

  async getPublicDirectory(filters: ProviderListFilters = {}) {
    const qs = new URLSearchParams({ action: 'public_directory' });
    if (filters.originCityId) qs.set('origin_city_id', filters.originCityId);
    if (filters.coverageCityId) qs.set('coverage_city_id', filters.coverageCityId);
    if (filters.categoryId) qs.set('category_id', filters.categoryId);
    if (filters.search) qs.set('search', filters.search);
    if (filters.sortBy) qs.set('sort_by', filters.sortBy);
    if (filters.sortDir) qs.set('sort_dir', filters.sortDir);
    if (filters.page) qs.set('page', String(filters.page));
    if (filters.limit) qs.set('limit', String(filters.limit));

    try {
      return await requestJson<{
        success: true;
        providers: PublicProviderSummary[];
        categoryCounts: Record<string, number>;
        totalActive: number;
        pagination: PaginationInfo;
      }>(`/api/providers_directory.php?${qs.toString()}`);
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { queryTempDemoDirectory } = await import('../data/tempDemoDirectory');
        return queryTempDemoDirectory(filters);
      }
      throw err;
    }
  },

  async getPublicProviderDetail(id: string) {
    try {
      return await requestJson<{ success: true; provider: ProviderProfile }>(
        `/api/providers_directory.php?action=public_provider_detail&id=${encodeURIComponent(id)}`,
      );
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { TEMP_DEMO_PROVIDERS } = await import('../data/tempDemoDirectory');
        const found = TEMP_DEMO_PROVIDERS.find((p) => p.id === id);
        if (found) return { success: true as const, provider: found };
      }
      throw err;
    }
  },

  // ---- PORTAL PROVEEDOR / PANEL ----
  async getProviderProfile() {
    try {
      return await requestJson<{ success: true; provider: ProviderProfile }>(
        '/api/providers_directory.php?action=provider_profile',
      );
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackGetProviderProfile } = await import('./localPanelFallback');
        return { success: true as const, provider: await fallbackGetProviderProfile() };
      }
      throw err;
    }
  },

  async getProviderInvitationShare() {
    try {
      return await requestJson<{ success: true; invitationShare: InvitationShareInfo | null }>(
        '/api/providers_directory.php?action=provider_invitation_share',
      );
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackGetInvitationShare } = await import('./localPanelFallback');
        return { success: true as const, invitationShare: await fallbackGetInvitationShare() };
      }
      throw err;
    }
  },

  async createAllyInvitation() {
    try {
      return await requestJson<{ success: true; invitationShare: InvitationShareInfo }>(
        '/api/providers_directory.php',
        {
          method: 'POST',
          body: JSON.stringify({ action: 'provider_create_ally_invitation' }),
        },
      );
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackCreateAllyInvitation } = await import('./localPanelFallback');
        return { success: true as const, invitationShare: await fallbackCreateAllyInvitation() };
      }
      throw err;
    }
  },

  async saveProviderProfile(data: {
    businessName: string;
    categoryId: string;
    contactPerson: string;
    phone: string;
    email: string;
    logoUrl: string;
    description: string;
    originCityId: string;
    coverageCityIds: string[];
    socialLinks: Array<{ networkName: string; url: string }>;
    isPublished?: boolean;
  }) {
    try {
      return await requestJson<{ success: true; provider: ProviderProfile }>('/api/providers_directory.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'provider_save_profile', ...data }),
      });
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackSaveProviderProfile } = await import('./localPanelFallback');
        return { success: true as const, provider: await fallbackSaveProviderProfile(data) };
      }
      throw err;
    }
  },

  async saveProviderPackage(data: {
    id?: string;
    name: string;
    description: string;
    photoUrl: string;
    price: number | null;
    currency: string;
    includedServices: string[];
    conditions: string;
    isPublished: boolean;
  }) {
    try {
      return await requestJson<{ success: true; packages: ProviderPackage[] }>('/api/providers_directory.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'provider_save_package', ...data }),
      });
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackSavePackage } = await import('./localPanelFallback');
        return { success: true as const, packages: await fallbackSavePackage(data) };
      }
      throw err;
    }
  },

  async reorderProviderPackages(orderedIds: string[]) {
    try {
      return await requestJson<{ success: true; packages: ProviderPackage[] }>('/api/providers_directory.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'provider_reorder_packages', orderedIds }),
      });
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackReorderPackages } = await import('./localPanelFallback');
        return { success: true as const, packages: await fallbackReorderPackages(orderedIds) };
      }
      throw err;
    }
  },

  async deleteProviderPackage(id: string) {
    try {
      return await requestJson<{ success: true; packages: ProviderPackage[] }>('/api/providers_directory.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'provider_delete_package', id }),
      });
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackDeletePackage } = await import('./localPanelFallback');
        return { success: true as const, packages: await fallbackDeletePackage(id) };
      }
      throw err;
    }
  },

  async saveProviderAdditional(data: {
    id?: string;
    name: string;
    description: string;
    price: number | null;
    currency: string;
    photoUrl: string;
    isPublished: boolean;
  }) {
    try {
      return await requestJson<{ success: true; additionals: ProviderAdditional[] }>('/api/providers_directory.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'provider_save_additional', ...data }),
      });
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackSaveAdditional } = await import('./localPanelFallback');
        return { success: true as const, additionals: await fallbackSaveAdditional(data) };
      }
      throw err;
    }
  },

  async deleteProviderAdditional(id: string) {
    try {
      return await requestJson<{ success: true; additionals: ProviderAdditional[] }>('/api/providers_directory.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'provider_delete_additional', id }),
      });
    } catch (err) {
      if (isBackendUnavailable(err)) {
        const { fallbackDeleteAdditional } = await import('./localPanelFallback');
        return { success: true as const, additionals: await fallbackDeleteAdditional(id) };
      }
      throw err;
    }
  },

  // ---- ADMINISTRADOR ----
  async getAdminStats() {
    return requestJson<{ success: true; stats: DirectoryStats }>(
      '/api/providers_directory.php?action=admin_stats',
    );
  },

  async listProviders(filters: ProviderListFilters = {}) {
    const qs = new URLSearchParams({ action: 'admin_list_providers' });
    if (filters.originCityId) qs.set('origin_city_id', filters.originCityId);
    if (filters.coverageCityId) qs.set('coverage_city_id', filters.coverageCityId);
    if (filters.categoryId) qs.set('category_id', filters.categoryId);
    if (filters.status) qs.set('status', filters.status);
    if (filters.search) qs.set('search', filters.search);
    if (filters.sortBy) qs.set('sort_by', filters.sortBy);
    if (filters.sortDir) qs.set('sort_dir', filters.sortDir);
    if (filters.page) qs.set('page', String(filters.page));
    if (filters.limit) qs.set('limit', String(filters.limit));

    return requestJson<{
      success: true;
      providers: ProviderSummary[];
      pagination: PaginationInfo;
    }>(`/api/providers_directory.php?${qs.toString()}`);
  },

  async getAdminProvider(id: string) {
    return requestJson<{ success: true; provider: ProviderProfile }>(
      `/api/providers_directory.php?action=admin_get_provider&id=${encodeURIComponent(id)}`,
    );
  },

  async adminCreateProvider(data: {
    businessName: string;
    categoryId: string;
    contactPerson: string;
    phone: string;
    email: string;
    logoUrl: string;
    description: string;
    originCityId: string;
    coverageCityIds: string[];
    socialLinks: Array<{ networkName: string; url: string }>;
    status: ProviderStatus;
  }) {
    return requestJson<{ success: true; provider: ProviderProfile }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_create_provider', ...data }),
    });
  },

  async adminUpdateProvider(data: {
    id: string;
    businessName: string;
    categoryId: string;
    contactPerson: string;
    phone: string;
    email: string;
    logoUrl: string;
    description: string;
    originCityId: string;
    coverageCityIds: string[];
    socialLinks: Array<{ networkName: string; url: string }>;
    status: ProviderStatus;
  }) {
    return requestJson<{ success: true; provider: ProviderProfile }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_update_provider', ...data }),
    });
  },

  async adminSetProviderStatus(id: string, status: ProviderStatus) {
    return requestJson<{ success: true }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_set_provider_status', id, status }),
    });
  },

  async adminDeleteProvider(id: string) {
    return requestJson<{ success: true }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_delete_provider', id }),
    });
  },

  async getAdminCatalogs() {
    return requestJson<{
      success: true;
      categories: DirectoryCategory[];
      cities: DirectoryCity[];
    }>('/api/providers_directory.php?action=admin_catalogs');
  },

  async adminSaveCategory(data: { id?: string; name: string; description?: string; isActive?: boolean }) {
    return requestJson<{ success: true }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_save_category', ...data }),
    });
  },

  async adminAddCity(data: { name: string; region?: string; country?: string }) {
    return requestJson<{ success: true; city: DirectoryCity }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_add_city', ...data }),
    });
  },

  async listInvitations() {
    return requestJson<{ success: true; invitations: ProviderInvitation[] }>(
      '/api/providers_directory.php?action=admin_list_invitations',
    );
  },

  async createInvitation(data: { notes?: string; expiresInDays?: number | null }) {
    return requestJson<{ success: true; invitation: ProviderInvitation }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_create_invitation', ...data }),
    });
  },

  async revokeInvitation(id: string) {
    return requestJson<{ success: true }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'admin_revoke_invitation', id }),
    });
  },

  async adminSavePackage(data: {
    providerId: string;
    id?: string;
    name: string;
    description: string;
    photoUrl: string;
    price: number | null;
    currency: string;
    includedServices: string[];
    conditions: string;
    isPublished: boolean;
  }) {
    return requestJson<{ success: true; provider: ProviderProfile; packages: ProviderPackage[] }>(
      '/api/providers_directory.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'admin_save_package', ...data }),
      },
    );
  },

  async adminReorderPackages(providerId: string, orderedIds: string[]) {
    return requestJson<{ success: true; provider: ProviderProfile; packages: ProviderPackage[] }>(
      '/api/providers_directory.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'admin_reorder_packages', providerId, orderedIds }),
      },
    );
  },

  async adminDeletePackage(providerId: string, id: string) {
    return requestJson<{ success: true; provider: ProviderProfile; packages: ProviderPackage[] }>(
      '/api/providers_directory.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'admin_delete_package', providerId, id }),
      },
    );
  },

  async adminSaveAdditional(data: {
    providerId: string;
    id?: string;
    name: string;
    description: string;
    photoUrl: string;
    price: number | null;
    currency: string;
    isPublished: boolean;
  }) {
    return requestJson<{ success: true; provider: ProviderProfile; additionals: ProviderAdditional[] }>(
      '/api/providers_directory.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'admin_save_additional', ...data }),
      },
    );
  },

  async adminDeleteAdditional(providerId: string, id: string) {
    return requestJson<{ success: true; provider: ProviderProfile; additionals: ProviderAdditional[] }>(
      '/api/providers_directory.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'admin_delete_additional', providerId, id }),
      },
    );
  },

  async adminSetProviderCredentials(data: {
    providerId: string;
    username: string;
    email: string;
    password: string;
  }) {
    return requestJson<{ success: true; provider: ProviderProfile; message: string }>(
      '/api/providers_directory.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'admin_set_provider_credentials', ...data }),
      },
    );
  },
};
