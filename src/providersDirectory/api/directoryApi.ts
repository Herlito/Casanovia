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
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'DirectoryApiError';
    this.status = status;
  }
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

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  let payload: any = null;
  try {
    payload = await res.json();
  } catch {
    throw new DirectoryApiError('Respuesta inesperada del servidor.', res.status);
  }

  if (!res.ok || payload?.success === false) {
    throw new DirectoryApiError(payload?.error || 'Error en la operación.', res.status);
  }

  return payload as T;
}

export const directoryApi = {
  // ---- AUTH ----
  async me() {
    return requestJson<{
      success: true;
      session: DirectorySession | null;
      adminClaimRequired: boolean;
    }>('/api/provider_auth.php?action=me');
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
    const res = await fetch(`/api/provider_auth.php?action=validate_invitation&token=${encodeURIComponent(token)}`, {
      credentials: 'include',
      cache: 'no-store',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    const payload = await res.json().catch(() => null);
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
  },

  async providerLogin(data: { identifier: string; password: string }) {
    const res = await requestJson<{
      success: true;
      token: string;
      session: DirectorySession;
    }>('/api/provider_auth.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'provider_login', ...data }),
    });
    if (res.token) setDirectoryAuthToken(res.token);
    return res;
  },

  async changePassword(data: { currentPassword: string; newPassword: string; confirmPassword: string }) {
    return requestJson<{ success: true; message: string }>('/api/provider_auth.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'change_password', ...data }),
    });
  },

  async logout() {
    try {
      await requestJson<{ success: true }>('/api/provider_auth.php', {
        method: 'POST',
        body: JSON.stringify({ action: 'logout' }),
      });
    } finally {
      setDirectoryAuthToken(null);
    }
  },

  // ---- UPLOAD FÍSICO DE IMÁGENES ----
  async uploadImage(file: File): Promise<string> {
    const form = new FormData();
    form.append('file', file);
    const res = await requestJson<{ success: true; url: string }>('/api/provider_upload.php', {
      method: 'POST',
      body: form,
    });
    return res.url;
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
      if (err instanceof DirectoryApiError && (err.status === 404 || err.message === 'Respuesta inesperada del servidor.')) {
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
      if (err instanceof DirectoryApiError && (err.status === 404 || err.message === 'Respuesta inesperada del servidor.')) {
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
      if (err instanceof DirectoryApiError && (err.status === 404 || err.message === 'Respuesta inesperada del servidor.')) {
        const { TEMP_DEMO_PROVIDERS } = await import('../data/tempDemoDirectory');
        const found = TEMP_DEMO_PROVIDERS.find((p) => p.id === id);
        if (found) return { success: true as const, provider: found };
      }
      throw err;
    }
  },

  // ---- PORTAL PROVEEDOR ----
  async getProviderProfile() {
    return requestJson<{ success: true; provider: ProviderProfile }>(
      '/api/providers_directory.php?action=provider_profile',
    );
  },

  async getProviderInvitationShare() {
    return requestJson<{ success: true; invitationShare: InvitationShareInfo | null }>(
      '/api/providers_directory.php?action=provider_invitation_share',
    );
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
    return requestJson<{ success: true; provider: ProviderProfile }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'provider_save_profile', ...data }),
    });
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
    return requestJson<{ success: true; packages: ProviderPackage[] }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'provider_save_package', ...data }),
    });
  },

  async reorderProviderPackages(orderedIds: string[]) {
    return requestJson<{ success: true; packages: ProviderPackage[] }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'provider_reorder_packages', orderedIds }),
    });
  },

  async deleteProviderPackage(id: string) {
    return requestJson<{ success: true; packages: ProviderPackage[] }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'provider_delete_package', id }),
    });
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
    return requestJson<{ success: true; additionals: ProviderAdditional[] }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'provider_save_additional', ...data }),
    });
  },

  async deleteProviderAdditional(id: string) {
    return requestJson<{ success: true; additionals: ProviderAdditional[] }>('/api/providers_directory.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'provider_delete_additional', id }),
    });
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
