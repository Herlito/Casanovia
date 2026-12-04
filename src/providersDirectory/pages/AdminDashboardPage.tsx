import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Ban,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  FolderTree,
  KeyRound,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import {
  ConfirmModal,
  CopyButton,
  ImageUploadField,
  InvitationStatusLabel,
  NEU_BTN,
  NEU_BTN_PRIMARY,
  NEU_CANVAS,
  NEU_CARD,
  NEU_CARD_SM,
  NEU_INPUT,
  NEU_INSET,
  NEU_LABEL,
  ProviderStatusLabel,
  formatPackagePrice,
} from '../components/NeumorphicUI';
import { ProviderProfilePreview } from '../components/ProviderProfilePreview';
import type {
  DirectoryCategory,
  DirectoryCity,
  DirectoryStats,
  PaginationInfo,
  ProviderAdditional,
  ProviderInvitation,
  ProviderPackage,
  ProviderProfile,
  ProviderSocialLink,
  ProviderStatus,
  ProviderSummary,
} from '../types';

const CURRENCY_OPTIONS = ['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'];
const SOCIAL_NETWORK_OPTIONS = ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'Pinterest', 'Otra'];

type AdminTab = 'overview' | 'providers' | 'invitations' | 'catalogs';

function tabFromPath(pathname: string): AdminTab {
  if (pathname.startsWith('/directorio-proveedores/listado')) return 'providers';
  if (pathname.startsWith('/directorio-proveedores/invitaciones')) return 'invitations';
  return 'overview';
}

export function AdminDashboardPage({
  pathname,
  navigate,
}: {
  pathname: string;
  navigate: (path: string) => void;
}) {
  const { session, logout } = useDirectoryAuth();
  const [tab, setTab] = useState<AdminTab>(() => tabFromPath(pathname));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [stats, setStats] = useState<DirectoryStats | null>(null);
  const [categories, setCategories] = useState<DirectoryCategory[]>([]);
  const [cities, setCities] = useState<DirectoryCity[]>([]);

  // Providers directory filters & list
  const [providers, setProviders] = useState<ProviderSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [originCityFilter, setOriginCityFilter] = useState('');
  const [coverageCityFilter, setCoverageCityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [sortBy, setSortBy] = useState<'created_at' | 'business_name' | 'origin_city_name' | 'status'>('created_at');
  const [sortDir, setSortDir] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);

  // Inspect profile modal
  const [inspectingProvider, setInspectingProvider] = useState<ProviderProfile | null>(null);
  const [loadingInspect, setLoadingInspect] = useState(false);

  // Create / Edit provider modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<'general' | 'packages' | 'additionals' | 'credentials'>('general');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingProvider, setEditingProvider] = useState<ProviderProfile | null>(null);
  const [edBusinessName, setEdBusinessName] = useState('');
  const [edCategoryId, setEdCategoryId] = useState('');
  const [edContactPerson, setEdContactPerson] = useState('');
  const [edPhone, setEdPhone] = useState('');
  const [edEmail, setEdEmail] = useState('');
  const [edLogoUrl, setEdLogoUrl] = useState('');
  const [edDescription, setEdDescription] = useState('');
  const [edOriginCityId, setEdOriginCityId] = useState('');
  const [edCoverageIds, setEdCoverageIds] = useState<string[]>([]);
  const [edSocials, setEdSocials] = useState<ProviderSocialLink[]>([]);
  const [edStatus, setEdStatus] = useState<ProviderStatus>('active');
  const [savingEditor, setSavingEditor] = useState(false);

  // Admin credentials form inside editor
  const [credUsername, setCredUsername] = useState('');
  const [credEmail, setCredEmail] = useState('');
  const [credPassword, setCredPassword] = useState('');
  const [showCredPassword, setShowCredPassword] = useState(false);
  const [savingCreds, setSavingCreds] = useState(false);
  const [savedCredSummary, setSavedCredSummary] = useState<string | null>(null);
  const [credFeedback, setCredFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Admin package form inside editor
  const [admPkgOpen, setAdmPkgOpen] = useState(false);
  const [admPkgId, setAdmPkgId] = useState<string | null>(null);
  const [admPkgName, setAdmPkgName] = useState('');
  const [admPkgDesc, setAdmPkgDesc] = useState('');
  const [admPkgPhoto, setAdmPkgPhoto] = useState('');
  const [admPkgPrice, setAdmPkgPrice] = useState('');
  const [admPkgCurrency, setAdmPkgCurrency] = useState('PEN');
  const [admPkgIncludedText, setAdmPkgIncludedText] = useState('');
  const [admPkgConditions, setAdmPkgConditions] = useState('');
  const [admPkgPublished, setAdmPkgPublished] = useState(true);
  const [savingAdmPkg, setSavingAdmPkg] = useState(false);

  // Admin additional form inside editor
  const [admAddOpen, setAdmAddOpen] = useState(false);
  const [admAddId, setAdmAddId] = useState<string | null>(null);
  const [admAddName, setAdmAddName] = useState('');
  const [admAddDesc, setAdmAddDesc] = useState('');
  const [admAddPhoto, setAdmAddPhoto] = useState('');
  const [admAddPrice, setAdmAddPrice] = useState('');
  const [admAddCurrency, setAdmAddCurrency] = useState('PEN');
  const [admAddPublished, setAdmAddPublished] = useState(true);
  const [savingAdmAdd, setSavingAdmAdd] = useState(false);

  // Invitations
  const [invitations, setInvitations] = useState<ProviderInvitation[]>([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);
  const [invNotes, setInvNotes] = useState('');
  const [invExpiryDays, setInvExpiryDays] = useState('');
  const [creatingInv, setCreatingInv] = useState(false);

  // Catalogs (Categories & Cities)
  const [catEditId, setCatEditId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catActive, setCatActive] = useState(true);
  const [savingCat, setSavingCat] = useState(false);

  const [newCityName, setNewCityName] = useState('');
  const [newCityRegion, setNewCityRegion] = useState('');
  const [savingCity, setSavingCity] = useState(false);

  // Confirm actions
  const [confirmState, setConfirmState] = useState<{
    type: 'delete_provider' | 'revoke_invitation';
    id: string;
    label: string;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    const t = tabFromPath(pathname);
    if (pathname.startsWith('/directorio-proveedores/listado') || pathname.startsWith('/directorio-proveedores/invitaciones') || pathname === '/directorio-proveedores') {
      setTab(t);
    }
  }, [pathname]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const loadStatsAndCatalogs = useCallback(async () => {
    try {
      const [statsRes, catRes] = await Promise.all([
        directoryApi.getAdminStats(),
        directoryApi.getAdminCatalogs(),
      ]);
      setStats(statsRes.stats);
      setCategories(catRes.categories);
      setCities(catRes.cities);
    } catch (err: any) {
      showToast('err', err?.message || 'Error al cargar métricas y catálogos.');
    }
  }, []);

  const loadProviders = useCallback(async () => {
    setLoadingProviders(true);
    try {
      const res = await directoryApi.listProviders({
        originCityId: originCityFilter || undefined,
        coverageCityId: coverageCityFilter || undefined,
        categoryId: categoryFilter || undefined,
        status: statusFilter || undefined,
        search: searchFilter.trim() || undefined,
        sortBy,
        sortDir,
        page,
        limit: 12,
      });
      setProviders(res.providers);
      setPagination(res.pagination);
    } catch (err: any) {
      showToast('err', err?.message || 'Error al cargar proveedores.');
    } finally {
      setLoadingProviders(false);
    }
  }, [originCityFilter, coverageCityFilter, categoryFilter, statusFilter, searchFilter, sortBy, sortDir, page]);

  const loadInvitations = useCallback(async () => {
    setLoadingInvitations(true);
    try {
      const res = await directoryApi.listInvitations();
      setInvitations(res.invitations);
    } catch (err: any) {
      showToast('err', err?.message || 'Error al cargar invitaciones.');
    } finally {
      setLoadingInvitations(false);
    }
  }, []);

  useEffect(() => {
    void loadStatsAndCatalogs();
  }, [loadStatsAndCatalogs]);

  useEffect(() => {
    if (tab === 'providers' || tab === 'overview') {
      void loadProviders();
    }
  }, [tab, loadProviders]);

  useEffect(() => {
    if (tab === 'invitations' || tab === 'overview') {
      void loadInvitations();
    }
  }, [tab, loadInvitations]);

  const switchTab = (nextTab: AdminTab, routePath: string) => {
    setTab(nextTab);
    setMobileMenuOpen(false);
    if (routePath !== pathname) {
      navigate(routePath);
    }
  };

  const openInspect = async (id: string) => {
    setLoadingInspect(true);
    try {
      const res = await directoryApi.getAdminProvider(id);
      setInspectingProvider(res.provider);
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo abrir el perfil.');
    } finally {
      setLoadingInspect(false);
    }
  };

  const suggestUsernameFromName = (name: string) =>
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.+|\.+$/g, '')
      .slice(0, 30) || 'proveedor';

  const openCreateEditor = () => {
    setEditingId(null);
    setEditingProvider(null);
    setEditorTab('general');
    setEdBusinessName('');
    setEdCategoryId('');
    setEdContactPerson('');
    setEdPhone('');
    setEdEmail('');
    setEdLogoUrl('');
    setEdDescription('');
    setEdOriginCityId('');
    setEdCoverageIds([]);
    setEdSocials([]);
    setEdStatus('active');
    setCredUsername('');
    setCredEmail('');
    setCredPassword('');
    setSavedCredSummary(null);
    setCredFeedback(null);
    setAdmPkgOpen(false);
    setAdmAddOpen(false);
    setEditorOpen(true);
  };

  const openEditEditor = async (
    id: string,
    initialTab: 'general' | 'packages' | 'additionals' | 'credentials' = 'general',
  ) => {
    try {
      const res = await directoryApi.getAdminProvider(id);
      const p = res.provider;
      setEditingId(p.id);
      setEditingProvider(p);
      setEditorTab(initialTab);
      setEdBusinessName(p.businessName);
      setEdCategoryId(p.categoryId);
      setEdContactPerson(p.contactPerson);
      setEdPhone(p.phone);
      setEdEmail(p.email);
      setEdLogoUrl(p.logoUrl);
      setEdDescription(p.description);
      setEdOriginCityId(p.originCityId);
      setEdCoverageIds(p.coverageCities.map((c) => c.id));
      setEdSocials(p.socialLinks.map((s) => ({ networkName: s.networkName, url: s.url })));
      setEdStatus(p.status);
      setCredUsername(p.accountUsername || suggestUsernameFromName(p.businessName));
      setCredEmail(p.email || '');
      setCredPassword('');
      setShowCredPassword(false);
      setSavedCredSummary(null);
      setCredFeedback(null);
      setAdmPkgOpen(false);
      setAdmAddOpen(false);
      setEditorOpen(true);
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo cargar para editar.');
    }
  };

  const generateSecurePassword = () => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz';
    const digits = '23456789';
    const all = letters + digits;
    const bytes = new Uint32Array(12);
    window.crypto.getRandomValues(bytes);
    const chars = Array.from(bytes, (b, i) => {
      if (i === 0) return letters[b % letters.length];
      if (i === 1) return digits[b % digits.length];
      return all[b % all.length];
    });
    setCredPassword(chars.join(''));
    setShowCredPassword(true);
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editingProvider) return;
    setCredFeedback(null);

    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(credUsername.trim())) {
      const msg = 'El usuario debe tener entre 3 y 40 caracteres (letras, números, punto o guion).';
      setCredFeedback({ type: 'err', text: msg });
      showToast('err', msg);
      return;
    }
    if (!credEmail.includes('@')) {
      const msg = 'Ingresa un correo electrónico válido para el acceso.';
      setCredFeedback({ type: 'err', text: msg });
      showToast('err', msg);
      return;
    }
    if (!editingProvider.accountId && !credPassword) {
      const msg = 'Define una contraseña inicial para crear la cuenta del proveedor.';
      setCredFeedback({ type: 'err', text: msg });
      showToast('err', msg);
      return;
    }
    if (credPassword && (credPassword.length < 8 || !/[A-Za-z]/.test(credPassword) || !/\d/.test(credPassword))) {
      const msg = 'La contraseña debe tener mínimo 8 caracteres e incluir al menos una letra y un número.';
      setCredFeedback({ type: 'err', text: msg });
      showToast('err', msg);
      return;
    }
    setSavingCreds(true);
    try {
      const res = await directoryApi.adminSetProviderCredentials({
        providerId: editingId,
        username: credUsername.trim(),
        email: credEmail.trim(),
        password: credPassword,
      });
      syncUpdatedProviderInState(res.provider);
      const loginUrl =
        typeof window !== 'undefined' ? `${window.location.origin}/proveedor/login` : '/proveedor/login';
      if (credPassword) {
        setSavedCredSummary(
          `Portal: ${loginUrl} | Usuario: ${credUsername.trim()} | Correo: ${credEmail.trim()} | Clave: ${credPassword}`,
        );
      } else {
        setSavedCredSummary(null);
      }
      setCredPassword('');
      const okMsg = 'Credenciales guardadas. El proveedor ya puede ingresar en /proveedor/login.';
      setCredFeedback({ type: 'ok', text: okMsg });
      showToast('ok', okMsg);
    } catch (err: any) {
      const errMsg = err?.message || 'No se pudieron guardar las credenciales.';
      setCredFeedback({ type: 'err', text: errMsg });
      showToast('err', errMsg);
    } finally {
      setSavingCreds(false);
    }
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (edBusinessName.trim().length < 2) {
      showToast('err', 'El nombre comercial es obligatorio.');
      return;
    }
    setSavingEditor(true);
    try {
      const payload = {
        businessName: edBusinessName.trim(),
        categoryId: edCategoryId,
        contactPerson: edContactPerson.trim(),
        phone: edPhone.trim(),
        email: edEmail.trim(),
        logoUrl: edLogoUrl,
        description: edDescription.trim(),
        originCityId: edOriginCityId,
        coverageCityIds: edCoverageIds,
        socialLinks: edSocials.filter((s) => s.networkName.trim() || s.url.trim()),
        status: edStatus,
      };
      if (editingId) {
        const res = await directoryApi.adminUpdateProvider({ id: editingId, ...payload });
        setEditingProvider(res.provider);
        showToast('ok', 'Proveedor actualizado.');
        await Promise.all([loadProviders(), loadStatsAndCatalogs()]);
      } else {
        const res = await directoryApi.adminCreateProvider(payload);
        setEditingId(res.provider.id);
        setEditingProvider(res.provider);
        setEditorTab('packages');
        showToast('ok', 'Proveedor creado. Ahora puedes agregar sus paquetes y servicios adicionales.');
        await Promise.all([loadProviders(), loadStatsAndCatalogs()]);
      }
    } catch (err: any) {
      showToast('err', err?.message || 'Error al guardar el proveedor.');
    } finally {
      setSavingEditor(false);
    }
  };

  const syncUpdatedProviderInState = (updated: ProviderProfile) => {
    setEditingProvider(updated);
    if (inspectingProvider?.id === updated.id) {
      setInspectingProvider(updated);
    }
    void loadProviders();
    void loadStatsAndCatalogs();
  };

  const openNewAdmPkg = () => {
    setAdmPkgId(null);
    setAdmPkgName('');
    setAdmPkgDesc('');
    setAdmPkgPhoto('');
    setAdmPkgPrice('');
    setAdmPkgCurrency('PEN');
    setAdmPkgIncludedText('');
    setAdmPkgConditions('');
    setAdmPkgPublished(true);
    setAdmPkgOpen(true);
  };

  const openEditAdmPkg = (pkg: ProviderPackage) => {
    setAdmPkgId(pkg.id);
    setAdmPkgName(pkg.name);
    setAdmPkgDesc(pkg.description);
    setAdmPkgPhoto(pkg.photoUrl);
    setAdmPkgPrice(pkg.price !== null ? String(pkg.price) : '');
    setAdmPkgCurrency(pkg.currency || 'PEN');
    setAdmPkgIncludedText(pkg.includedServices.join('\n'));
    setAdmPkgConditions(pkg.conditions);
    setAdmPkgPublished(pkg.isPublished);
    setAdmPkgOpen(true);
  };

  const handleSaveAdmPkg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    if (admPkgName.trim().length < 2) {
      showToast('err', 'El nombre del paquete es obligatorio.');
      return;
    }
    const parsedPrice = admPkgPrice.trim() === '' ? null : Number(admPkgPrice);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      showToast('err', 'Precio inválido o déjalo vacío para "Consultar precio".');
      return;
    }
    setSavingAdmPkg(true);
    try {
      const includedServices = admPkgIncludedText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const res = await directoryApi.adminSavePackage({
        providerId: editingId,
        id: admPkgId || undefined,
        name: admPkgName.trim(),
        description: admPkgDesc.trim(),
        photoUrl: admPkgPhoto,
        price: parsedPrice,
        currency: admPkgCurrency,
        includedServices,
        conditions: admPkgConditions.trim(),
        isPublished: admPkgPublished,
      });
      syncUpdatedProviderInState(res.provider);
      setAdmPkgOpen(false);
      showToast('ok', admPkgId ? 'Paquete actualizado.' : 'Paquete agregado al proveedor.');
    } catch (err: any) {
      showToast('err', err?.message || 'Error al guardar el paquete.');
    } finally {
      setSavingAdmPkg(false);
    }
  };

  const handleMoveAdmPkg = async (idx: number, dir: -1 | 1) => {
    if (!editingId || !editingProvider) return;
    const list = [...editingProvider.packages];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(target, 0, moved);
    setEditingProvider({ ...editingProvider, packages: list });
    try {
      const res = await directoryApi.adminReorderPackages(
        editingId,
        list.map((p) => p.id),
      );
      syncUpdatedProviderInState(res.provider);
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo reordenar.');
    }
  };

  const handleDeleteAdmPkg = async (pkgId: string) => {
    if (!editingId) return;
    try {
      const res = await directoryApi.adminDeletePackage(editingId, pkgId);
      syncUpdatedProviderInState(res.provider);
      showToast('ok', 'Paquete eliminado.');
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo eliminar el paquete.');
    }
  };

  const openNewAdmAdd = () => {
    setAdmAddId(null);
    setAdmAddName('');
    setAdmAddDesc('');
    setAdmAddPhoto('');
    setAdmAddPrice('');
    setAdmAddCurrency('PEN');
    setAdmAddPublished(true);
    setAdmAddOpen(true);
  };

  const openEditAdmAdd = (add: ProviderAdditional) => {
    setAdmAddId(add.id);
    setAdmAddName(add.name);
    setAdmAddDesc(add.description);
    setAdmAddPhoto(add.photoUrl);
    setAdmAddPrice(add.price !== null ? String(add.price) : '');
    setAdmAddCurrency(add.currency || 'PEN');
    setAdmAddPublished(add.isPublished);
    setAdmAddOpen(true);
  };

  const handleSaveAdmAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    if (admAddName.trim().length < 2) {
      showToast('err', 'El nombre del servicio adicional es obligatorio.');
      return;
    }
    const parsedPrice = admAddPrice.trim() === '' ? null : Number(admAddPrice);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      showToast('err', 'Precio inválido o déjalo vacío para "Consultar precio".');
      return;
    }
    setSavingAdmAdd(true);
    try {
      const res = await directoryApi.adminSaveAdditional({
        providerId: editingId,
        id: admAddId || undefined,
        name: admAddName.trim(),
        description: admAddDesc.trim(),
        photoUrl: admAddPhoto,
        price: parsedPrice,
        currency: admAddCurrency,
        isPublished: admAddPublished,
      });
      syncUpdatedProviderInState(res.provider);
      setAdmAddOpen(false);
      showToast('ok', admAddId ? 'Servicio adicional actualizado.' : 'Servicio adicional agregado.');
    } catch (err: any) {
      showToast('err', err?.message || 'Error al guardar el servicio adicional.');
    } finally {
      setSavingAdmAdd(false);
    }
  };

  const handleDeleteAdmAdd = async (addId: string) => {
    if (!editingId) return;
    try {
      const res = await directoryApi.adminDeleteAdditional(editingId, addId);
      syncUpdatedProviderInState(res.provider);
      showToast('ok', 'Servicio adicional eliminado.');
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo eliminar el servicio adicional.');
    }
  };

  const handleStatusChange = async (id: string, status: ProviderStatus) => {
    try {
      await directoryApi.adminSetProviderStatus(id, status);
      showToast('ok', `Estado actualizado a ${status}.`);
      if (inspectingProvider?.id === id) {
        setInspectingProvider({ ...inspectingProvider, status, isPublished: status === 'active' });
      }
      await Promise.all([loadProviders(), loadStatsAndCatalogs()]);
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo actualizar el estado.');
    }
  };

  const handleCreateInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingInv(true);
    try {
      const days = invExpiryDays.trim() ? Number(invExpiryDays) : null;
      await directoryApi.createInvitation({
        notes: invNotes.trim(),
        expiresInDays: days && days > 0 ? days : null,
      });
      setInvNotes('');
      setInvExpiryDays('');
      showToast('ok', 'Enlace de invitación generado (3 cupos disponibles).');
      await Promise.all([loadInvitations(), loadStatsAndCatalogs()]);
    } catch (err: any) {
      showToast('err', err?.message || 'Error al generar invitación.');
    } finally {
      setCreatingInv(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      if (confirmState.type === 'delete_provider') {
        await directoryApi.adminDeleteProvider(confirmState.id);
        showToast('ok', 'Proveedor eliminado del directorio.');
        if (inspectingProvider?.id === confirmState.id) setInspectingProvider(null);
        await Promise.all([loadProviders(), loadStatsAndCatalogs()]);
      } else {
        await directoryApi.revokeInvitation(confirmState.id);
        showToast('ok', 'Invitación revocada.');
        await Promise.all([loadInvitations(), loadStatsAndCatalogs()]);
      }
      setConfirmState(null);
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo completar la acción.');
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (catName.trim().length < 2) {
      showToast('err', 'Indica el nombre de la categoría.');
      return;
    }
    setSavingCat(true);
    try {
      await directoryApi.adminSaveCategory({
        id: catEditId || undefined,
        name: catName.trim(),
        description: catDesc.trim(),
        isActive: catActive,
      });
      setCatEditId(null);
      setCatName('');
      setCatDesc('');
      setCatActive(true);
      showToast('ok', 'Categoría guardada.');
      await loadStatsAndCatalogs();
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo guardar la categoría.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newCityName.trim().length < 2) {
      showToast('err', 'Indica el nombre de la ciudad.');
      return;
    }
    setSavingCity(true);
    try {
      await directoryApi.adminAddCity({
        name: newCityName.trim(),
        region: newCityRegion.trim(),
        country: 'Perú',
      });
      setNewCityName('');
      setNewCityRegion('');
      showToast('ok', 'Ciudad agregada al catálogo.');
      await loadStatsAndCatalogs();
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo agregar la ciudad.');
    } finally {
      setSavingCity(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/directorio-proveedores');
  };

  const buildInviteUrl = (token: string) =>
    typeof window !== 'undefined'
      ? `${window.location.origin}/proveedor/registro?token=${encodeURIComponent(token)}`
      : `/proveedor/registro?token=${encodeURIComponent(token)}`;

  const navItems: Array<{
    id: AdminTab;
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Resumen', path: '/directorio-proveedores', icon: LayoutDashboard },
    { id: 'providers', label: 'Directorio', path: '/directorio-proveedores/listado', icon: Users },
    { id: 'invitations', label: 'Invitaciones', path: '/directorio-proveedores/invitaciones', icon: Link2 },
    { id: 'catalogs', label: 'Catálogos', path: '/directorio-proveedores', icon: FolderTree },
  ];

  return (
    <div className={`${NEU_CANVAS} min-h-screen text-gray-800`}>
      {/* Topbar */}
      <header className="sticky top-0 z-30 bg-[#EBEBEB]/95 backdrop-blur-sm border-b border-gray-300/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`${NEU_BTN} !p-2 lg:hidden`}
              aria-label="Abrir navegación"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-gray-800" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.22em]">
                CASANOVIA | Directorio de Proveedores
              </div>
              <div className="text-sm font-bold text-gray-900 truncate">
                Administración Central ({session?.username})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => navigate('/proveedores')} className={`${NEU_BTN} text-xs px-3 py-2`}>
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver /proveedores</span>
            </button>
            <button type="button" onClick={openCreateEditor} className={NEU_BTN_PRIMARY}>
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Registrar proveedor</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {toast && (
          <div
            className={`fixed top-5 right-5 z-[80] max-w-md p-4 rounded-2xl text-sm font-semibold flex items-center justify-between gap-3 shadow-[8px_8px_18px_rgba(0,0,0,0.16)] ${
              toast.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)} className="p-1 cursor-pointer shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Sidebar */}
          <aside
            className={`lg:col-span-3 ${
              mobileMenuOpen ? 'block' : 'hidden lg:block'
            } ${NEU_CARD} p-4 space-y-1.5 lg:sticky lg:top-24`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id, item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer text-left ${
                    active
                      ? 'bg-[#EBEBEB] text-gray-900 shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff]'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/30'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-gray-300/60">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-rose-600 hover:bg-rose-50/60 transition-all cursor-pointer text-left"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </aside>

          {/* Main Area */}
          <main className="lg:col-span-9 space-y-6">
            {/* TAB: RESUMEN */}
            {tab === 'overview' && (
              <>
                <div className={`${NEU_CARD} p-6 sm:p-8`}>
                  <h1
                    className="text-2xl sm:text-3xl font-bold text-gray-900"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Resumen del Directorio
                  </h1>
                  <p className="text-xs text-gray-600 mt-1">
                    Base de datos centralizada e independiente de proveedores de bodas y eventos
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                    {[
                      { label: 'Total proveedores', val: stats?.totalProviders ?? 0 },
                      { label: 'Activos', val: stats?.activeProviders ?? 0 },
                      { label: 'Pendientes', val: stats?.pendingProviders ?? 0 },
                      { label: 'Suspendidos', val: stats?.suspendedProviders ?? 0 },
                      { label: 'Categorías activas', val: stats?.totalCategories ?? 0 },
                      { label: 'Paquetes publicados', val: stats?.totalPackages ?? 0 },
                      { label: 'Invitaciones activas', val: stats?.activeInvitations ?? 0 },
                      { label: 'Invitaciones agotadas', val: stats?.exhaustedInvitations ?? 0 },
                    ].map((kpi) => (
                      <div key={kpi.label} className={`${NEU_CARD_SM} p-4`}>
                        <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                          {kpi.label}
                        </div>
                        <div className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2 tabular-nums">
                          {kpi.val}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-gray-300/60">
                    <button
                      type="button"
                      onClick={() => switchTab('invitations', '/directorio-proveedores/invitaciones')}
                      className={NEU_BTN_PRIMARY}
                    >
                      <Link2 className="w-4 h-4" />
                      <span>Generar enlace de invitación</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('providers', '/directorio-proveedores/listado')}
                      className={NEU_BTN}
                    >
                      <Users className="w-4 h-4" />
                      <span>Explorar directorio completo</span>
                    </button>
                  </div>
                </div>

                {/* Últimos registros */}
                <div className={`${NEU_CARD} p-6 sm:p-8`}>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h2
                      className="text-xl font-bold text-gray-900"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Proveedores recientes
                    </h2>
                    <button
                      type="button"
                      onClick={() => switchTab('providers', '/directorio-proveedores/listado')}
                      className="text-xs font-bold text-gray-600 hover:text-gray-900 underline cursor-pointer"
                    >
                      Ver listado completo
                    </button>
                  </div>
                  {providers.length === 0 ? (
                    <div className={`${NEU_INSET} p-8 text-center text-sm text-gray-500`}>
                      Aún no hay proveedores registrados. Genera una invitación o registra uno manualmente.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {providers.slice(0, 6).map((p) => (
                        <div key={p.id} className={`${NEU_CARD_SM} p-4 flex items-center justify-between gap-3`}>
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-xl bg-white/60 overflow-hidden flex items-center justify-center shrink-0">
                              {p.logoUrl ? (
                                <img src={p.logoUrl} alt={p.businessName} className="w-full h-full object-cover" />
                              ) : (
                                <Building2 className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-gray-900 truncate">{p.businessName}</div>
                              <div className="text-xs text-gray-500 truncate">
                                {p.categoryName || 'Sin categoría'} · {p.originCityName || 'Sin ciudad'}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <ProviderStatusLabel status={p.status} />
                                {p.accountId ? (
                                  <span className="text-[11px] font-semibold text-emerald-700">
                                    Acceso: {p.accountUsername}
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-semibold text-amber-700">
                                    Sin clave configurada
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditEditor(p.id, 'credentials')}
                              className={`${NEU_BTN} text-xs px-2.5 py-2`}
                              title="Definir usuario y clave de acceso"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Clave</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditEditor(p.id, 'packages')}
                              className={`${NEU_BTN} text-xs px-2.5 py-2`}
                              title="Gestionar paquetes y adicionales"
                            >
                              <Package className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Paquetes</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openInspect(p.id)}
                              className={`${NEU_BTN} !p-2.5`}
                              aria-label={`Ver ${p.businessName}`}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* TAB: DIRECTORIO */}
            {tab === 'providers' && (
              <div className={`${NEU_CARD} p-6 sm:p-8 space-y-6`}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1
                      className="text-2xl font-bold text-gray-900"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Listado de Proveedores
                    </h1>
                    <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                      {pagination.total} {pagination.total === 1 ? 'proveedor encontrado' : 'proveedores encontrados'}
                    </p>
                  </div>
                  <button type="button" onClick={openCreateEditor} className={NEU_BTN_PRIMARY}>
                    <Plus className="w-4 h-4" />
                    <span>Nuevo proveedor manual</span>
                  </button>
                </div>

                {/* Filtros */}
                <div className={`${NEU_INSET} p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3`}>
                  <div className="lg:col-span-2 relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="text"
                      value={searchFilter}
                      onChange={(e) => {
                        setSearchFilter(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Buscar por marca o contacto..."
                      className={`${NEU_INPUT} !pl-10 !py-2.5`}
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setPage(1);
                    }}
                    className={`${NEU_INPUT} !py-2.5`}
                    aria-label="Filtrar por categoría"
                  >
                    <option value="">Todas las categorías</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={coverageCityFilter}
                    onChange={(e) => {
                      setCoverageCityFilter(e.target.value);
                      setPage(1);
                    }}
                    className={`${NEU_INPUT} !py-2.5`}
                    aria-label="Filtrar por cobertura"
                  >
                    <option value="">Toda cobertura geográfica</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        Cobertura: {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                    className={`${NEU_INPUT} !py-2.5`}
                    aria-label="Filtrar por estado"
                  >
                    <option value="">Todos los estados</option>
                    <option value="active">Activos</option>
                    <option value="pending">Pendientes</option>
                    <option value="suspended">Suspendidos</option>
                    <option value="inactive">Inactivos</option>
                  </select>
                </div>

                {/* Ciudad origen + orden */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-500 uppercase tracking-wider">Origen:</span>
                    <select
                      value={originCityFilter}
                      onChange={(e) => {
                        setOriginCityFilter(e.target.value);
                        setPage(1);
                      }}
                      className={`${NEU_INPUT} !w-auto !py-1.5 !px-3 text-xs`}
                    >
                      <option value="">Todas las ciudades</option>
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-500 uppercase tracking-wider">Orden:</span>
                    <select
                      value={`${sortBy}:${sortDir}`}
                      onChange={(e) => {
                        const [sb, sd] = e.target.value.split(':') as any;
                        setSortBy(sb);
                        setSortDir(sd);
                      }}
                      className={`${NEU_INPUT} !w-auto !py-1.5 !px-3 text-xs`}
                    >
                      <option value="created_at:DESC">Más recientes</option>
                      <option value="business_name:ASC">Nombre (A-Z)</option>
                      <option value="origin_city_name:ASC">Ciudad origen (A-Z)</option>
                      <option value="status:ASC">Estado</option>
                    </select>
                  </div>
                </div>

                {/* Tabla / Lista */}
                {loadingProviders ? (
                  <div className="py-12 text-center">
                    <Loader2 className="w-7 h-7 animate-spin mx-auto text-gray-600" />
                  </div>
                ) : providers.length === 0 ? (
                  <div className={`${NEU_INSET} p-8 text-center text-sm text-gray-500`}>
                    No hay proveedores que coincidan con los filtros seleccionados.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {providers.map((p) => (
                      <div
                        key={p.id}
                        className={`${NEU_CARD_SM} p-4 flex flex-col md:flex-row md:items-center justify-between gap-4`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <div className="w-14 h-14 rounded-2xl bg-white/60 overflow-hidden flex items-center justify-center shrink-0">
                            {p.logoUrl ? (
                              <img src={p.logoUrl} alt={p.businessName} className="w-full h-full object-cover" />
                            ) : (
                              <Building2 className="w-6 h-6 text-gray-400" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-gray-900">{p.businessName}</h3>
                              <ProviderStatusLabel status={p.status} />
                              {p.accountId ? (
                                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg">
                                  Acceso: {p.accountUsername}
                                </span>
                              ) : (
                                <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg">
                                  Sin clave configurada
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-0.5">
                              {p.categoryName || 'Sin categoría'} · Origen: {p.originCityName || 'N/D'}
                            </p>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-500 mt-1.5 tabular-nums">
                              <span>Cobertura: {p.coverageCities.map((c) => c.name).join(', ') || 'Solo origen'}</span>
                              <span>Paquetes: {p.packagesCount}</span>
                              <span>Adicionales: {p.additionalsCount}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => openInspect(p.id)}
                            className={`${NEU_BTN} text-xs px-3 py-2`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Ver ficha</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditEditor(p.id, 'packages')}
                            className={`${NEU_BTN} text-xs px-3 py-2`}
                          >
                            <Package className="w-3.5 h-3.5" />
                            <span>Paquetes</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditEditor(p.id, 'credentials')}
                            className={`${NEU_BTN} text-xs px-3 py-2`}
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Acceso / Clave</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditEditor(p.id, 'general')}
                            className={`${NEU_BTN} text-xs px-3 py-2`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>
                          {p.status !== 'active' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(p.id, 'active')}
                              className={`${NEU_BTN} text-xs px-3 py-2 text-emerald-700`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Activar</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(p.id, 'suspended')}
                              className={`${NEU_BTN} text-xs px-3 py-2 text-amber-700`}
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Suspender</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({
                                type: 'delete_provider',
                                id: p.id,
                                label: p.businessName,
                              })
                            }
                            aria-label={`Eliminar ${p.businessName}`}
                            className={`${NEU_BTN} !p-2 text-rose-600`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Paginación */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-gray-500 tabular-nums">
                      Página {pagination.page} de {pagination.totalPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className={`${NEU_BTN} !p-2`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={page >= pagination.totalPages}
                        onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                        className={`${NEU_BTN} !p-2`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: INVITACIONES */}
            {tab === 'invitations' && (
              <div className="space-y-6">
                <form onSubmit={handleCreateInvitation} className={`${NEU_CARD} p-6 sm:p-8 space-y-4`}>
                  <div>
                    <h1
                      className="text-2xl font-bold text-gray-900"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Generar enlace de invitación
                    </h1>
                    <p className="text-xs text-gray-600 mt-1">
                      Cada enlace único permite un máximo estricto de 3 registros de proveedores y se agota automáticamente al completar el tercero.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <div className="sm:col-span-2">
                      <label htmlFor="inv-notes" className={NEU_LABEL}>
                        Nota o campaña (opcional)
                      </label>
                      <input
                        id="inv-notes"
                        type="text"
                        value={invNotes}
                        onChange={(e) => setInvNotes(e.target.value)}
                        placeholder="ej. Invitación fotógrafos Lima"
                        className={NEU_INPUT}
                      />
                    </div>
                    <div>
                      <label htmlFor="inv-exp" className={NEU_LABEL}>
                        Vigencia en días (opcional)
                      </label>
                      <input
                        id="inv-exp"
                        type="number"
                        min="1"
                        value={invExpiryDays}
                        onChange={(e) => setInvExpiryDays(e.target.value)}
                        placeholder="Sin vencimiento"
                        className={NEU_INPUT}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button type="submit" disabled={creatingInv} className={NEU_BTN_PRIMARY}>
                      {creatingInv ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                      <span>Generar enlace de 3 cupos</span>
                    </button>
                  </div>
                </form>

                <div className={`${NEU_CARD} p-6 sm:p-8 space-y-4`}>
                  <h2
                    className="text-xl font-bold text-gray-900"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Historial y trazabilidad de invitaciones
                  </h2>

                  {loadingInvitations ? (
                    <div className="py-10 text-center">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-600" />
                    </div>
                  ) : invitations.length === 0 ? (
                    <div className={`${NEU_INSET} p-6 text-center text-sm text-gray-500`}>
                      No hay invitaciones emitidas todavía.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {invitations.map((inv) => {
                        const url = buildInviteUrl(inv.token);
                        const regList = inv.registeredProviders || [];
                        return (
                          <div key={inv.id} className={`${NEU_CARD_SM} p-5 space-y-3`}>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-mono text-sm font-bold text-gray-900">
                                  {inv.code}
                                </span>
                                <InvitationStatusLabel status={inv.status} />
                                <span className="text-xs font-bold text-gray-700 tabular-nums">
                                  Usados: {inv.usedCount}/{inv.maxUses} · Disponibles: {inv.remainingUses}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {inv.status === 'active' && inv.remainingUses > 0 && (
                                  <>
                                    <CopyButton text={url} label="Copiar enlace" />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmState({
                                          type: 'revoke_invitation',
                                          id: inv.id,
                                          label: inv.code,
                                        })
                                      }
                                      className={`${NEU_BTN} text-xs px-3 py-2 text-rose-600`}
                                    >
                                      Revocar
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>

                            {inv.notes && (
                              <p className="text-xs text-gray-600">Nota: {inv.notes}</p>
                            )}

                            <div className={`${NEU_INSET} p-3 text-xs font-mono text-gray-700 break-all`}>
                              {url}
                            </div>

                            {regList.length > 0 && (
                              <div className="pt-2">
                                <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                  Proveedores registrados con este enlace ({regList.length})
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {regList.map((rp) => (
                                    <button
                                      key={rp.id}
                                      type="button"
                                      onClick={() => openInspect(rp.id)}
                                      className="px-3 py-1.5 rounded-xl bg-white/70 hover:bg-white text-xs font-semibold text-gray-800 cursor-pointer transition-all"
                                    >
                                      {rp.business_name} ({rp.email})
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: CATÁLOGOS */}
            {tab === 'catalogs' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Categorías */}
                <div className={`${NEU_CARD} p-6 space-y-5`}>
                  <div>
                    <h2
                      className="text-xl font-bold text-gray-900"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Categorías de servicios
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Administra las categorías disponibles para proveedores
                    </p>
                  </div>

                  <form onSubmit={handleSaveCategory} className={`${NEU_INSET} p-4 space-y-3`}>
                    <div>
                      <label htmlFor="cat-name" className={NEU_LABEL}>
                        {catEditId ? 'Editar categoría' : 'Nueva categoría'}
                      </label>
                      <input
                        id="cat-name"
                        type="text"
                        value={catName}
                        onChange={(e) => setCatName(e.target.value)}
                        placeholder="Nombre de categoría"
                        className={NEU_INPUT}
                        required
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={catDesc}
                        onChange={(e) => setCatDesc(e.target.value)}
                        placeholder="Descripción breve (opcional)"
                        className={NEU_INPUT}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={catActive}
                          onChange={(e) => setCatActive(e.target.checked)}
                          className="w-4 h-4 accent-gray-900"
                        />
                        <span>Activa</span>
                      </label>
                      <div className="flex gap-2">
                        {catEditId && (
                          <button
                            type="button"
                            onClick={() => {
                              setCatEditId(null);
                              setCatName('');
                              setCatDesc('');
                              setCatActive(true);
                            }}
                            className={NEU_BTN}
                          >
                            Cancelar
                          </button>
                        )}
                        <button type="submit" disabled={savingCat} className={NEU_BTN_PRIMARY}>
                          {savingCat ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                          <span>{catEditId ? 'Actualizar' : 'Agregar'}</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {categories.map((c) => (
                      <div key={c.id} className={`${NEU_CARD_SM} p-3 flex items-center justify-between gap-2`}>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-gray-900 truncate">
                            {c.name}{' '}
                            {!c.is_active && (
                              <span className="text-[11px] font-semibold text-gray-500">(Inactiva)</span>
                            )}
                          </div>
                          <div className="text-[11px] text-gray-500 tabular-nums">
                            {c.providers_count ?? 0} proveedores
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCatEditId(c.id);
                            setCatName(c.name);
                            setCatDesc(c.description || '');
                            setCatActive(Boolean(c.is_active));
                          }}
                          className={`${NEU_BTN} text-xs px-3 py-1.5`}
                        >
                          Editar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ciudades */}
                <div className={`${NEU_CARD} p-6 space-y-5`}>
                  <div>
                    <h2
                      className="text-xl font-bold text-gray-900"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Ciudades y zonas de cobertura
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Catálogo controlado para evitar duplicados o errores ortográficos
                    </p>
                  </div>

                  <form onSubmit={handleAddCity} className={`${NEU_INSET} p-4 space-y-3`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="city-name" className={NEU_LABEL}>
                          Nueva ciudad *
                        </label>
                        <input
                          id="city-name"
                          type="text"
                          value={newCityName}
                          onChange={(e) => setNewCityName(e.target.value)}
                          placeholder="ej. Urubamba"
                          className={NEU_INPUT}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="city-region" className={NEU_LABEL}>
                          Región / Departamento
                        </label>
                        <input
                          id="city-region"
                          type="text"
                          value={newCityRegion}
                          onChange={(e) => setNewCityRegion(e.target.value)}
                          placeholder="ej. Cusco"
                          className={NEU_INPUT}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button type="submit" disabled={savingCity} className={NEU_BTN_PRIMARY}>
                        {savingCity ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                        <span>Agregar ciudad</span>
                      </button>
                    </div>
                  </form>

                  <div className="flex flex-wrap gap-2">
                    {cities
                      .filter((c) => c.is_active !== 0 && c.is_active !== false)
                      .map((c) => (
                        <span
                          key={c.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] text-xs font-semibold text-gray-800"
                        >
                          <MapPin className="w-3.5 h-3.5 text-gray-500" />
                          <span>{c.name}</span>
                          {c.region && <span className="text-[11px] font-normal text-gray-500">· {c.region}</span>}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Modal Inspeccionar Ficha Completa */}
      {(inspectingProvider || loadingInspect) && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl mx-auto my-6">
            <div className={`${NEU_CARD} p-5 sm:p-7 space-y-5`}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-300/60">
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Ficha completa del proveedor
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {inspectingProvider && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const pid = inspectingProvider.id;
                          setInspectingProvider(null);
                          void openEditEditor(pid, 'credentials');
                        }}
                        className={`${NEU_BTN} text-xs px-3 py-1.5`}
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Acceso / Clave</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const pid = inspectingProvider.id;
                          setInspectingProvider(null);
                          void openEditEditor(pid, 'packages');
                        }}
                        className={`${NEU_BTN_PRIMARY} text-xs px-3 py-1.5`}
                      >
                        <Package className="w-3.5 h-3.5" />
                        <span>Gestionar paquetes y adicionales</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(inspectingProvider.id, 'active')}
                        className={`${NEU_BTN} text-xs px-3 py-1.5 text-emerald-700`}
                      >
                        Activar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(inspectingProvider.id, 'suspended')}
                        className={`${NEU_BTN} text-xs px-3 py-1.5 text-amber-700`}
                      >
                        Suspender
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(inspectingProvider.id, 'inactive')}
                        className={`${NEU_BTN} text-xs px-3 py-1.5 text-gray-600`}
                      >
                        Desactivar
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspectingProvider(null)}
                    className={`${NEU_BTN} !p-2`}
                    aria-label="Cerrar ficha"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {loadingInspect ? (
                <div className="py-12 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-700" />
                </div>
              ) : inspectingProvider ? (
                <ProviderProfilePreview provider={inspectingProvider} showAllUnpublished />
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Modal Crear / Editar Proveedor Manual (Perfil + Paquetes + Adicionales) */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl mx-auto my-6">
            <div className={`${NEU_CARD} p-6 sm:p-8 space-y-5`}>
              <div className="flex items-center justify-between pb-3 border-b border-gray-300/60 gap-3">
                <div>
                  <h2
                    className="text-2xl font-bold text-gray-900"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {editingId
                      ? editingProvider?.businessName || 'Editar proveedor'
                      : 'Registrar proveedor manualmente'}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {editingId
                      ? 'Administra datos generales, paquetes comerciales y servicios adicionales'
                      : 'Paso 1: Guarda los datos base para habilitar paquetes y adicionales'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className={`${NEU_BTN} !p-2 shrink-0`}
                  aria-label="Cerrar editor"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Pestañas del editor */}
              <div className={`${NEU_INSET} p-1.5 flex flex-wrap gap-2`}>
                <button
                  type="button"
                  onClick={() => setEditorTab('general')}
                  className={`flex-1 min-w-[140px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    editorTab === 'general'
                      ? 'bg-[#EBEBEB] text-gray-900 shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff]'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  1. Perfil y cobertura
                </button>
                <button
                  type="button"
                  disabled={!editingId}
                  onClick={() => setEditorTab('packages')}
                  className={`flex-1 min-w-[140px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed tabular-nums ${
                    editorTab === 'packages'
                      ? 'bg-[#EBEBEB] text-gray-900 shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff]'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  2. Paquetes ({editingProvider?.packages.length ?? 0})
                </button>
                <button
                  type="button"
                  disabled={!editingId}
                  onClick={() => setEditorTab('additionals')}
                  className={`flex-1 min-w-[130px] px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed tabular-nums ${
                    editorTab === 'additionals'
                      ? 'bg-[#EBEBEB] text-gray-900 shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff]'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  3. Adicionales ({editingProvider?.additionals.length ?? 0})
                </button>
                <button
                  type="button"
                  disabled={!editingId}
                  onClick={() => setEditorTab('credentials')}
                  className={`flex-1 min-w-[130px] px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    editorTab === 'credentials'
                      ? 'bg-[#EBEBEB] text-gray-900 shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff]'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  4. Acceso y clave
                </button>
              </div>

              {/* PESTAÑA 1: PERFIL Y COBERTURA */}
              {editorTab === 'general' && (
                <form onSubmit={handleSaveEditor} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className={NEU_LABEL}>Nombre comercial *</label>
                      <input
                        type="text"
                        value={edBusinessName}
                        onChange={(e) => setEdBusinessName(e.target.value)}
                        className={NEU_INPUT}
                        required
                      />
                    </div>
                    <div>
                      <label className={NEU_LABEL}>Estado</label>
                      <select
                        value={edStatus}
                        onChange={(e) => setEdStatus(e.target.value as ProviderStatus)}
                        className={NEU_INPUT}
                      >
                        <option value="active">Activo</option>
                        <option value="pending">Pendiente</option>
                        <option value="suspended">Suspendido</option>
                        <option value="inactive">Inactivo</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={NEU_LABEL}>Categoría</label>
                      <select
                        value={edCategoryId}
                        onChange={(e) => setEdCategoryId(e.target.value)}
                        className={NEU_INPUT}
                      >
                        <option value="">Selecciona categoría</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={NEU_LABEL}>Ciudad de origen</label>
                      <select
                        value={edOriginCityId}
                        onChange={(e) => setEdOriginCityId(e.target.value)}
                        className={NEU_INPUT}
                      >
                        <option value="">Selecciona ciudad base</option>
                        {cities.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={NEU_LABEL}>Persona de contacto</label>
                      <input
                        type="text"
                        value={edContactPerson}
                        onChange={(e) => setEdContactPerson(e.target.value)}
                        className={NEU_INPUT}
                      />
                    </div>
                    <div>
                      <label className={NEU_LABEL}>Teléfono / WhatsApp</label>
                      <input
                        type="text"
                        value={edPhone}
                        onChange={(e) => setEdPhone(e.target.value)}
                        className={NEU_INPUT}
                      />
                    </div>
                    <div>
                      <label className={NEU_LABEL}>Correo</label>
                      <input
                        type="email"
                        value={edEmail}
                        onChange={(e) => setEdEmail(e.target.value)}
                        className={NEU_INPUT}
                      />
                    </div>
                  </div>

                  <ImageUploadField label="Fotografía o logotipo" value={edLogoUrl} onChange={setEdLogoUrl} square />

                  <div>
                    <label className={NEU_LABEL}>Descripción</label>
                    <textarea
                      rows={3}
                      value={edDescription}
                      onChange={(e) => setEdDescription(e.target.value)}
                      className={NEU_INPUT}
                    />
                  </div>

                  <div>
                    <label className={NEU_LABEL}>Ciudades de cobertura</label>
                    <div className={`${NEU_INSET} p-3 flex flex-wrap gap-2`}>
                      {cities.map((c) => {
                        const active = edCoverageIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() =>
                              setEdCoverageIds((prev) =>
                                prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id],
                              )
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                              active
                                ? 'bg-gray-900 text-white'
                                : 'bg-[#EBEBEB] text-gray-700 shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff]'
                            }`}
                          >
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className={`${NEU_LABEL} !mb-0`}>Redes sociales (máx. 3)</label>
                      <button
                        type="button"
                        disabled={edSocials.length >= 3}
                        onClick={() =>
                          setEdSocials((prev) => [...prev, { networkName: 'Instagram', url: '' }])
                        }
                        className={`${NEU_BTN} text-xs px-3 py-1`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar red</span>
                      </button>
                    </div>
                    {edSocials.length > 0 && (
                      <div className="space-y-2.5">
                        {edSocials.map((sl, idx) => (
                          <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <div className="sm:col-span-4">
                              <select
                                value={sl.networkName}
                                onChange={(e) =>
                                  setEdSocials((prev) =>
                                    prev.map((x, i) => (i === idx ? { ...x, networkName: e.target.value } : x)),
                                  )
                                }
                                className={NEU_INPUT}
                              >
                                {SOCIAL_NETWORK_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="sm:col-span-7">
                              <input
                                type="url"
                                value={sl.url}
                                onChange={(e) =>
                                  setEdSocials((prev) =>
                                    prev.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)),
                                  )
                                }
                                placeholder="https://..."
                                className={NEU_INPUT}
                              />
                            </div>
                            <div className="sm:col-span-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => setEdSocials((prev) => prev.filter((_, i) => i !== idx))}
                                className={`${NEU_BTN} !p-2.5 text-rose-600`}
                                aria-label="Quitar red social"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setEditorOpen(false)} className={NEU_BTN}>
                      Cerrar
                    </button>
                    <button type="submit" disabled={savingEditor} className={NEU_BTN_PRIMARY}>
                      {savingEditor ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>{editingId ? 'Guardar perfil' : 'Crear proveedor y agregar paquetes'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* PESTAÑA 2: PAQUETES DEL PROVEEDOR */}
              {editorTab === 'packages' && editingId && editingProvider && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-gray-900">
                        MIS PAQUETES Y SERVICIOS · {editingProvider.businessName}
                      </h3>
                      <p className="text-xs text-gray-500">
                        Si dejas el precio vacío, se mostrará &ldquo;Consultar precio&rdquo;.
                      </p>
                    </div>
                    <button type="button" onClick={openNewAdmPkg} className={NEU_BTN_PRIMARY}>
                      <Plus className="w-4 h-4" />
                      <span>Agregar paquete</span>
                    </button>
                  </div>

                  {admPkgOpen && (
                    <form onSubmit={handleSaveAdmPkg} className={`${NEU_INSET} p-5 space-y-4`}>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-900">
                          {admPkgId ? 'Editar paquete' : 'Nuevo paquete'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAdmPkgOpen(false)}
                          className="text-xs font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className={NEU_LABEL}>Nombre del paquete *</label>
                          <input
                            type="text"
                            value={admPkgName}
                            onChange={(e) => setAdmPkgName(e.target.value)}
                            placeholder="ej. Paquete Esencial"
                            className={NEU_INPUT}
                            required
                          />
                        </div>
                        <div>
                          <label className={NEU_LABEL}>Moneda</label>
                          <select
                            value={admPkgCurrency}
                            onChange={(e) => setAdmPkgCurrency(e.target.value)}
                            className={NEU_INPUT}
                          >
                            {CURRENCY_OPTIONS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={NEU_LABEL}>Precio (opcional)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={admPkgPrice}
                            onChange={(e) => setAdmPkgPrice(e.target.value)}
                            placeholder="Vacío = Consultar precio"
                            className={NEU_INPUT}
                          />
                        </div>
                        <div className="flex items-end pb-3">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={admPkgPublished}
                              onChange={(e) => setAdmPkgPublished(e.target.checked)}
                              className="w-4 h-4 accent-gray-900"
                            />
                            <span>Publicado en la ficha</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className={NEU_LABEL}>Descripción</label>
                        <textarea
                          rows={2}
                          value={admPkgDesc}
                          onChange={(e) => setAdmPkgDesc(e.target.value)}
                          className={NEU_INPUT}
                        />
                      </div>

                      <ImageUploadField
                        label="Fotografía referencial (opcional)"
                        value={admPkgPhoto}
                        onChange={setAdmPkgPhoto}
                      />

                      <div>
                        <label className={NEU_LABEL}>Servicios incluidos (uno por línea)</label>
                        <textarea
                          rows={3}
                          value={admPkgIncludedText}
                          onChange={(e) => setAdmPkgIncludedText(e.target.value)}
                          placeholder={'8 horas de cobertura\nEntrega digital en HD'}
                          className={NEU_INPUT}
                        />
                      </div>

                      <div>
                        <label className={NEU_LABEL}>Condiciones o notas</label>
                        <input
                          type="text"
                          value={admPkgConditions}
                          onChange={(e) => setAdmPkgConditions(e.target.value)}
                          className={NEU_INPUT}
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setAdmPkgOpen(false)} className={NEU_BTN}>
                          Cancelar
                        </button>
                        <button type="submit" disabled={savingAdmPkg} className={NEU_BTN_PRIMARY}>
                          {savingAdmPkg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                          <span>Guardar paquete</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {editingProvider.packages.length === 0 ? (
                    <div className={`${NEU_INSET} p-6 text-center text-sm text-gray-500`}>
                      Este proveedor aún no tiene paquetes registrados. Haz clic en &ldquo;Agregar paquete&rdquo;.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {editingProvider.packages.map((pkg, idx) => (
                        <div
                          key={pkg.id}
                          className={`${NEU_CARD_SM} p-4 flex flex-col sm:flex-row justify-between gap-3 items-start`}
                        >
                          <div className="flex gap-3 min-w-0 flex-1">
                            {pkg.photoUrl && (
                              <img
                                src={pkg.photoUrl}
                                alt={pkg.name}
                                className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-200"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-gray-900">{pkg.name}</span>
                                <span className="text-xs font-bold text-gray-700 tabular-nums">
                                  · {formatPackagePrice(pkg.price, pkg.currency)}
                                </span>
                                {!pkg.isPublished && (
                                  <span className="text-[11px] font-semibold text-amber-700">(Oculto)</span>
                                )}
                              </div>
                              {pkg.description && <p className="text-xs text-gray-600 mt-1">{pkg.description}</p>}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveAdmPkg(idx, -1)}
                              className={`${NEU_BTN} !p-2`}
                              aria-label="Subir paquete"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === editingProvider.packages.length - 1}
                              onClick={() => handleMoveAdmPkg(idx, 1)}
                              className={`${NEU_BTN} !p-2`}
                              aria-label="Bajar paquete"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditAdmPkg(pkg)}
                              className={`${NEU_BTN} text-xs px-3 py-1.5`}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAdmPkg(pkg.id)}
                              className={`${NEU_BTN} !p-2 text-rose-600`}
                              aria-label={`Eliminar ${pkg.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between pt-2">
                    <button type="button" onClick={() => setEditorTab('additionals')} className={NEU_BTN}>
                      <Sparkles className="w-4 h-4" />
                      <span>Ir a servicios adicionales</span>
                    </button>
                    <button type="button" onClick={() => setEditorOpen(false)} className={NEU_BTN_PRIMARY}>
                      Listo
                    </button>
                  </div>
                </div>
              )}

              {/* PESTAÑA 3: SERVICIOS ADICIONALES DEL PROVEEDOR */}
              {editorTab === 'additionals' && editingId && editingProvider && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-gray-900">
                        SERVICIOS ADICIONALES · {editingProvider.businessName}
                      </h3>
                      <p className="text-xs text-gray-500">
                        Complementos opcionales publicados en la ficha del proveedor
                      </p>
                    </div>
                    <button type="button" onClick={openNewAdmAdd} className={NEU_BTN_PRIMARY}>
                      <Plus className="w-4 h-4" />
                      <span>Agregar adicional</span>
                    </button>
                  </div>

                  {admAddOpen && (
                    <form onSubmit={handleSaveAdmAdd} className={`${NEU_INSET} p-5 space-y-4`}>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-900">
                          {admAddId ? 'Editar servicio adicional' : 'Nuevo servicio adicional'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAdmAddOpen(false)}
                          className="text-xs font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className={NEU_LABEL}>Nombre del servicio adicional *</label>
                          <input
                            type="text"
                            value={admAddName}
                            onChange={(e) => setAdmAddName(e.target.value)}
                            placeholder="ej. Hora extra / Dron 4K"
                            className={NEU_INPUT}
                            required
                          />
                        </div>
                        <div>
                          <label className={NEU_LABEL}>Moneda</label>
                          <select
                            value={admAddCurrency}
                            onChange={(e) => setAdmAddCurrency(e.target.value)}
                            className={NEU_INPUT}
                          >
                            {CURRENCY_OPTIONS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={NEU_LABEL}>Precio (opcional)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={admAddPrice}
                            onChange={(e) => setAdmAddPrice(e.target.value)}
                            placeholder="Vacío = Consultar precio"
                            className={NEU_INPUT}
                          />
                        </div>
                        <div className="flex items-end pb-3">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={admAddPublished}
                              onChange={(e) => setAdmAddPublished(e.target.checked)}
                              className="w-4 h-4 accent-gray-900"
                            />
                            <span>Publicado</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className={NEU_LABEL}>Descripción</label>
                        <textarea
                          rows={2}
                          value={admAddDesc}
                          onChange={(e) => setAdmAddDesc(e.target.value)}
                          className={NEU_INPUT}
                        />
                      </div>

                      <ImageUploadField
                        label="Imagen referencial (opcional)"
                        value={admAddPhoto}
                        onChange={setAdmAddPhoto}
                      />

                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setAdmAddOpen(false)} className={NEU_BTN}>
                          Cancelar
                        </button>
                        <button type="submit" disabled={savingAdmAdd} className={NEU_BTN_PRIMARY}>
                          {savingAdmAdd ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                          <span>Guardar adicional</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {editingProvider.additionals.length === 0 ? (
                    <div className={`${NEU_INSET} p-6 text-center text-sm text-gray-500`}>
                      Este proveedor aún no tiene servicios adicionales registrados.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {editingProvider.additionals.map((add) => (
                        <div key={add.id} className={`${NEU_CARD_SM} p-4 flex flex-col justify-between gap-2`}>
                          <div className="flex gap-3 items-start">
                            {add.photoUrl && (
                              <img
                                src={add.photoUrl}
                                alt={add.name}
                                className="w-14 h-14 rounded-xl object-cover shrink-0 bg-gray-200"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-bold text-gray-900">{add.name}</div>
                              <div className="text-xs font-bold text-gray-700 tabular-nums">
                                {formatPackagePrice(add.price, add.currency)}
                              </div>
                              {add.description && <p className="text-xs text-gray-600 mt-1">{add.description}</p>}
                            </div>
                          </div>
                          <div className="flex justify-end gap-2 pt-2 border-t border-gray-300/60">
                            <button
                              type="button"
                              onClick={() => openEditAdmAdd(add)}
                              className={`${NEU_BTN} text-xs px-3 py-1.5`}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAdmAdd(add.id)}
                              className={`${NEU_BTN} !p-2 text-rose-600`}
                              aria-label={`Eliminar ${add.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <button type="button" onClick={() => setEditorOpen(false)} className={NEU_BTN_PRIMARY}>
                      Listo
                    </button>
                  </div>
                </div>
              )}

              {/* PESTAÑA 4: ACCESO Y CLAVE DEL PROVEEDOR */}
              {editorTab === 'credentials' && editingId && editingProvider && (
                <div className="space-y-5">
                  <div className={`${NEU_INSET} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                    <div>
                      <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                        Estado de acceso al portal (/proveedor/login)
                      </div>
                      <p className="text-sm font-bold text-gray-900 mt-1">
                        {editingProvider.accountId
                          ? `Cuenta activa: ${editingProvider.accountUsername}`
                          : 'Este proveedor aún no tiene usuario y clave definidos'}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Los proveedores registrados por enlace crean su propia clave; aquí puedes definirla o restablecerla en cualquier momento.
                      </p>
                    </div>
                    <CopyButton
                      text={
                        typeof window !== 'undefined'
                          ? `${window.location.origin}/proveedor/login`
                          : '/proveedor/login'
                      }
                      label="Copiar link de ingreso"
                    />
                  </div>

                  <form onSubmit={handleSaveCredentials} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="cred-user" className={NEU_LABEL}>
                          Usuario de acceso *
                        </label>
                        <input
                          id="cred-user"
                          type="text"
                          value={credUsername}
                          onChange={(e) => setCredUsername(e.target.value)}
                          placeholder="ej. studio.aurora"
                          className={NEU_INPUT}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="cred-email" className={NEU_LABEL}>
                          Correo de acceso *
                        </label>
                        <input
                          id="cred-email"
                          type="email"
                          value={credEmail}
                          onChange={(e) => setCredEmail(e.target.value)}
                          placeholder="contacto@proveedor.com"
                          className={NEU_INPUT}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="cred-pass" className={`${NEU_LABEL} !mb-0`}>
                          {editingProvider.accountId
                            ? 'Nueva contraseña (opcional si solo cambias usuario/correo)'
                            : 'Contraseña de acceso *'}
                        </label>
                        <button
                          type="button"
                          onClick={generateSecurePassword}
                          className={`${NEU_BTN} text-xs px-3 py-1`}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Generar clave segura</span>
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          id="cred-pass"
                          type={showCredPassword ? 'text' : 'password'}
                          value={credPassword}
                          onChange={(e) => {
                            setCredPassword(e.target.value);
                            if (credFeedback) setCredFeedback(null);
                          }}
                          placeholder={
                            editingProvider.accountId
                              ? 'Dejar vacío para mantener la clave actual'
                              : 'Mín. 8 caracteres, letras y números'
                          }
                          className={`${NEU_INPUT} !pr-12`}
                          required={!editingProvider.accountId}
                        />
                        <button
                          type="button"
                          onClick={() => setShowCredPassword((v) => !v)}
                          className="absolute right-3 top-3 text-gray-500 hover:text-gray-900 cursor-pointer"
                          aria-label="Mostrar u ocultar contraseña"
                        >
                          {showCredPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-3 mt-2 text-[11px] font-semibold">
                        <span className={credPassword.length >= 8 ? 'text-emerald-700' : 'text-gray-500'}>
                          {credPassword.length >= 8 ? '✓' : '•'} Mín. 8 caracteres
                        </span>
                        <span className={/[A-Za-z]/.test(credPassword) ? 'text-emerald-700' : 'text-gray-500'}>
                          {/[A-Za-z]/.test(credPassword) ? '✓' : '•'} Incluye letras
                        </span>
                        <span className={/\d/.test(credPassword) ? 'text-emerald-700' : 'text-gray-500'}>
                          {/\d/.test(credPassword) ? '✓' : '•'} Incluye números
                        </span>
                      </div>
                    </div>

                    {credFeedback && (
                      <div
                        className={`${NEU_INSET} p-3.5 text-xs font-semibold ${
                          credFeedback.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {credFeedback.text}
                      </div>
                    )}

                    {savedCredSummary && (
                      <div className={`${NEU_INSET} p-4 space-y-2`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-emerald-700">
                            Credenciales listas para compartir con el proveedor
                          </span>
                          <CopyButton text={savedCredSummary} label="Copiar todo" />
                        </div>
                        <p className="text-xs font-mono text-gray-800 break-all">{savedCredSummary}</p>
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                      <button type="button" onClick={() => setEditorOpen(false)} className={NEU_BTN}>
                        Cerrar
                      </button>
                      <button type="submit" disabled={savingCreds} className={NEU_BTN_PRIMARY}>
                        {savingCreds ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                        <span>
                          {editingProvider.accountId ? 'Actualizar acceso' : 'Crear acceso para proveedor'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        title={
          confirmState?.type === 'delete_provider'
            ? 'Eliminar proveedor'
            : 'Revocar invitación'
        }
        message={
          confirmState?.type === 'delete_provider'
            ? `¿Deseas eliminar definitivamente a "${confirmState.label}" y sus paquetes del directorio?`
            : `¿Deseas revocar el enlace "${confirmState?.label}"? No podrá utilizarse para nuevos registros.`
        }
        confirmLabel={confirmState?.type === 'delete_provider' ? 'Eliminar' : 'Revocar'}
        danger
        busy={confirmBusy}
        onCancel={() => setConfirmState(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
