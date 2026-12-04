export type DirectoryRole = 'admin' | 'provider';

export type ProviderStatus = 'pending' | 'active' | 'suspended' | 'inactive';

export type InvitationStatus = 'active' | 'exhausted' | 'revoked' | 'expired';

export interface AdminSession {
  role: 'admin';
  adminId: string;
  username: string;
  email: string;
}

export interface ProviderSession {
  role: 'provider';
  accountId: string;
  providerId: string;
  username: string;
  email: string;
  businessName: string;
  profileStatus: ProviderStatus;
}

export type DirectorySession = AdminSession | ProviderSession;

export interface DirectoryCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sort_order?: number;
  is_active?: number | boolean;
  providers_count?: number;
}

export interface DirectoryCity {
  id: string;
  name: string;
  region?: string;
  country?: string;
  is_active?: number | boolean;
}

export interface CityRef {
  id: string;
  name: string;
}

export interface ProviderSocialLink {
  id?: string;
  networkName: string;
  url: string;
}

export interface ProviderPackage {
  id: string;
  providerId: string;
  name: string;
  description: string;
  photoUrl: string;
  price: number | null;
  currency: string;
  includedServices: string[];
  conditions: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProviderAdditional {
  id: string;
  providerId: string;
  name: string;
  description: string;
  price: number | null;
  currency: string;
  photoUrl: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProviderProfile {
  id: string;
  accountId?: string | null;
  accountUsername?: string;
  businessName: string;
  categoryId: string;
  categoryName: string;
  contactPerson: string;
  phone: string;
  email: string;
  logoUrl: string;
  description: string;
  originCityId: string;
  originCityName: string;
  coverageCities: CityRef[];
  socialLinks: ProviderSocialLink[];
  packages: ProviderPackage[];
  additionals: ProviderAdditional[];
  status: ProviderStatus;
  isPublished: boolean;
  profileCompleted: boolean;
  invitationCode?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProviderSummary {
  id: string;
  accountId?: string | null;
  accountUsername?: string;
  businessName: string;
  categoryId: string;
  categoryName: string;
  contactPerson: string;
  phone: string;
  email: string;
  logoUrl: string;
  originCityId: string;
  originCityName: string;
  coverageCities: CityRef[];
  status: ProviderStatus;
  isPublished: boolean;
  packagesCount: number;
  additionalsCount: number;
  minPrice?: number | null;
  minCurrency?: string;
  createdAt: string;
}

export interface PublicProviderSummary {
  id: string;
  businessName: string;
  categoryId: string;
  categoryName: string;
  contactPerson: string;
  phone: string;
  email: string;
  logoUrl: string;
  description: string;
  originCityId: string;
  originCityName: string;
  coverageCities: CityRef[];
  packagesCount: number;
  additionalsCount: number;
  minPrice: number | null;
  minCurrency: string;
}

export interface InvitationRegisteredProvider {
  id: string;
  business_name: string;
  email: string;
  status: string;
  created_at: string;
  username?: string;
}

export interface ProviderInvitation {
  id: string;
  token: string;
  code: string;
  maxUses: number;
  usedCount: number;
  remainingUses: number;
  status: InvitationStatus;
  notes?: string;
  expiresAt?: string | null;
  revokedAt?: string | null;
  createdAt?: string;
  registeredProviders?: InvitationRegisteredProvider[];
}

export interface InvitationShareInfo {
  code: string;
  token: string;
  maxUses: number;
  usedCount: number;
  remainingUses: number;
  status: InvitationStatus;
}

export interface DirectoryStats {
  totalProviders: number;
  activeProviders: number;
  pendingProviders: number;
  suspendedProviders: number;
  totalCategories: number;
  totalPackages: number;
  activeInvitations: number;
  exhaustedInvitations: number;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProviderListFilters {
  originCityId?: string;
  coverageCityId?: string;
  categoryId?: string;
  status?: string;
  search?: string;
  sortBy?: 'created_at' | 'business_name' | 'category_name' | 'origin_city_name' | 'status';
  sortDir?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}

/**
 * Contrato preparado para la Fase 2 ("AGREGAR PROVEEDOR A MI EVENTO"):
 * genera un snapshot independiente para el evento sin modificar el perfil maestro del directorio.
 */
export interface EventProviderImportDraft {
  weddingId: string;
  sourceProviderId: string;
  importedAt: string;
  vendorSnapshot: {
    name: string;
    category: string;
    contactPerson: string;
    phone: string;
    email: string;
    originCity: string;
    selectedPackage?: {
      sourcePackageId: string;
      name: string;
      price: number | null;
      currency: string;
    };
  };
}
