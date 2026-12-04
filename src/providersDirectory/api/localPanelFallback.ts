import type {
  DirectorySession,
  InvitationShareInfo,
  ProviderAdditional,
  ProviderPackage,
  ProviderProfile,
} from '../types';

const SESSION_KEY = 'casanovia_pd_fallback_session_v1';
const PROVIDERS_PATCHES_KEY = 'casanovia_pd_fallback_providers_v1';
const LOCAL_ACCOUNTS_KEY = 'casanovia_pd_fallback_accounts_v1';
const LOCAL_INVITES_KEY = 'casanovia_pd_fallback_invites_v1';

interface LocalAccount {
  id: string;
  providerId: string;
  username: string;
  email: string;
  password: string;
  invitationToken: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignorar errores de cuota de almacenamiento
  }
}

async function getMergedProviders(): Promise<ProviderProfile[]> {
  const { TEMP_DEMO_PROVIDERS } = await import('../data/tempDemoDirectory');
  const overrides = readJson<Record<string, ProviderProfile>>(PROVIDERS_PATCHES_KEY, {});
  const map = new Map<string, ProviderProfile>();
  for (const p of TEMP_DEMO_PROVIDERS) {
    map.set(p.id, overrides[p.id] ? { ...p, ...overrides[p.id] } : p);
  }
  for (const [id, p] of Object.entries(overrides)) {
    if (!map.has(id)) {
      map.set(id, p);
    }
  }
  return Array.from(map.values());
}

function saveProviderOverride(provider: ProviderProfile) {
  const overrides = readJson<Record<string, ProviderProfile>>(PROVIDERS_PATCHES_KEY, {});
  overrides[provider.id] = provider;
  writeJson(PROVIDERS_PATCHES_KEY, overrides);
}

export function getFallbackSession(): DirectorySession | null {
  return readJson<DirectorySession | null>(SESSION_KEY, null);
}

export function clearFallbackSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {}
}

export async function fallbackGetRandomPanelUser(excludeProviderId = ''): Promise<{
  providerId: string;
  identifier: string;
  businessName: string;
  categoryName: string;
}> {
  const allProviders = await getMergedProviders();
  const accounts = readJson<LocalAccount[]>(LOCAL_ACCOUNTS_KEY, []);
  const active = allProviders.filter((p) => p.status === 'active');
  const basePool = active.length > 0 ? active : allProviders;
  const filteredPool =
    basePool.length > 1 && excludeProviderId
      ? basePool.filter((p) => p.id !== excludeProviderId)
      : basePool;
  const pool = filteredPool.length > 0 ? filteredPool : basePool;
  if (pool.length === 0) {
    throw new Error('No hay proveedores disponibles para mostrar.');
  }
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const acc = accounts.find((a) => a.providerId === chosen.id);
  const identifier = (
    acc?.username ||
    chosen.accountUsername ||
    acc?.email ||
    chosen.email ||
    chosen.businessName
  ).trim();
  return {
    providerId: chosen.id,
    identifier,
    businessName: chosen.businessName,
    categoryName: chosen.categoryName || '',
  };
}

export async function fallbackPanelLogin(data: {
  identifier?: string;
  password: string;
  excludeProviderId?: string;
}): Promise<{ success: true; token: string; session: DirectorySession }> {
  const password = String(data.password || '');
  const identifier = String(data.identifier || '').trim();
  const excludeProviderId = String(data.excludeProviderId || '').trim();

  if (!password) {
    throw new Error('Ingresa la contraseña de acceso.');
  }

  const allProviders = await getMergedProviders();
  const accounts = readJson<LocalAccount[]>(LOCAL_ACCOUNTS_KEY, []);

  if (password === '00000') {
    let chosen: ProviderProfile | undefined;

    if (identifier) {
      const norm = identifier.toLowerCase();
      const matchedAcc = accounts.find(
        (a) => a.username.toLowerCase() === norm || a.email.toLowerCase() === norm,
      );
      chosen = allProviders.find(
        (p) =>
          (matchedAcc && p.id === matchedAcc.providerId) ||
          (p.accountUsername || '').toLowerCase() === norm ||
          (p.email || '').toLowerCase() === norm ||
          p.businessName.toLowerCase() === norm ||
          p.id === identifier,
      );
      if (!chosen) {
        throw new Error('No se encontró un proveedor con ese usuario o correo.');
      }
    } else {
      const active = allProviders.filter((p) => p.status === 'active');
      const basePool = active.length > 0 ? active : allProviders;
      const filteredPool =
        basePool.length > 1 && excludeProviderId
          ? basePool.filter((p) => p.id !== excludeProviderId)
          : basePool;
      const pool = filteredPool.length > 0 ? filteredPool : basePool;
      if (pool.length === 0) {
        throw new Error('No hay proveedores disponibles para mostrar.');
      }
      chosen = pool[Math.floor(Math.random() * pool.length)];
    }

    const acc = accounts.find((a) => a.providerId === chosen!.id);
    const session: DirectorySession = {
      role: 'provider',
      accountId: chosen.accountId || acc?.id || `panel_${chosen.id}`,
      providerId: chosen.id,
      username: identifier || acc?.username || chosen.accountUsername || chosen.email || chosen.businessName,
      email: acc?.email || chosen.email || '',
      businessName: chosen.businessName,
      profileStatus: chosen.status || 'active',
    };
    writeJson(SESSION_KEY, session);
    return {
      success: true,
      token: `fallback_${chosen.id}_${Date.now()}`,
      session,
    };
  }

  if (!identifier) {
    throw new Error('Ingresa tu usuario o correo electrónico y contraseña.');
  }

  const norm = identifier.toLowerCase();
  const acc = accounts.find(
    (a) =>
      (a.username.toLowerCase() === norm || a.email.toLowerCase() === norm) &&
      a.password === password,
  );
  if (!acc) {
    throw new Error('Usuario o contraseña incorrectos.');
  }
  const provider = allProviders.find((p) => p.id === acc.providerId);
  const session: DirectorySession = {
    role: 'provider',
    accountId: acc.id,
    providerId: acc.providerId,
    username: acc.username,
    email: acc.email,
    businessName: provider?.businessName || acc.username,
    profileStatus: provider?.status || 'active',
  };
  writeJson(SESSION_KEY, session);
  return {
    success: true,
    token: `fallback_${acc.id}_${Date.now()}`,
    session,
  };
}

export function fallbackValidateInvitation(token: string) {
  const clean = token.trim();
  if (!clean || clean.length < 4) {
    return {
      success: false,
      valid: false,
      error: 'Enlace de invitación no válido.',
    };
  }
  const usageMap = readJson<Record<string, number>>(LOCAL_INVITES_KEY, {});
  const usedCount = usageMap[clean] ?? 0;
  const maxUses = 3;
  const remainingUses = Math.max(0, maxUses - usedCount);
  if (remainingUses <= 0) {
    return {
      success: false,
      valid: false,
      error: 'Esta invitación ya alcanzó el límite máximo de 3 registros.',
      invitation: {
        id: `inv_${clean.slice(0, 8)}`,
        code: `CSV-${clean.slice(0, 6).toUpperCase()}`,
        maxUses,
        usedCount,
        remainingUses: 0,
        status: 'exhausted',
      },
    };
  }
  return {
    success: true,
    valid: true,
    error: null,
    invitation: {
      id: `inv_${clean.slice(0, 8)}`,
      code: `CSV-${clean.slice(0, 6).toUpperCase()}`,
      maxUses,
      usedCount,
      remainingUses,
      status: 'active',
    },
  };
}

export async function fallbackRegisterProvider(data: {
  token: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
}): Promise<{
  success: true;
  token: string;
  session: DirectorySession;
  invitationShare: InvitationShareInfo;
}> {
  const username = data.username.trim();
  const email = data.email.trim().toLowerCase();
  if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
    throw new Error('El usuario debe tener entre 3 y 40 caracteres (letras, números, punto o guion).');
  }
  if (!email.includes('@')) {
    throw new Error('Ingresa un correo electrónico válido.');
  }
  if (data.password.length < 8 || !/[A-Za-z]/.test(data.password) || !/\d/.test(data.password)) {
    throw new Error('La contraseña debe tener al menos 8 caracteres, incluyendo letras y números.');
  }
  if (data.password !== data.confirmPassword) {
    throw new Error('Las contraseñas no coinciden.');
  }
  if (!data.acceptTerms || !data.acceptPrivacy) {
    throw new Error('Debes aceptar los términos y condiciones y la política de privacidad.');
  }

  const accounts = readJson<LocalAccount[]>(LOCAL_ACCOUNTS_KEY, []);
  if (accounts.some((a) => a.username.toLowerCase() === username.toLowerCase() || a.email.toLowerCase() === email)) {
    throw new Error('El nombre de usuario o correo electrónico ya está registrado.');
  }

  const usageMap = readJson<Record<string, number>>(LOCAL_INVITES_KEY, {});
  const usedBefore = usageMap[data.token.trim()] ?? 0;
  if (usedBefore >= 3) {
    throw new Error('Esta invitación ya agotó sus cupos disponibles.');
  }
  const usedAfter = usedBefore + 1;
  usageMap[data.token.trim()] = usedAfter;
  writeJson(LOCAL_INVITES_KEY, usageMap);

  const accountId = `pacc_local_${Date.now()}`;
  const providerId = `prov_local_${Date.now()}`;
  accounts.push({
    id: accountId,
    providerId,
    username,
    email,
    password: data.password,
    invitationToken: data.token.trim(),
  });
  writeJson(LOCAL_ACCOUNTS_KEY, accounts);

  const newProvider: ProviderProfile = {
    id: providerId,
    accountId,
    accountUsername: username,
    businessName: username,
    categoryId: '',
    categoryName: '',
    contactPerson: '',
    phone: '',
    email,
    logoUrl: '',
    description: '',
    originCityId: '',
    originCityName: '',
    coverageCities: [],
    socialLinks: [],
    packages: [],
    additionals: [],
    status: 'active',
    isPublished: true,
    profileCompleted: false,
    invitationCode: `CSV-${data.token.trim().slice(0, 6).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveProviderOverride(newProvider);

  const session: DirectorySession = {
    role: 'provider',
    accountId,
    providerId,
    username,
    email,
    businessName: username,
    profileStatus: 'active',
  };
  writeJson(SESSION_KEY, session);

  return {
    success: true,
    token: `fallback_${accountId}`,
    session,
    invitationShare: {
      code: `CSV-${data.token.trim().slice(0, 6).toUpperCase()}`,
      token: data.token.trim(),
      maxUses: 3,
      usedCount: usedAfter,
      remainingUses: Math.max(0, 3 - usedAfter),
      status: usedAfter >= 3 ? 'exhausted' : 'active',
    },
  };
}

export async function fallbackGetProviderProfile(): Promise<ProviderProfile> {
  const sess = getFallbackSession();
  if (!sess || sess.role !== 'provider') {
    throw new Error('Sesión no iniciada.');
  }
  const all = await getMergedProviders();
  const found = all.find((p) => p.id === sess.providerId);
  if (!found) {
    throw new Error('Perfil de proveedor no encontrado.');
  }
  return found;
}

export async function fallbackGetInvitationShare(): Promise<InvitationShareInfo | null> {
  const sess = getFallbackSession();
  if (!sess || sess.role !== 'provider') return null;
  const accounts = readJson<LocalAccount[]>(LOCAL_ACCOUNTS_KEY, []);
  const acc = accounts.find((a) => a.id === sess.accountId);
  if (!acc || !acc.invitationToken) return null;
  const usageMap = readJson<Record<string, number>>(LOCAL_INVITES_KEY, {});
  const usedCount = usageMap[acc.invitationToken] ?? 1;
  return {
    code: `CSV-${acc.invitationToken.slice(0, 6).toUpperCase()}`,
    token: acc.invitationToken,
    maxUses: 3,
    usedCount,
    remainingUses: Math.max(0, 3 - usedCount),
    status: usedCount >= 3 ? 'exhausted' : 'active',
  };
}

export async function fallbackSaveProviderProfile(data: {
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
}): Promise<ProviderProfile> {
  const current = await fallbackGetProviderProfile();
  const { TEMP_DEMO_CATEGORIES, TEMP_DEMO_CITIES } = await import('../data/tempDemoDirectory');
  const category = TEMP_DEMO_CATEGORIES.find((c) => c.id === data.categoryId);
  const originCity = TEMP_DEMO_CITIES.find((c) => c.id === data.originCityId);
  const coverageCities = data.coverageCityIds
    .map((cid) => TEMP_DEMO_CITIES.find((c) => c.id === cid))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({ id: c.id, name: c.name }));

  const updated: ProviderProfile = {
    ...current,
    businessName: data.businessName.trim(),
    categoryId: data.categoryId,
    categoryName: category?.name || current.categoryName || '',
    contactPerson: data.contactPerson.trim(),
    phone: data.phone.trim(),
    email: data.email.trim(),
    logoUrl: data.logoUrl,
    description: data.description.trim(),
    originCityId: data.originCityId,
    originCityName: originCity?.name || '',
    coverageCities,
    socialLinks: data.socialLinks
      .filter((s) => s.networkName.trim() && s.url.trim())
      .slice(0, 3)
      .map((s, idx) => ({ id: `soc_local_${idx}`, networkName: s.networkName.trim(), url: s.url.trim() })),
    isPublished: data.isPublished !== undefined ? data.isPublished : current.isPublished,
    profileCompleted: Boolean(data.businessName.trim() && data.categoryId && data.originCityId && data.phone.trim()),
    updatedAt: new Date().toISOString(),
  };
  saveProviderOverride(updated);

  const sess = getFallbackSession();
  if (sess && sess.role === 'provider') {
    writeJson(SESSION_KEY, { ...sess, businessName: updated.businessName, email: updated.email || sess.email });
  }
  return updated;
}

export async function fallbackSavePackage(data: {
  id?: string;
  name: string;
  description: string;
  photoUrl: string;
  price: number | null;
  currency: string;
  includedServices: string[];
  conditions: string;
  isPublished: boolean;
}): Promise<ProviderPackage[]> {
  const current = await fallbackGetProviderProfile();
  let packages = [...current.packages];
  if (data.id) {
    packages = packages.map((pk) =>
      pk.id === data.id
        ? {
            ...pk,
            name: data.name,
            description: data.description,
            photoUrl: data.photoUrl,
            price: data.price,
            currency: data.currency,
            includedServices: data.includedServices,
            conditions: data.conditions,
            isPublished: data.isPublished,
            updatedAt: new Date().toISOString(),
          }
        : pk,
    );
  } else {
    packages.push({
      id: `pkg_local_${Date.now()}`,
      providerId: current.id,
      name: data.name,
      description: data.description,
      photoUrl: data.photoUrl,
      price: data.price,
      currency: data.currency,
      includedServices: data.includedServices,
      conditions: data.conditions,
      sortOrder: packages.length + 1,
      isPublished: data.isPublished,
      createdAt: new Date().toISOString(),
    });
  }
  saveProviderOverride({ ...current, packages });
  return packages;
}

export async function fallbackReorderPackages(orderedIds: string[]): Promise<ProviderPackage[]> {
  const current = await fallbackGetProviderProfile();
  const map = new Map(current.packages.map((p) => [p.id, p]));
  const reordered = orderedIds
    .map((id, idx) => {
      const item = map.get(id);
      return item ? { ...item, sortOrder: idx + 1 } : null;
    })
    .filter((p): p is ProviderPackage => Boolean(p));
  saveProviderOverride({ ...current, packages: reordered });
  return reordered;
}

export async function fallbackDeletePackage(id: string): Promise<ProviderPackage[]> {
  const current = await fallbackGetProviderProfile();
  const packages = current.packages.filter((p) => p.id !== id);
  saveProviderOverride({ ...current, packages });
  return packages;
}

export async function fallbackSaveAdditional(data: {
  id?: string;
  name: string;
  description: string;
  price: number | null;
  currency: string;
  photoUrl: string;
  isPublished: boolean;
}): Promise<ProviderAdditional[]> {
  const current = await fallbackGetProviderProfile();
  let additionals = [...current.additionals];
  if (data.id) {
    additionals = additionals.map((ad) =>
      ad.id === data.id
        ? {
            ...ad,
            name: data.name,
            description: data.description,
            price: data.price,
            currency: data.currency,
            photoUrl: data.photoUrl,
            isPublished: data.isPublished,
            updatedAt: new Date().toISOString(),
          }
        : ad,
    );
  } else {
    additionals.push({
      id: `add_local_${Date.now()}`,
      providerId: current.id,
      name: data.name,
      description: data.description,
      price: data.price,
      currency: data.currency,
      photoUrl: data.photoUrl,
      sortOrder: additionals.length + 1,
      isPublished: data.isPublished,
      createdAt: new Date().toISOString(),
    });
  }
  saveProviderOverride({ ...current, additionals });
  return additionals;
}

export async function fallbackDeleteAdditional(id: string): Promise<ProviderAdditional[]> {
  const current = await fallbackGetProviderProfile();
  const additionals = current.additionals.filter((a) => a.id !== id);
  saveProviderOverride({ ...current, additionals });
  return additionals;
}

export async function fallbackCreateAllyInvitation(): Promise<InvitationShareInfo> {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const token = `ally_${hex}`;
  const code = `CSV-${hex.slice(0, 6).toUpperCase()}`;
  const usageMap = readJson<Record<string, number>>(LOCAL_INVITES_KEY, {});
  usageMap[token] = 0;
  writeJson(LOCAL_INVITES_KEY, usageMap);
  return {
    code,
    token,
    maxUses: 3,
    usedCount: 0,
    remainingUses: 3,
    status: 'active',
  };
}
