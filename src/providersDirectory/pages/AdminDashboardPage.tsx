import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Ban,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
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
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import {
  ED_BTN,
  ED_BTN_ICON,
  ED_BTN_PRIMARY,
  ED_CARD,
  ED_CARD_SM,
  ED_INSET,
  ED_INPUT,
  ED_LABEL,
  EditorialConfirmModal,
  EditorialCopyButton,
  EditorialImageUploadField,
  EditorialInvitationStatus,
  EditorialProviderStatus,
  ProviderCardImage,
  RomanticDivider,
  catVenueCateringImg,
  getCategoryVisual,
  heroWeddingImg,
} from '../components/DirectoryEditorialUI';
import { formatPackagePrice } from '../components/NeumorphicUI';
import { PublicProviderDetailModal } from '../components/PublicProviderDetailModal';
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
  const [showAllCategories, setShowAllCategories] = useState(false);

  // Providers directory filters & list
  const [providers, setProviders] = useState<ProviderSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [coverageCityFilter, setCoverageCityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [sortBy, setSortBy] = useState<'created_at' | 'business_name' | 'origin_city_name' | 'status'>('created_at');
  const [sortDir, setSortDir] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);

  // Inspect profile modal (unified editorial PublicProviderDetailModal)
  const [inspectingProvider, setInspectingProvider] = useState<ProviderProfile | null>(null);
  const [inspectCover, setInspectCover] = useState<string>(catVenueCateringImg);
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
    if (
      pathname.startsWith('/directorio-proveedores/listado') ||
      pathname.startsWith('/directorio-proveedores/invitaciones') ||
      pathname === '/directorio-proveedores'
    ) {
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
  }, [coverageCityFilter, categoryFilter, statusFilter, searchFilter, sortBy, sortDir, page]);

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

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openInspect = async (id: string, fallbackVisual?: { categoryId?: string; categoryName?: string }) => {
    const visual = getCategoryVisual(
      fallbackVisual?.categoryId || '',
      fallbackVisual?.categoryName || '',
    );
    setInspectCover(visual.coverImg);
    setLoadingInspect(true);
    try {
      const res = await directoryApi.getAdminProvider(id);
      const pVisual = getCategoryVisual(res.provider.categoryId, res.provider.categoryName);
      setInspectCover(pVisual.coverImg);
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

  const syncUpdatedProviderInState = (updated: ProviderProfile) => {
    setEditingProvider(updated);
    if (inspectingProvider?.id === updated.id) {
      setInspectingProvider(updated);
    }
    void loadProviders();
    void loadStatsAndCatalogs();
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

  const resetFilters = () => {
    setCategoryFilter('');
    setCoverageCityFilter('');
    setStatusFilter('');
    setSearchFilter('');
    setPage(1);
  };

  const handleSelectCategory = (catId: string) => {
    setCategoryFilter((prev) => (prev === catId ? '' : catId));
    setPage(1);
    scrollToSection('admin-directorio-listado');
  };

  const handleSelectCityByName = (cityName: string) => {
    const found = cities.find((c) => c.name.toLowerCase() === cityName.toLowerCase());
    if (found) {
      setCoverageCityFilter(found.id);
      setPage(1);
      if (tab !== 'overview' && tab !== 'providers') {
        setTab('providers');
      }
      setTimeout(() => scrollToSection('admin-directorio-listado'), 80);
    }
  };

  const visiblePopularCategories = useMemo(
    () => (showAllCategories ? categories : categories.slice(0, 12)),
    [categories, showAllCategories],
  );

  const hasActiveFilters = Boolean(
    categoryFilter || coverageCityFilter || statusFilter || searchFilter.trim(),
  );

  const buildInviteUrl = (token: string) =>
    typeof window !== 'undefined'
      ? `${window.location.origin}/panel?token=${encodeURIComponent(token)}`
      : `/panel?token=${encodeURIComponent(token)}`;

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

  const popularFooterCities = ['Lima', 'Arequipa', 'Cusco', 'Trujillo', 'Piura'];

  const statusTabs: Array<{ value: string; label: string }> = [
    { value: '', label: 'Todos' },
    { value: 'active', label: 'Activos' },
    { value: 'pending', label: 'Pendientes' },
    { value: 'suspended', label: 'Suspendidos' },
    { value: 'inactive', label: 'Inactivos' },
  ];

  return (
    <div
      id="admin-inicio-directorio"
      className="min-h-screen bg-[#FDF8F5] text-[#443836] flex flex-col"
      style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Top Navigation Bar (matching /proveedores 3-zone structure & casanovia.svg) */}
      <header className="sticky top-0 z-30 bg-[#FFFDFB]/95 backdrop-blur-sm border-b border-[#EADBD5] shadow-[0_2px_12px_rgba(120,88,82,0.05)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Official CASANOVIA SVG Logo */}
          <button
            type="button"
            onClick={() => switchTab('overview', '/directorio-proveedores')}
            className="flex items-center shrink-0 cursor-pointer py-1"
            aria-label="CASANOVIA Administración"
          >
            <img
              src="/casanovia.svg"
              alt="Casanovia"
              className="h-5 sm:h-6 w-auto object-contain"
            />
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold uppercase tracking-[0.15em]">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id, item.path)}
                  className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#9E6C65] border-[#9E6C65]'
                      : 'text-[#5C4F4C] border-transparent hover:text-[#9E6C65]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              className="text-[#5C4F4C] hover:text-[#9E6C65] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent"
            >
              Ver público
            </button>
          </nav>

          {/* Zone 3: Primary CTA + compact icon controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              aria-label="Ver directorio público"
              title="Ver directorio público"
              className="md:hidden w-9 h-9 rounded-full border border-[#E5D5CE] bg-[#FDF8F5] text-[#5C4F4C] hover:bg-[#F4E6E2] flex items-center justify-center cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={openCreateEditor}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white text-xs font-semibold tracking-wide shadow-[0_4px_12px_rgba(158,108,101,0.28)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nuevo proveedor</span>
            </button>
            <button
              type="button"
              onClick={openCreateEditor}
              aria-label="Nuevo proveedor"
              title="Nuevo proveedor"
              className="sm:hidden w-9 h-9 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white flex items-center justify-center cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label={`Cerrar sesión (${session?.username || 'Admin'})`}
              title="Cerrar sesión"
              className="w-9 h-9 rounded-full border border-[#E5D5CE] bg-[#FDF8F5] text-[#5C4F4C] hover:bg-[#F4E6E2] hover:text-[#A1454A] flex items-center justify-center transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir navegación"
              className="md:hidden w-9 h-9 rounded-full border border-[#E5D5CE] bg-[#FDF8F5] flex items-center justify-center text-[#443836] hover:bg-[#F4E6E2] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#EADBD5] bg-[#FFFDFB] px-3 py-3 space-y-1 shadow-md">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id, item.path)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-left cursor-pointer ${
                    active ? 'bg-[#F5EAE6] text-[#9E6C65]' : 'text-[#443836] hover:bg-[#FAF2EE]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#443836] hover:bg-[#FAF2EE] text-left cursor-pointer"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>Ver directorio público (/proveedores)</span>
            </button>
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-18 right-4 z-[80] max-w-md px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-[0_12px_28px_rgba(58,46,44,0.18)] border ${
            toast.type === 'ok'
              ? 'bg-[#EBF0E8] text-[#3F5239] border-[#C9D8C2]'
              : 'bg-rose-50 text-[#A1454A] border-rose-200'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Cerrar aviso"
            className="p-1 cursor-pointer shrink-0 text-current"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1">
        {/* DIRECTORY & OVERVIEW: EXACT SAME ON-SCREEN LOGIC AS /proveedores */}
        {(tab === 'overview' || tab === 'providers') && (
          <>
            {/* Hero Banner + Search Pill + Status Controls */}
            <section className="relative min-h-[290px] sm:min-h-[410px] flex items-center justify-center px-3 sm:px-4 pt-7 sm:pt-11 pb-12 sm:pb-18 overflow-hidden bg-[#F4E6E2]">
              <img
                src={heroWeddingImg}
                alt="Administración del directorio de proveedores"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(253, 248, 245, 0.92) 0%, rgba(246, 232, 227, 0.78) 52%, rgba(235, 224, 236, 0.78) 100%)',
                }}
                aria-hidden="true"
              />

              <div className="relative z-10 max-w-3xl w-full mx-auto text-center space-y-4 sm:space-y-5">
                <div className="space-y-1.5 sm:space-y-2.5">
                  <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6E5B57]">
                    Administración Central · {session?.username || 'CASANOVIA'}
                  </p>
                  <h1
                    className="text-3xl sm:text-5xl font-semibold text-[#3A2E2C] tracking-[0.03em] leading-tight"
                    style={{
                      fontFamily: "'Cormorant Garamond', 'Playfair Display', serif",
                      textWrap: 'balance',
                    }}
                  >
                    {tab === 'overview'
                      ? 'Directorio de Proveedores'
                      : 'Listado de Proveedores'}
                  </h1>
                  <RomanticDivider />
                  <p className="text-xs sm:text-base text-[#524542] max-w-xl mx-auto leading-relaxed">
                    Filtra por ciudad de cobertura, rubro o marca, edita fichas, gestiona paquetes y configura accesos.
                  </p>
                </div>

                {/* White-Ivory Pill Search Box (identical to /proveedores) */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    scrollToSection('admin-directorio-listado');
                  }}
                  className="bg-[#FFFDFB]/95 border border-[#E7D6CF] rounded-2xl sm:rounded-full shadow-[0_12px_30px_rgba(116,84,78,0.14)] p-1.5 sm:p-2 max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-0"
                >
                  <div className="flex items-center gap-1.5 px-2.5 sm:pl-4 sm:pr-3 sm:w-52 shrink-0 border-b sm:border-b-0 border-[#EFE2DC] pb-1 sm:pb-0">
                    <MapPin className="w-4 h-4 text-[#9E6C65] shrink-0" strokeWidth={1.7} />
                    <select
                      value={coverageCityFilter}
                      onChange={(e) => {
                        setCoverageCityFilter(e.target.value);
                        setPage(1);
                      }}
                      aria-label="Seleccionar ciudad de cobertura"
                      className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#3A2E2C] focus:outline-none py-1.5 sm:py-2 cursor-pointer"
                    >
                      <option value="">Todo el Perú</option>
                      {cities.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="hidden sm:block w-px h-7 bg-[#E8D8D2] shrink-0" aria-hidden="true" />

                  <div className="flex-1 flex items-center gap-1.5 pl-2.5 pr-1 sm:px-3">
                    <input
                      type="text"
                      value={searchFilter}
                      onChange={(e) => {
                        setSearchFilter(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Rubro, marca o contacto..."
                      className="flex-1 bg-transparent text-xs sm:text-sm text-[#3A2E2C] placeholder:text-[#8B7B77] focus:outline-none py-1.5 sm:py-2 min-w-0"
                    />
                    {searchFilter && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchFilter('');
                          setPage(1);
                        }}
                        aria-label="Limpiar búsqueda"
                        className="w-6 h-6 rounded-full text-[#7E6F6B] hover:bg-[#F3E4DF] hover:text-[#3A2E2C] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="submit"
                      aria-label="Buscar proveedores"
                      title="Buscar"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer shadow-xs"
                    >
                      <Search className="w-4 h-4" />
                    </button>
                  </div>
                </form>

                {/* Compact Admin Status Tabs + Sort Row */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-1">
                  <div className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-full bg-[#FFFDFB]/85 border border-[#E7D6CF]">
                    {statusTabs.map((st) => {
                      const active = statusFilter === st.value;
                      return (
                        <button
                          key={st.value || 'all'}
                          type="button"
                          onClick={() => {
                            setStatusFilter(st.value);
                            setPage(1);
                          }}
                          className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#9E6C65] text-white'
                              : 'text-[#5C4F4C] hover:text-[#3A2E2C]'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>

                  <select
                    value={`${sortBy}:${sortDir}`}
                    onChange={(e) => {
                      const [sb, sd] = e.target.value.split(':') as [typeof sortBy, typeof sortDir];
                      setSortBy(sb);
                      setSortDir(sd);
                      setPage(1);
                    }}
                    aria-label="Ordenar proveedores"
                    className="rounded-full bg-[#FFFDFB]/90 border border-[#E7D6CF] px-3 py-1.5 text-[11px] font-semibold text-[#443836] focus:outline-none cursor-pointer"
                  >
                    <option value="created_at:DESC">Más recientes</option>
                    <option value="business_name:ASC">Nombre (A-Z)</option>
                    <option value="origin_city_name:ASC">Ciudad origen (A-Z)</option>
                    <option value="status:ASC">Estado</option>
                  </select>
                </div>
              </div>

              {/* Organic curved silk wave transition */}
              <svg
                viewBox="0 0 1440 70"
                preserveAspectRatio="none"
                className="absolute bottom-0 inset-x-0 w-full h-7 sm:h-14 pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M0,32 C320,76 680,4 1040,42 C1220,60 1340,46 1440,26 L1440,70 L0,70 Z"
                  fill="#F3EEF4"
                />
              </svg>
            </section>

            {/* Section 1: KPIs (on Overview) + Rubros más populares */}
            <section
              id="admin-rubros-populares"
              className="relative py-7 sm:py-12 px-3 sm:px-6 border-b border-[#EBDCD6]/70"
              style={{
                backgroundColor: '#F3EEF4',
                backgroundImage:
                  'radial-gradient(circle at 12% 25%, rgba(220, 206, 232, 0.55), transparent 45%), radial-gradient(circle at 88% 75%, rgba(240, 214, 208, 0.52), transparent 48%)',
              }}
            >
              <div className="max-w-6xl mx-auto space-y-6 sm:space-y-9">
                {tab === 'overview' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
                      {[
                        { label: 'Total', val: stats?.totalProviders ?? 0 },
                        { label: 'Activos', val: stats?.activeProviders ?? 0 },
                        { label: 'Pendientes', val: stats?.pendingProviders ?? 0 },
                        { label: 'Suspendidos', val: stats?.suspendedProviders ?? 0 },
                        { label: 'Rubros', val: stats?.totalCategories ?? 0 },
                        { label: 'Paquetes', val: stats?.totalPackages ?? 0 },
                        { label: 'Inv. activas', val: stats?.activeInvitations ?? 0 },
                        { label: 'Agotadas', val: stats?.exhaustedInvitations ?? 0 },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="rounded-xl bg-[#FFFDFB]/95 border border-[#E8D9D3] px-3 py-2.5 text-center shadow-[0_2px_8px_rgba(128,92,86,0.05)]"
                        >
                          <div className="text-[10px] font-bold text-[#6E5E5B] uppercase tracking-wider truncate">
                            {kpi.label}
                          </div>
                          <div className="text-xl sm:text-2xl font-bold text-[#3A2E2C] mt-0.5 tabular-nums">
                            {kpi.val}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => switchTab('invitations', '/directorio-proveedores/invitaciones')}
                        className={ED_BTN}
                      >
                        <Link2 className="w-3.5 h-3.5 text-[#9E6C65]" />
                        <span>Generar invitación</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => switchTab('catalogs', '/directorio-proveedores')}
                        className={ED_BTN}
                      >
                        <FolderTree className="w-3.5 h-3.5 text-[#877496]" />
                        <span>Rubros y ciudades</span>
                      </button>
                      <button type="button" onClick={openCreateEditor} className={ED_BTN_PRIMARY}>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Nuevo proveedor</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4 sm:space-y-6">
                  <div className="text-center">
                    <h2
                      className="text-2xl sm:text-4xl font-semibold text-[#3A2E2C] tracking-[0.02em]"
                      style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                    >
                      Rubros más populares
                    </h2>
                    <RomanticDivider />
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5">
                    {visiblePopularCategories.map((cat, idx) => {
                      const visual = getCategoryVisual(cat.id, cat.name, idx);
                      const Icon = visual.icon;
                      const count = cat.providers_count ?? 0;
                      const active = categoryFilter === cat.id;

                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleSelectCategory(cat.id)}
                          className={`group rounded-xl bg-[#FFFDFB]/95 px-2.5 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-3 border transition-all duration-200 text-left cursor-pointer ${
                            active
                              ? 'border-[#9E6C65] ring-1 ring-[#9E6C65]/35 shadow-[0_4px_14px_rgba(158,108,101,0.16)]'
                              : 'border-[#E8D9D3] shadow-[0_2px_8px_rgba(128,92,86,0.05)] hover:shadow-[0_8px_18px_rgba(128,92,86,0.1)] hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <span
                              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white shrink-0 shadow-xs"
                              style={{ backgroundColor: visual.badgeBg }}
                            >
                              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.6} />
                            </span>
                            <span className="text-xs sm:text-sm font-medium text-[#443836] group-hover:text-[#9E6C65] truncate transition-colors">
                              {cat.name}
                            </span>
                          </div>
                          <span className="text-[11px] sm:text-xs font-medium text-[#7A6B67] tabular-nums shrink-0">
                            ({count})
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {(categories.length > 12 || hasActiveFilters) && (
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                      {categories.length > 12 && (
                        <button
                          type="button"
                          onClick={() => setShowAllCategories((prev) => !prev)}
                          className={ED_BTN_PRIMARY}
                        >
                          {showAllCategories
                            ? 'Mostrar menos'
                            : `Ver todos los rubros (${categories.length})`}
                        </button>
                      )}
                      {hasActiveFilters && (
                        <button type="button" onClick={resetFilters} className={ED_BTN}>
                          Ver todos ({stats?.totalProviders ?? pagination.total})
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Section 2: Cards Grid (2 columns on mobile, 4 on desktop — identical visual rhythm to /proveedores) */}
            <section id="admin-directorio-listado" className="py-7 sm:py-12 px-3 sm:px-6 bg-[#FDF8F5]">
              <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7">
                {loadingProviders ? (
                  <div className="bg-[#FFFDFB] rounded-xl border border-[#E8D9D3] py-16 text-center">
                    <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#9E6C65]" />
                    <p className="text-xs font-semibold text-[#6E5E5B] mt-3 uppercase tracking-[0.18em]">
                      Cargando proveedores...
                    </p>
                  </div>
                ) : providers.length === 0 ? (
                  <div className="bg-[#FFFDFB] rounded-xl border border-[#E8D9D3] p-8 sm:p-12 text-center space-y-3">
                    <p className="text-xs sm:text-sm font-semibold text-[#443836]">
                      No encontramos proveedores con los filtros aplicados.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {hasActiveFilters && (
                        <button type="button" onClick={resetFilters} className={ED_BTN}>
                          Limpiar filtros
                        </button>
                      )}
                      <button type="button" onClick={openCreateEditor} className={ED_BTN_PRIMARY}>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Registrar proveedor</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
                    {providers.map((p, idx) => {
                      const visual = getCategoryVisual(p.categoryId, p.categoryName, idx);
                      const CatIcon = visual.icon;

                      return (
                        <article
                          key={p.id}
                          className="group bg-[#FFFDFB] rounded-xl border border-[#E8D9D3] shadow-[0_3px_12px_rgba(128,92,86,0.06)] hover:shadow-[0_12px_26px_rgba(128,92,86,0.12)] transition-all duration-200 overflow-hidden flex flex-col text-center"
                        >
                          {/* Clickable Upper Card Opens Inspect Ficha */}
                          <div
                            onClick={() => openInspect(p.id, { categoryId: p.categoryId, categoryName: p.categoryName })}
                            className="cursor-pointer flex-1 flex flex-col"
                          >
                            <div className="h-24 sm:h-40 w-full relative overflow-hidden bg-[#F4E8E3]">
                              <ProviderCardImage
                                logoUrl={p.logoUrl}
                                fallbackCover={visual.coverImg}
                                alt={p.businessName}
                              />
                              <div
                                className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#3D3130]/25 to-transparent"
                                aria-hidden="true"
                              />
                            </div>

                            <div className="-mt-5 sm:-mt-6 mx-auto relative z-10 w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#9E6C65] border-2 sm:border-4 border-[#FFFDFB] flex items-center justify-center text-white shadow-sm">
                              <CatIcon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.6} />
                            </div>

                            <div className="px-2.5 sm:px-4 pt-1.5 sm:pt-2.5 pb-2 sm:pb-3 flex-1 flex flex-col justify-between gap-1.5">
                              <div>
                                <h3
                                  className="text-[15px] sm:text-lg font-semibold text-[#3A2E2C] group-hover:text-[#9E6C65] transition-colors leading-snug line-clamp-1"
                                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                                >
                                  {p.businessName}
                                </h3>
                                <div className="w-5 sm:w-7 h-px bg-[#D2B4AC] mx-auto my-1 sm:my-1.5" />
                                <p className="text-[11px] sm:text-xs text-[#5C4F4C] font-medium line-clamp-1">
                                  {p.categoryName || 'Servicios para bodas'}
                                </p>
                                <p className="text-[10px] sm:text-xs text-[#7A6B67] mt-0.5 line-clamp-1">
                                  {p.originCityName || 'Perú'}
                                  {p.coverageCities.length > 0
                                    ? ` · +${p.coverageCities.length}`
                                    : ''}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[10px] sm:text-[11px]">
                                <EditorialProviderStatus status={p.status} />
                                <span aria-hidden="true" className="text-[#D2B4AC]">
                                  ·
                                </span>
                                <span className="font-bold text-[#3A2E2C] tabular-nums">
                                  {p.minPrice !== null && p.minPrice !== undefined
                                    ? formatPackagePrice(p.minPrice, p.minCurrency || 'PEN')
                                    : `${p.packagesCount} paq.`}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Compact Icon-Only Admin Actions */}
                          <div className="px-2 sm:px-3 py-2 border-t border-[#F2E5DF] bg-[#FAF3EE]/45 flex flex-wrap items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => openInspect(p.id, { categoryId: p.categoryId, categoryName: p.categoryName })}
                              aria-label={`Ver ficha de ${p.businessName}`}
                              title="Ver ficha"
                              className="w-7 h-7 rounded-full border border-[#E5D5CE] bg-[#FFFDFB] hover:bg-[#F3E4DF] text-[#5C4F4C] hover:text-[#3A2E2C] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditEditor(p.id, 'packages')}
                              aria-label={`Paquetes de ${p.businessName}`}
                              title="Gestionar paquetes"
                              className="w-7 h-7 rounded-full border border-[#E5D5CE] bg-[#FFFDFB] hover:bg-[#F3E4DF] text-[#5C4F4C] hover:text-[#3A2E2C] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Package className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditEditor(p.id, 'credentials')}
                              aria-label={`Acceso y clave de ${p.businessName}`}
                              title={p.accountId ? `Acceso: ${p.accountUsername}` : 'Sin clave configurada'}
                              className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                p.accountId
                                  ? 'border-[#C9D8C2] bg-[#EBF0E8] text-[#4F6349] hover:bg-[#DFE8DA]'
                                  : 'border-[#E5D5CE] bg-[#FFFDFB] text-[#9A6838] hover:bg-[#F3E4DF]'
                              }`}
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditEditor(p.id, 'general')}
                              aria-label={`Editar ${p.businessName}`}
                              title="Editar"
                              className="w-7 h-7 rounded-full border border-[#E5D5CE] bg-[#FFFDFB] hover:bg-[#F3E4DF] text-[#5C4F4C] hover:text-[#3A2E2C] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {p.status !== 'active' ? (
                              <button
                                type="button"
                                onClick={() => handleStatusChange(p.id, 'active')}
                                aria-label={`Activar ${p.businessName}`}
                                title="Activar"
                                className="w-7 h-7 rounded-full border border-[#C9D8C2] bg-[#EBF0E8] hover:bg-[#DFE8DA] text-[#4F6349] flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStatusChange(p.id, 'suspended')}
                                aria-label={`Suspender ${p.businessName}`}
                                title="Suspender"
                                className="w-7 h-7 rounded-full border border-[#E7D3BE] bg-[#FAF2E8] hover:bg-[#F3E4D2] text-[#9A6838] flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Ban className="w-3.5 h-3.5" />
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
                              title="Eliminar"
                              className="w-7 h-7 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[#A1454A] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Compact Icon Pagination (identical to /proveedores) */}
                {pagination.totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] sm:text-xs font-medium text-[#6E5E5B] tabular-nums">
                      Pág. {pagination.page}/{pagination.totalPages} ({pagination.total})
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => {
                          setPage((p) => Math.max(1, p - 1));
                          scrollToSection('admin-directorio-listado');
                        }}
                        aria-label="Página anterior"
                        title="Página anterior"
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E5D5CE] bg-[#FFFDFB] text-[#443836] hover:bg-[#F4E6E2] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                        .filter(
                          (pNum) =>
                            pNum === 1 ||
                            pNum === pagination.totalPages ||
                            Math.abs(pNum - page) <= 1,
                        )
                        .map((pNum, index, arr) => {
                          const prev = arr[index - 1];
                          const showEllipsis = prev && pNum - prev > 1;
                          return (
                            <React.Fragment key={pNum}>
                              {showEllipsis && (
                                <span className="px-1 text-xs text-[#7A6B67]">...</span>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setPage(pNum);
                                  scrollToSection('admin-directorio-listado');
                                }}
                                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                                  pNum === page
                                    ? 'bg-[#9E6C65] text-white shadow-xs'
                                    : 'border border-[#E5D5CE] bg-[#FFFDFB] text-[#443836] hover:bg-[#F4E6E2]'
                                }`}
                              >
                                {pNum}
                              </button>
                            </React.Fragment>
                          );
                        })}

                      <button
                        type="button"
                        disabled={page >= pagination.totalPages}
                        onClick={() => {
                          setPage((p) => Math.min(pagination.totalPages, p + 1));
                          scrollToSection('admin-directorio-listado');
                        }}
                        aria-label="Página siguiente"
                        title="Página siguiente"
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#E5D5CE] bg-[#FFFDFB] text-[#443836] hover:bg-[#F4E6E2] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* TAB: INVITACIONES */}
        {tab === 'invitations' && (
          <section className="py-8 sm:py-12 px-3 sm:px-6 bg-[#FDF8F5]">
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E5B57]">
                  Invitaciones y cupos
                </p>
                <h1
                  className="text-3xl sm:text-4xl font-semibold text-[#3A2E2C]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Enlaces de Registro de Proveedores
                </h1>
                <RomanticDivider />
                <p className="text-xs sm:text-sm text-[#524441] max-w-xl mx-auto">
                  Cada enlace único habilita hasta 3 registros independientes y se agota automáticamente al completar el tercero.
                </p>
              </div>

              <form onSubmit={handleCreateInvitation} className={`${ED_CARD} p-5 sm:p-7 space-y-4`}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
                  <div className="sm:col-span-2">
                    <label htmlFor="inv-notes" className={ED_LABEL}>
                      Nota o campaña (opcional)
                    </label>
                    <input
                      id="inv-notes"
                      type="text"
                      value={invNotes}
                      onChange={(e) => setInvNotes(e.target.value)}
                      placeholder="ej. Invitación fotógrafos Lima"
                      className={ED_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="inv-exp" className={ED_LABEL}>
                      Vigencia en días (opcional)
                    </label>
                    <input
                      id="inv-exp"
                      type="number"
                      min="1"
                      value={invExpiryDays}
                      onChange={(e) => setInvExpiryDays(e.target.value)}
                      placeholder="Sin vencimiento"
                      className={ED_INPUT}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="submit" disabled={creatingInv} className={ED_BTN_PRIMARY}>
                    {creatingInv ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                    <span>Generar enlace de 3 cupos</span>
                  </button>
                </div>
              </form>

              <div className={`${ED_CARD} p-5 sm:p-7 space-y-4`}>
                <h2
                  className="text-2xl font-semibold text-[#3A2E2C]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Historial y trazabilidad
                </h2>

                {loadingInvitations ? (
                  <div className="py-10 text-center">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#9E6C65]" />
                  </div>
                ) : invitations.length === 0 ? (
                  <div className={`${ED_INSET} p-6 text-center text-sm text-[#6E5E5B]`}>
                    No hay invitaciones emitidas todavía.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {invitations.map((inv) => {
                      const url = buildInviteUrl(inv.token);
                      const regList = inv.registeredProviders || [];
                      return (
                        <div key={inv.id} className={`${ED_CARD_SM} p-4 sm:p-5 space-y-3`}>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5 text-xs">
                              <span className="font-mono text-sm font-bold text-[#3A2E2C]">
                                {inv.code}
                              </span>
                              <span aria-hidden="true" className="text-[#D2B4AC]">·</span>
                              <EditorialInvitationStatus status={inv.status} />
                              <span aria-hidden="true" className="text-[#D2B4AC]">·</span>
                              <span className="font-semibold text-[#5C4F4C] tabular-nums">
                                Usados {inv.usedCount}/{inv.maxUses} · Disponibles {inv.remainingUses}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {inv.status === 'active' && inv.remainingUses > 0 && (
                                <>
                                  <EditorialCopyButton text={url} label="Copiar" />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmState({
                                        type: 'revoke_invitation',
                                        id: inv.id,
                                        label: inv.code,
                                      })
                                    }
                                    className={`${ED_BTN} !px-3.5 !py-1.5 text-xs text-[#A1454A] hover:bg-rose-50`}
                                  >
                                    Revocar
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {inv.notes && (
                            <p className="text-xs text-[#524441]">Nota: {inv.notes}</p>
                          )}

                          <div className={`${ED_INSET} px-3.5 py-2.5 text-xs font-mono text-[#524441] break-all`}>
                            {url}
                          </div>

                          {regList.length > 0 && (
                            <div className="pt-1">
                              <div className="text-[11px] font-bold text-[#6E5E5B] uppercase tracking-wider mb-1.5">
                                Proveedores registrados ({regList.length})
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {regList.map((rp) => (
                                  <button
                                    key={rp.id}
                                    type="button"
                                    onClick={() => openInspect(rp.id)}
                                    className="px-3 py-1.5 rounded-full border border-[#E5D5CE] bg-[#FAF3EE] hover:bg-[#F3E4DF] text-xs font-semibold text-[#3A2E2C] cursor-pointer transition-colors"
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
          </section>
        )}

        {/* TAB: CATÁLOGOS */}
        {tab === 'catalogs' && (
          <section className="py-8 sm:py-12 px-3 sm:px-6 bg-[#FDF8F5]">
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E5B57]">
                  Catálogos maestros
                </p>
                <h1
                  className="text-3xl sm:text-4xl font-semibold text-[#3A2E2C]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Rubros y Ciudades del Perú
                </h1>
                <RomanticDivider />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Categorías */}
                <div className={`${ED_CARD} p-5 sm:p-6 space-y-5`}>
                  <div>
                    <h2
                      className="text-2xl font-semibold text-[#3A2E2C]"
                      style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                    >
                      Rubros de servicios
                    </h2>
                    <p className="text-xs text-[#6E5E5B] mt-0.5">
                      Administra las categorías visibles en el directorio
                    </p>
                  </div>

                  <form onSubmit={handleSaveCategory} className={`${ED_INSET} p-4 space-y-3`}>
                    <div>
                      <label htmlFor="cat-name" className={ED_LABEL}>
                        {catEditId ? 'Editar rubro' : 'Nuevo rubro'}
                      </label>
                      <input
                        id="cat-name"
                        type="text"
                        value={catName}
                        onChange={(e) => setCatName(e.target.value)}
                        placeholder="Nombre del rubro"
                        className={ED_INPUT}
                        required
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={catDesc}
                        onChange={(e) => setCatDesc(e.target.value)}
                        placeholder="Descripción breve (opcional)"
                        className={ED_INPUT}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#443836] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={catActive}
                          onChange={(e) => setCatActive(e.target.checked)}
                          className="w-4 h-4 accent-[#9E6C65]"
                        />
                        <span>Activo</span>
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
                            className={ED_BTN}
                          >
                            Cancelar
                          </button>
                        )}
                        <button type="submit" disabled={savingCat} className={ED_BTN_PRIMARY}>
                          {savingCat ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                          <span>{catEditId ? 'Actualizar' : 'Agregar'}</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {categories.map((c, idx) => {
                      const visual = getCategoryVisual(c.id, c.name, idx);
                      const Icon = visual.icon;
                      return (
                        <div
                          key={c.id}
                          className={`${ED_CARD_SM} p-3 flex items-center justify-between gap-3`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: visual.badgeBg }}
                            >
                              <Icon className="w-4 h-4" strokeWidth={1.6} />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#3A2E2C] truncate">
                                {c.name}{' '}
                                {!c.is_active && (
                                  <span className="text-[11px] font-medium text-[#7A6B67]">(Inactivo)</span>
                                )}
                              </div>
                              <div className="text-[11px] text-[#6E5E5B] tabular-nums">
                                {c.providers_count ?? 0} proveedores
                              </div>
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
                            aria-label={`Editar ${c.name}`}
                            title="Editar rubro"
                            className={ED_BTN_ICON}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Ciudades */}
                <div className={`${ED_CARD} p-5 sm:p-6 space-y-5`}>
                  <div>
                    <h2
                      className="text-2xl font-semibold text-[#3A2E2C]"
                      style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                    >
                      Capitales regionales y cobertura
                    </h2>
                    <p className="text-xs text-[#6E5E5B] mt-0.5">
                      Catálogo unificado para ciudad de origen y cobertura geográfica
                    </p>
                  </div>

                  <form onSubmit={handleAddCity} className={`${ED_INSET} p-4 space-y-3`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="city-name" className={ED_LABEL}>
                          Nueva ciudad *
                        </label>
                        <input
                          id="city-name"
                          type="text"
                          value={newCityName}
                          onChange={(e) => setNewCityName(e.target.value)}
                          placeholder="ej. Urubamba"
                          className={ED_INPUT}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="city-region" className={ED_LABEL}>
                          Región / Departamento
                        </label>
                        <input
                          id="city-region"
                          type="text"
                          value={newCityRegion}
                          onChange={(e) => setNewCityRegion(e.target.value)}
                          placeholder="ej. Cusco"
                          className={ED_INPUT}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button type="submit" disabled={savingCity} className={ED_BTN_PRIMARY}>
                        {savingCity ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                        <span>Agregar ciudad</span>
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-2 gap-2">
                    {cities
                      .filter((c) => c.is_active !== 0 && c.is_active !== false)
                      .map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-[#E8D9D3] bg-[#FFFDFB] px-3 py-2 flex items-center gap-2 text-xs text-[#3A2E2C]"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#9E6C65] shrink-0" />
                          <span className="font-semibold truncate">{c.name}</span>
                          {c.region && (
                            <span className="text-[11px] text-[#7A6B67] truncate hidden sm:inline">
                              · {c.region}
                            </span>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* High-Contrast Espresso-Plum Footer (identical to /proveedores) */}
      <footer className="bg-[#2B2120] text-[#EFE5E1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-xs sm:text-sm">
          <div className="col-span-2 lg:col-span-1 space-y-2.5">
            <img
              src="/casanovia.svg"
              alt="Casanovia"
              className="h-4 w-auto object-contain brightness-0 invert opacity-95"
            />
            <p className="text-xs text-[#E7DAD5] leading-relaxed">
              Panel administrativo del directorio público de proveedores especializados en bodas y celebraciones en el Perú.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFFDFB]">
              Gestión
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => switchTab('overview', '/directorio-proveedores')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Resumen
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchTab('providers', '/directorio-proveedores/listado')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Listado completo
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchTab('invitations', '/directorio-proveedores/invitaciones')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Invitaciones
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => switchTab('catalogs', '/directorio-proveedores')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Catálogos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/proveedores')}
                  className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                >
                  Directorio público
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFFDFB]">
              Ciudades
            </h4>
            <ul className="space-y-1.5 text-xs">
              {popularFooterCities.map((cityName) => (
                <li key={cityName}>
                  <button
                    type="button"
                    onClick={() => handleSelectCityByName(cityName)}
                    className="text-[#EFE5E1] hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {cityName}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFFDFB]">
              Registro directo
            </h4>
            <p className="text-xs text-[#E7DAD5] leading-relaxed">
              Agrega un proveedor manualmente con sus paquetes, cobertura y credenciales de acceso.
            </p>
            <button
              type="button"
              onClick={openCreateEditor}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nuevo proveedor</span>
            </button>
          </div>
        </div>

        <div className="bg-[#201817] border-t border-white/10 py-3.5 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 text-xs text-[#E4D6D1]">
            <span>© 2026 CASANOVIA · Administración del Directorio.</span>
            <span>Cobertura en las 26 regiones del Perú.</span>
          </div>
        </div>
      </footer>

      {/* Modal Inspeccionar Ficha Completa (Exact same modal design as /proveedores + admin action bar) */}
      <PublicProviderDetailModal
        provider={inspectingProvider}
        loading={loadingInspect}
        fallbackCover={inspectCover}
        onClose={() => setInspectingProvider(null)}
        showAllUnpublished
        adminActions={
          inspectingProvider ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const pid = inspectingProvider.id;
                  setInspectingProvider(null);
                  void openEditEditor(pid, 'credentials');
                }}
                aria-label="Acceso y clave"
                title="Acceso / Clave"
                className={ED_BTN_ICON}
              >
                <KeyRound className="w-3.5 h-3.5 text-[#9E6C65]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const pid = inspectingProvider.id;
                  setInspectingProvider(null);
                  void openEditEditor(pid, 'packages');
                }}
                aria-label="Gestionar paquetes"
                title="Gestionar paquetes"
                className={ED_BTN_ICON}
              >
                <Package className="w-3.5 h-3.5 text-[#9E6C65]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const pid = inspectingProvider.id;
                  setInspectingProvider(null);
                  void openEditEditor(pid, 'general');
                }}
                aria-label="Editar perfil"
                title="Editar perfil"
                className={ED_BTN_ICON}
              >
                <Edit3 className="w-3.5 h-3.5 text-[#5C4F4C]" />
              </button>
              {inspectingProvider.status !== 'active' ? (
                <button
                  type="button"
                  onClick={() => handleStatusChange(inspectingProvider.id, 'active')}
                  className="px-3 py-1.5 rounded-full border border-[#C9D8C2] bg-[#EBF0E8] hover:bg-[#DFE8DA] text-[#4F6349] text-xs font-semibold cursor-pointer"
                >
                  Activar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleStatusChange(inspectingProvider.id, 'suspended')}
                  className="px-3 py-1.5 rounded-full border border-[#E7D3BE] bg-[#FAF2E8] hover:bg-[#F3E4D2] text-[#9A6838] text-xs font-semibold cursor-pointer"
                >
                  Suspender
                </button>
              )}
            </div>
          ) : undefined
        }
      />

      {/* Modal Crear / Editar Proveedor Manual (Perfil + Paquetes + Adicionales + Credenciales) */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#3B302F]/55 backdrop-blur-xs overflow-y-auto p-2.5 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
        >
          <div className="max-w-4xl mx-auto my-2 sm:my-6">
            <div className={`${ED_CARD} overflow-hidden`}>
              {/* Cabecera Modal Editor */}
              <div className="flex items-center justify-between px-4 sm:px-7 py-3.5 sm:py-4 border-b border-[#EBDCD6] bg-[#FAF2EE]/75 gap-3">
                <div className="min-w-0">
                  <h2
                    className="text-2xl sm:text-3xl font-semibold text-[#3A2E2C] truncate"
                    style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                  >
                    {editingId
                      ? editingProvider?.businessName || 'Editar proveedor'
                      : 'Registrar proveedor manualmente'}
                  </h2>
                  <p className="text-xs text-[#6E5E5B]">
                    {editingId
                      ? 'Administra perfil, cobertura, paquetes, adicionales y acceso'
                      : 'Paso 1: Guarda los datos base para habilitar paquetes y adicionales'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className={`${ED_BTN_ICON} !w-9 !h-9`}
                  aria-label="Cerrar editor"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-7 space-y-5">
                {/* Pestañas del editor */}
                <div className={`${ED_INSET} p-1.5 flex flex-wrap gap-1.5`}>
                  <button
                    type="button"
                    onClick={() => setEditorTab('general')}
                    className={`flex-1 min-w-[130px] px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      editorTab === 'general'
                        ? 'bg-[#9E6C65] text-white shadow-xs'
                        : 'text-[#5C4F4C] hover:text-[#3A2E2C]'
                    }`}
                  >
                    1. Perfil y cobertura
                  </button>
                  <button
                    type="button"
                    disabled={!editingId}
                    onClick={() => setEditorTab('packages')}
                    className={`flex-1 min-w-[130px] px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed tabular-nums ${
                      editorTab === 'packages'
                        ? 'bg-[#9E6C65] text-white shadow-xs'
                        : 'text-[#5C4F4C] hover:text-[#3A2E2C]'
                    }`}
                  >
                    2. Paquetes ({editingProvider?.packages.length ?? 0})
                  </button>
                  <button
                    type="button"
                    disabled={!editingId}
                    onClick={() => setEditorTab('additionals')}
                    className={`flex-1 min-w-[125px] px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed tabular-nums ${
                      editorTab === 'additionals'
                        ? 'bg-[#9E6C65] text-white shadow-xs'
                        : 'text-[#5C4F4C] hover:text-[#3A2E2C]'
                    }`}
                  >
                    3. Adicionales ({editingProvider?.additionals.length ?? 0})
                  </button>
                  <button
                    type="button"
                    disabled={!editingId}
                    onClick={() => setEditorTab('credentials')}
                    className={`flex-1 min-w-[125px] px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      editorTab === 'credentials'
                        ? 'bg-[#9E6C65] text-white shadow-xs'
                        : 'text-[#5C4F4C] hover:text-[#3A2E2C]'
                    }`}
                  >
                    4. Acceso y clave
                  </button>
                </div>

                {/* PESTAÑA 1: PERFIL Y COBERTURA */}
                {editorTab === 'general' && (
                  <form onSubmit={handleSaveEditor} className="space-y-4 sm:space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="sm:col-span-2">
                        <label className={ED_LABEL}>Nombre comercial *</label>
                        <input
                          type="text"
                          value={edBusinessName}
                          onChange={(e) => setEdBusinessName(e.target.value)}
                          className={ED_INPUT}
                          required
                        />
                      </div>
                      <div>
                        <label className={ED_LABEL}>Estado</label>
                        <select
                          value={edStatus}
                          onChange={(e) => setEdStatus(e.target.value as ProviderStatus)}
                          className={ED_INPUT}
                        >
                          <option value="active">Activo</option>
                          <option value="pending">Pendiente</option>
                          <option value="suspended">Suspendido</option>
                          <option value="inactive">Inactivo</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={ED_LABEL}>Rubro / Categoría</label>
                        <select
                          value={edCategoryId}
                          onChange={(e) => setEdCategoryId(e.target.value)}
                          className={ED_INPUT}
                        >
                          <option value="">Selecciona rubro</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={ED_LABEL}>Ciudad de origen</label>
                        <select
                          value={edOriginCityId}
                          onChange={(e) => setEdOriginCityId(e.target.value)}
                          className={ED_INPUT}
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

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className={ED_LABEL}>Persona de contacto</label>
                        <input
                          type="text"
                          value={edContactPerson}
                          onChange={(e) => setEdContactPerson(e.target.value)}
                          className={ED_INPUT}
                        />
                      </div>
                      <div>
                        <label className={ED_LABEL}>Teléfono / WhatsApp</label>
                        <input
                          type="text"
                          value={edPhone}
                          onChange={(e) => setEdPhone(e.target.value)}
                          className={ED_INPUT}
                        />
                      </div>
                      <div>
                        <label className={ED_LABEL}>Correo</label>
                        <input
                          type="email"
                          value={edEmail}
                          onChange={(e) => setEdEmail(e.target.value)}
                          className={ED_INPUT}
                        />
                      </div>
                    </div>

                    <EditorialImageUploadField
                      label="Fotografía o logotipo"
                      value={edLogoUrl}
                      onChange={setEdLogoUrl}
                      square
                    />

                    <div>
                      <label className={ED_LABEL}>Descripción</label>
                      <textarea
                        rows={3}
                        value={edDescription}
                        onChange={(e) => setEdDescription(e.target.value)}
                        className={ED_INPUT}
                      />
                    </div>

                    <div>
                      <label className={ED_LABEL}>Ciudades de cobertura</label>
                      <div className={`${ED_INSET} p-3 flex flex-wrap gap-1.5`}>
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
                              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#9E6C65] text-white'
                                  : 'bg-[#FFFDFB] text-[#443836] border border-[#E5D5CE] hover:bg-[#F5EAE6]'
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
                        <label className={`${ED_LABEL} !mb-0`}>Redes sociales (máx. 3)</label>
                        <button
                          type="button"
                          disabled={edSocials.length >= 3}
                          onClick={() =>
                            setEdSocials((prev) => [...prev, { networkName: 'Instagram', url: '' }])
                          }
                          className={`${ED_BTN} !px-3 !py-1 text-xs`}
                        >
                          <Plus className="w-3.5 h-3.5 text-[#9E6C65]" />
                          <span>Agregar red</span>
                        </button>
                      </div>
                      {edSocials.length > 0 && (
                        <div className="space-y-2">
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
                                  className={ED_INPUT}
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
                                  className={ED_INPUT}
                                />
                              </div>
                              <div className="sm:col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEdSocials((prev) => prev.filter((_, i) => i !== idx))}
                                  className={`${ED_BTN_ICON} text-[#A1454A] hover:bg-rose-50`}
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

                    <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-[#EBDCD6]">
                      <button type="button" onClick={() => setEditorOpen(false)} className={ED_BTN}>
                        Cerrar
                      </button>
                      <button type="submit" disabled={savingEditor} className={ED_BTN_PRIMARY}>
                        {savingEditor ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>{editingId ? 'Guardar perfil' : 'Crear proveedor y agregar paquetes'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* PESTAÑA 2: PAQUETES DEL PROVEEDOR */}
                {editorTab === 'packages' && editingId && editingProvider && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-[#3A2E2C]">
                          Paquetes · {editingProvider.businessName}
                        </h3>
                        <p className="text-xs text-[#6E5E5B]">
                          Si dejas el precio vacío, se mostrará &ldquo;Consultar precio&rdquo;.
                        </p>
                      </div>
                      <button type="button" onClick={openNewAdmPkg} className={ED_BTN_PRIMARY}>
                        <Plus className="w-4 h-4" />
                        <span>Agregar paquete</span>
                      </button>
                    </div>

                    {admPkgOpen && (
                      <form onSubmit={handleSaveAdmPkg} className={`${ED_INSET} p-4 sm:p-5 space-y-3.5`}>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#3A2E2C]">
                            {admPkgId ? 'Editar paquete' : 'Nuevo paquete'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAdmPkgOpen(false)}
                            className="text-xs font-semibold text-[#6E5E5B] hover:text-[#3A2E2C] cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className={ED_LABEL}>Nombre del paquete *</label>
                            <input
                              type="text"
                              value={admPkgName}
                              onChange={(e) => setAdmPkgName(e.target.value)}
                              placeholder="ej. Paquete Esencial"
                              className={ED_INPUT}
                              required
                            />
                          </div>
                          <div>
                            <label className={ED_LABEL}>Moneda</label>
                            <select
                              value={admPkgCurrency}
                              onChange={(e) => setAdmPkgCurrency(e.target.value)}
                              className={ED_INPUT}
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
                            <label className={ED_LABEL}>Precio (opcional)</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={admPkgPrice}
                              onChange={(e) => setAdmPkgPrice(e.target.value)}
                              placeholder="Vacío = Consultar precio"
                              className={ED_INPUT}
                            />
                          </div>
                          <div className="flex items-end pb-2.5">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#443836] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={admPkgPublished}
                                onChange={(e) => setAdmPkgPublished(e.target.checked)}
                                className="w-4 h-4 accent-[#9E6C65]"
                              />
                              <span>Publicado en la ficha</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className={ED_LABEL}>Descripción</label>
                          <textarea
                            rows={2}
                            value={admPkgDesc}
                            onChange={(e) => setAdmPkgDesc(e.target.value)}
                            className={ED_INPUT}
                          />
                        </div>

                        <EditorialImageUploadField
                          label="Fotografía referencial (opcional)"
                          value={admPkgPhoto}
                          onChange={setAdmPkgPhoto}
                        />

                        <div>
                          <label className={ED_LABEL}>Servicios incluidos (uno por línea)</label>
                          <textarea
                            rows={3}
                            value={admPkgIncludedText}
                            onChange={(e) => setAdmPkgIncludedText(e.target.value)}
                            placeholder={'8 horas de cobertura\nEntrega digital en HD'}
                            className={ED_INPUT}
                          />
                        </div>

                        <div>
                          <label className={ED_LABEL}>Condiciones o notas</label>
                          <input
                            type="text"
                            value={admPkgConditions}
                            onChange={(e) => setAdmPkgConditions(e.target.value)}
                            className={ED_INPUT}
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setAdmPkgOpen(false)} className={ED_BTN}>
                            Cancelar
                          </button>
                          <button type="submit" disabled={savingAdmPkg} className={ED_BTN_PRIMARY}>
                            {savingAdmPkg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            <span>Guardar paquete</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {editingProvider.packages.length === 0 ? (
                      <div className={`${ED_INSET} p-6 text-center text-sm text-[#6E5E5B]`}>
                        Este proveedor aún no tiene paquetes registrados. Haz clic en &ldquo;Agregar paquete&rdquo;.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {editingProvider.packages.map((pkg, idx) => (
                          <div
                            key={pkg.id}
                            className={`${ED_CARD_SM} p-3.5 flex flex-col sm:flex-row justify-between gap-3 items-start`}
                          >
                            <div className="flex gap-3 min-w-0 flex-1">
                              {pkg.photoUrl && (
                                <img
                                  src={pkg.photoUrl}
                                  alt={pkg.name}
                                  referrerPolicy="no-referrer"
                                  className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#F4E8E3]"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-[#3A2E2C]">{pkg.name}</span>
                                  <span className="text-xs font-bold text-[#8A5A53] tabular-nums">
                                    · {formatPackagePrice(pkg.price, pkg.currency)}
                                  </span>
                                  {!pkg.isPublished && (
                                    <span className="text-[11px] font-semibold text-[#9A6838]">(Oculto)</span>
                                  )}
                                </div>
                                {pkg.description && <p className="text-xs text-[#524441] mt-1">{pkg.description}</p>}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveAdmPkg(idx, -1)}
                                className={ED_BTN_ICON}
                                aria-label="Subir paquete"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === editingProvider.packages.length - 1}
                                onClick={() => handleMoveAdmPkg(idx, 1)}
                                className={ED_BTN_ICON}
                                aria-label="Bajar paquete"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditAdmPkg(pkg)}
                                className={ED_BTN_ICON}
                                aria-label={`Editar ${pkg.name}`}
                                title="Editar paquete"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAdmPkg(pkg.id)}
                                className={`${ED_BTN_ICON} text-[#A1454A] hover:bg-rose-50`}
                                aria-label={`Eliminar ${pkg.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-between pt-2 border-t border-[#EBDCD6]">
                      <button type="button" onClick={() => setEditorTab('additionals')} className={ED_BTN}>
                        <Sparkles className="w-4 h-4 text-[#9E6C65]" />
                        <span>Ir a adicionales</span>
                      </button>
                      <button type="button" onClick={() => setEditorOpen(false)} className={ED_BTN_PRIMARY}>
                        Listo
                      </button>
                    </div>
                  </div>
                )}

                {/* PESTAÑA 3: SERVICIOS ADICIONALES DEL PROVEEDOR */}
                {editorTab === 'additionals' && editingId && editingProvider && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-[#3A2E2C]">
                          Servicios adicionales · {editingProvider.businessName}
                        </h3>
                        <p className="text-xs text-[#6E5E5B]">
                          Complementos opcionales publicados en la ficha del proveedor
                        </p>
                      </div>
                      <button type="button" onClick={openNewAdmAdd} className={ED_BTN_PRIMARY}>
                        <Plus className="w-4 h-4" />
                        <span>Agregar adicional</span>
                      </button>
                    </div>

                    {admAddOpen && (
                      <form onSubmit={handleSaveAdmAdd} className={`${ED_INSET} p-4 sm:p-5 space-y-3.5`}>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#3A2E2C]">
                            {admAddId ? 'Editar servicio adicional' : 'Nuevo servicio adicional'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAdmAddOpen(false)}
                            className="text-xs font-semibold text-[#6E5E5B] hover:text-[#3A2E2C] cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className={ED_LABEL}>Nombre del servicio adicional *</label>
                            <input
                              type="text"
                              value={admAddName}
                              onChange={(e) => setAdmAddName(e.target.value)}
                              placeholder="ej. Hora extra / Dron 4K"
                              className={ED_INPUT}
                              required
                            />
                          </div>
                          <div>
                            <label className={ED_LABEL}>Moneda</label>
                            <select
                              value={admAddCurrency}
                              onChange={(e) => setAdmAddCurrency(e.target.value)}
                              className={ED_INPUT}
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
                            <label className={ED_LABEL}>Precio (opcional)</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={admAddPrice}
                              onChange={(e) => setAdmAddPrice(e.target.value)}
                              placeholder="Vacío = Consultar precio"
                              className={ED_INPUT}
                            />
                          </div>
                          <div className="flex items-end pb-2.5">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#443836] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={admAddPublished}
                                onChange={(e) => setAdmAddPublished(e.target.checked)}
                                className="w-4 h-4 accent-[#9E6C65]"
                              />
                              <span>Publicado</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className={ED_LABEL}>Descripción</label>
                          <textarea
                            rows={2}
                            value={admAddDesc}
                            onChange={(e) => setAdmAddDesc(e.target.value)}
                            className={ED_INPUT}
                          />
                        </div>

                        <EditorialImageUploadField
                          label="Imagen referencial (opcional)"
                          value={admAddPhoto}
                          onChange={setAdmAddPhoto}
                        />

                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setAdmAddOpen(false)} className={ED_BTN}>
                            Cancelar
                          </button>
                          <button type="submit" disabled={savingAdmAdd} className={ED_BTN_PRIMARY}>
                            {savingAdmAdd ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            <span>Guardar adicional</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {editingProvider.additionals.length === 0 ? (
                      <div className={`${ED_INSET} p-6 text-center text-sm text-[#6E5E5B]`}>
                        Este proveedor aún no tiene servicios adicionales registrados.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {editingProvider.additionals.map((add) => (
                          <div key={add.id} className={`${ED_CARD_SM} p-3.5 flex flex-col justify-between gap-2`}>
                            <div className="flex gap-3 items-start">
                              {add.photoUrl && (
                                <img
                                  src={add.photoUrl}
                                  alt={add.name}
                                  referrerPolicy="no-referrer"
                                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#F4E8E3]"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-bold text-[#3A2E2C]">{add.name}</div>
                                <div className="text-xs font-bold text-[#8A5A53] tabular-nums">
                                  {formatPackagePrice(add.price, add.currency)}
                                </div>
                                {add.description && <p className="text-xs text-[#524441] mt-1">{add.description}</p>}
                              </div>
                            </div>
                            <div className="flex justify-end gap-1.5 pt-2 border-t border-[#F0E2DC]">
                              <button
                                type="button"
                                onClick={() => openEditAdmAdd(add)}
                                className={ED_BTN_ICON}
                                aria-label={`Editar ${add.name}`}
                                title="Editar adicional"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAdmAdd(add.id)}
                                className={`${ED_BTN_ICON} text-[#A1454A] hover:bg-rose-50`}
                                aria-label={`Eliminar ${add.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-end pt-2 border-t border-[#EBDCD6]">
                      <button type="button" onClick={() => setEditorOpen(false)} className={ED_BTN_PRIMARY}>
                        Listo
                      </button>
                    </div>
                  </div>
                )}

                {/* PESTAÑA 4: ACCESO Y CLAVE DEL PROVEEDOR */}
                {editorTab === 'credentials' && editingId && editingProvider && (
                  <div className="space-y-4">
                    <div className={`${ED_INSET} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                      <div>
                        <div className="text-[11px] font-bold text-[#6E5E5B] uppercase tracking-wider">
                          Estado de acceso al portal (/proveedor/login)
                        </div>
                        <p className="text-sm font-bold text-[#3A2E2C] mt-1">
                          {editingProvider.accountId
                            ? `Cuenta activa: ${editingProvider.accountUsername}`
                            : 'Este proveedor aún no tiene usuario y clave definidos'}
                        </p>
                        <p className="text-xs text-[#524441] mt-0.5">
                          Los proveedores registrados por enlace crean su propia clave; aquí puedes definirla o restablecerla en cualquier momento.
                        </p>
                      </div>
                      <EditorialCopyButton
                        text={
                          typeof window !== 'undefined'
                            ? `${window.location.origin}/proveedor/login`
                            : '/proveedor/login'
                        }
                        label="Copiar link"
                      />
                    </div>

                    <form onSubmit={handleSaveCredentials} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label htmlFor="cred-user" className={ED_LABEL}>
                            Usuario de acceso *
                          </label>
                          <input
                            id="cred-user"
                            type="text"
                            value={credUsername}
                            onChange={(e) => setCredUsername(e.target.value)}
                            placeholder="ej. studio.aurora"
                            className={ED_INPUT}
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="cred-email" className={ED_LABEL}>
                            Correo de acceso *
                          </label>
                          <input
                            id="cred-email"
                            type="email"
                            value={credEmail}
                            onChange={(e) => setCredEmail(e.target.value)}
                            placeholder="contacto@proveedor.com"
                            className={ED_INPUT}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label htmlFor="cred-pass" className={`${ED_LABEL} !mb-0`}>
                            {editingProvider.accountId
                              ? 'Nueva contraseña (opcional si solo cambias usuario/correo)'
                              : 'Contraseña de acceso *'}
                          </label>
                          <button
                            type="button"
                            onClick={generateSecurePassword}
                            className={`${ED_BTN} !px-3 !py-1 text-xs`}
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-[#9E6C65]" />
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
                            className={`${ED_INPUT} !pr-11`}
                            required={!editingProvider.accountId}
                          />
                          <button
                            type="button"
                            onClick={() => setShowCredPassword((v) => !v)}
                            className="absolute right-3 top-2.5 text-[#6E5E5B] hover:text-[#3A2E2C] cursor-pointer"
                            aria-label="Mostrar u ocultar contraseña"
                          >
                            {showCredPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-2 text-[11px] font-semibold">
                          <span className={credPassword.length >= 8 ? 'text-[#4F6349]' : 'text-[#6E5E5B]'}>
                            {credPassword.length >= 8 ? '✓' : '•'} Mín. 8 caracteres
                          </span>
                          <span className={/[A-Za-z]/.test(credPassword) ? 'text-[#4F6349]' : 'text-[#6E5E5B]'}>
                            {/[A-Za-z]/.test(credPassword) ? '✓' : '•'} Incluye letras
                          </span>
                          <span className={/\d/.test(credPassword) ? 'text-[#4F6349]' : 'text-[#6E5E5B]'}>
                            {/\d/.test(credPassword) ? '✓' : '•'} Incluye números
                          </span>
                        </div>
                      </div>

                      {credFeedback && (
                        <div
                          className={`${ED_INSET} p-3.5 text-xs font-semibold ${
                            credFeedback.type === 'ok' ? 'text-[#4F6349]' : 'text-[#A1454A]'
                          }`}
                        >
                          {credFeedback.text}
                        </div>
                      )}

                      {savedCredSummary && (
                        <div className={`${ED_INSET} p-4 space-y-2`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#4F6349]">
                              Credenciales listas para compartir con el proveedor
                            </span>
                            <EditorialCopyButton text={savedCredSummary} label="Copiar todo" />
                          </div>
                          <p className="text-xs font-mono text-[#3A2E2C] break-all">{savedCredSummary}</p>
                        </div>
                      )}

                      <div className="flex justify-end gap-2.5 pt-2 border-t border-[#EBDCD6]">
                        <button type="button" onClick={() => setEditorOpen(false)} className={ED_BTN}>
                          Cerrar
                        </button>
                        <button type="submit" disabled={savingCreds} className={ED_BTN_PRIMARY}>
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
        </div>
      )}

      <EditorialConfirmModal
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
