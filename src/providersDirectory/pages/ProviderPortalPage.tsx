import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Eye,
  Globe,
  KeyRound,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  Package,
  Plus,
  Save,
  Share2,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import {
  ConfirmModal,
  CopyButton,
  ImageUploadField,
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
  InvitationShareInfo,
  ProviderAdditional,
  ProviderPackage,
  ProviderProfile,
  ProviderSocialLink,
} from '../types';

type PortalSection =
  | 'profile'
  | 'location'
  | 'socials'
  | 'packages'
  | 'additionals'
  | 'account'
  | 'invite'
  | 'preview';

const SOCIAL_NETWORK_OPTIONS = [
  'Instagram',
  'Facebook',
  'TikTok',
  'YouTube',
  'Pinterest',
  'Otra',
];

const CURRENCY_OPTIONS = ['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'];

function sectionFromPath(pathname: string): PortalSection {
  if (pathname.startsWith('/proveedor/perfil')) return 'profile';
  if (pathname.startsWith('/proveedor/paquetes')) return 'packages';
  if (pathname.startsWith('/proveedor/adicionales')) return 'additionals';
  if (pathname.startsWith('/proveedor/cuenta')) return 'account';
  return 'profile';
}

export function ProviderPortalPage({
  pathname,
  navigate,
}: {
  pathname: string;
  navigate: (path: string) => void;
}) {
  const { session, invitationShare, setInvitationShare, logout } = useDirectoryAuth();
  const [section, setSection] = useState<PortalSection>(() => sectionFromPath(pathname));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [provider, setProvider] = useState<ProviderProfile | null>(null);
  const [categories, setCategories] = useState<DirectoryCategory[]>([]);
  const [cities, setCities] = useState<DirectoryCity[]>([]);
  const [shareInfo, setShareInfo] = useState<InvitationShareInfo | null>(invitationShare);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Profile / Location / Socials editable state
  const [businessName, setBusinessName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [originCityId, setOriginCityId] = useState('');
  const [coverageCityIds, setCoverageCityIds] = useState<string[]>([]);
  const [socialLinks, setSocialLinks] = useState<ProviderSocialLink[]>([]);
  const [isPublished, setIsPublished] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  // Package modal/form state
  const [pkgFormOpen, setPkgFormOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgName, setPkgName] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgPhoto, setPkgPhoto] = useState('');
  const [pkgPrice, setPkgPrice] = useState('');
  const [pkgCurrency, setPkgCurrency] = useState('PEN');
  const [pkgIncludedText, setPkgIncludedText] = useState('');
  const [pkgConditions, setPkgConditions] = useState('');
  const [pkgPublished, setPkgPublished] = useState(true);
  const [savingPkg, setSavingPkg] = useState(false);

  // Additional modal/form state
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [editingAddId, setEditingAddId] = useState<string | null>(null);
  const [addName, setAddName] = useState('');
  const [addDesc, setAddDesc] = useState('');
  const [addPhoto, setAddPhoto] = useState('');
  const [addPrice, setAddPrice] = useState('');
  const [addCurrency, setAddCurrency] = useState('PEN');
  const [addPublished, setAddPublished] = useState(true);
  const [savingAdd, setSavingAdd] = useState(false);

  // Confirm delete state
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'pkg' | 'add'; id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Account password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    setSection(sectionFromPath(pathname));
  }, [pathname]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const syncFormFromProvider = (p: ProviderProfile) => {
    setBusinessName(p.businessName || '');
    setCategoryId(p.categoryId || '');
    setContactPerson(p.contactPerson || '');
    setPhone(p.phone || '');
    setEmail(p.email || '');
    setLogoUrl(p.logoUrl || '');
    setDescription(p.description || '');
    setOriginCityId(p.originCityId || '');
    setCoverageCityIds(p.coverageCities.map((c) => c.id));
    setSocialLinks(p.socialLinks.map((s) => ({ networkName: s.networkName, url: s.url })));
    setIsPublished(p.isPublished);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [profRes, catRes, invRes] = await Promise.all([
        directoryApi.getProviderProfile(),
        directoryApi.getPublicCatalogs(),
        directoryApi.getProviderInvitationShare(),
      ]);
      setProvider(profRes.provider);
      syncFormFromProvider(profRes.provider);
      setCategories(catRes.categories);
      setCities(catRes.cities);
      setShareInfo(invRes.invitationShare);
      setInvitationShare(invRes.invitationShare);
    } catch (err: any) {
      showToast('err', err?.message || 'Error al cargar tu portal.');
    } finally {
      setLoading(false);
    }
  }, [setInvitationShare]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const selectMenu = (target: PortalSection, targetPath?: string) => {
    setSection(target);
    setMobileMenuOpen(false);
    if (targetPath && targetPath !== pathname) {
      navigate(targetPath);
    }
  };

  const handleSaveProfileSection = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!businessName.trim()) {
      showToast('err', 'El nombre del proveedor es obligatorio.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await directoryApi.saveProviderProfile({
        businessName: businessName.trim(),
        categoryId,
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim(),
        logoUrl,
        description: description.trim(),
        originCityId,
        coverageCityIds,
        socialLinks: socialLinks.filter((s) => s.networkName.trim() || s.url.trim()),
        isPublished,
      });
      setProvider(res.provider);
      syncFormFromProvider(res.provider);
      showToast('ok', 'Cambios guardados correctamente.');
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudieron guardar los cambios.');
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleCoverageCity = (cid: string) => {
    setCoverageCityIds((prev) =>
      prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid],
    );
  };

  const addSocialRow = () => {
    if (socialLinks.length >= 3) return;
    setSocialLinks((prev) => [...prev, { networkName: 'Instagram', url: '' }]);
  };

  const updateSocialRow = (idx: number, field: 'networkName' | 'url', val: string) => {
    setSocialLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));
  };

  const removeSocialRow = (idx: number) => {
    setSocialLinks((prev) => prev.filter((_, i) => i !== idx));
  };

  // Package handlers
  const openNewPkg = () => {
    setEditingPkgId(null);
    setPkgName('');
    setPkgDesc('');
    setPkgPhoto('');
    setPkgPrice('');
    setPkgCurrency('PEN');
    setPkgIncludedText('');
    setPkgConditions('');
    setPkgPublished(true);
    setPkgFormOpen(true);
  };

  const openEditPkg = (pkg: ProviderPackage) => {
    setEditingPkgId(pkg.id);
    setPkgName(pkg.name);
    setPkgDesc(pkg.description);
    setPkgPhoto(pkg.photoUrl);
    setPkgPrice(pkg.price !== null ? String(pkg.price) : '');
    setPkgCurrency(pkg.currency || 'PEN');
    setPkgIncludedText(pkg.includedServices.join('\n'));
    setPkgConditions(pkg.conditions);
    setPkgPublished(pkg.isPublished);
    setPkgFormOpen(true);
  };

  const handleSavePkg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pkgName.trim().length < 2) {
      showToast('err', 'Ingresa el nombre del paquete.');
      return;
    }
    const parsedPrice = pkgPrice.trim() === '' ? null : Number(pkgPrice);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      showToast('err', 'Ingresa un precio válido o déjalo vacío para "Consultar precio".');
      return;
    }
    setSavingPkg(true);
    try {
      const includedServices = pkgIncludedText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const res = await directoryApi.saveProviderPackage({
        id: editingPkgId || undefined,
        name: pkgName.trim(),
        description: pkgDesc.trim(),
        photoUrl: pkgPhoto,
        price: parsedPrice,
        currency: pkgCurrency,
        includedServices,
        conditions: pkgConditions.trim(),
        isPublished: pkgPublished,
      });
      setProvider((prev) => (prev ? { ...prev, packages: res.packages } : prev));
      setPkgFormOpen(false);
      showToast('ok', editingPkgId ? 'Paquete actualizado.' : 'Paquete agregado.');
    } catch (err: any) {
      showToast('err', err?.message || 'Error al guardar el paquete.');
    } finally {
      setSavingPkg(false);
    }
  };

  const movePkg = async (idx: number, dir: -1 | 1) => {
    if (!provider) return;
    const list = [...provider.packages];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(target, 0, moved);
    setProvider({ ...provider, packages: list });
    try {
      const res = await directoryApi.reorderProviderPackages(list.map((p) => p.id));
      setProvider((prev) => (prev ? { ...prev, packages: res.packages } : prev));
    } catch {
      void loadAll();
    }
  };

  // Additional handlers
  const openNewAdd = () => {
    setEditingAddId(null);
    setAddName('');
    setAddDesc('');
    setAddPhoto('');
    setAddPrice('');
    setAddCurrency('PEN');
    setAddPublished(true);
    setAddFormOpen(true);
  };

  const openEditAdd = (add: ProviderAdditional) => {
    setEditingAddId(add.id);
    setAddName(add.name);
    setAddDesc(add.description);
    setAddPhoto(add.photoUrl);
    setAddPrice(add.price !== null ? String(add.price) : '');
    setAddCurrency(add.currency || 'PEN');
    setAddPublished(add.isPublished);
    setAddFormOpen(true);
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (addName.trim().length < 2) {
      showToast('err', 'Ingresa el nombre del servicio adicional.');
      return;
    }
    const parsedPrice = addPrice.trim() === '' ? null : Number(addPrice);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      showToast('err', 'Ingresa un precio válido o déjalo vacío para "Consultar precio".');
      return;
    }
    setSavingAdd(true);
    try {
      const res = await directoryApi.saveProviderAdditional({
        id: editingAddId || undefined,
        name: addName.trim(),
        description: addDesc.trim(),
        photoUrl: addPhoto,
        price: parsedPrice,
        currency: addCurrency,
        isPublished: addPublished,
      });
      setProvider((prev) => (prev ? { ...prev, additionals: res.additionals } : prev));
      setAddFormOpen(false);
      showToast('ok', editingAddId ? 'Servicio adicional actualizado.' : 'Servicio adicional agregado.');
    } catch (err: any) {
      showToast('err', err?.message || 'Error al guardar el servicio adicional.');
    } finally {
      setSavingAdd(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'pkg') {
        const res = await directoryApi.deleteProviderPackage(deleteTarget.id);
        setProvider((prev) => (prev ? { ...prev, packages: res.packages } : prev));
        showToast('ok', 'Paquete eliminado.');
      } else {
        const res = await directoryApi.deleteProviderAdditional(deleteTarget.id);
        setProvider((prev) => (prev ? { ...prev, additionals: res.additionals } : prev));
        showToast('ok', 'Servicio adicional eliminado.');
      }
      setDeleteTarget(null);
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo eliminar.');
    } finally {
      setDeleting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      showToast('err', 'La nueva contraseña debe tener mínimo 8 caracteres con letras y números.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('err', 'Las contraseñas nuevas no coinciden.');
      return;
    }
    setChangingPass(true);
    try {
      await directoryApi.changePassword({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('ok', 'Contraseña actualizada correctamente.');
    } catch (err: any) {
      showToast('err', err?.message || 'No se pudo actualizar la contraseña.');
    } finally {
      setChangingPass(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/proveedor/login');
  };

  const inviteUrl =
    typeof window !== 'undefined' && shareInfo?.token
      ? `${window.location.origin}/proveedor/registro?token=${encodeURIComponent(shareInfo.token)}`
      : '';

  const menuItems: Array<{
    id: PortalSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    path?: string;
  }> = [
    { id: 'profile', label: 'Mi perfil', icon: User, path: '/proveedor/perfil' },
    { id: 'location', label: 'Ubicación y cobertura', icon: MapPin, path: '/proveedor/perfil' },
    { id: 'socials', label: 'Redes sociales', icon: Globe, path: '/proveedor/perfil' },
    { id: 'packages', label: 'Mis paquetes', icon: Package, path: '/proveedor/paquetes' },
    { id: 'additionals', label: 'Servicios adicionales', icon: Sparkles, path: '/proveedor/adicionales' },
    { id: 'account', label: 'Mi cuenta', icon: KeyRound, path: '/proveedor/cuenta' },
    { id: 'invite', label: 'Invitar proveedores', icon: Share2, path: '/proveedor/panel' },
  ];

  return (
    <div className={`${NEU_CANVAS} min-h-screen text-gray-800`}>
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#EBEBEB]/95 backdrop-blur-sm border-b border-gray-300/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`${NEU_BTN} !p-2 lg:hidden`}
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4 text-gray-800" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">
                CASANOVIA · Proveedor
              </div>
              <div className="text-sm font-bold text-gray-900 truncate">
                {provider?.businessName || (session?.role === 'provider' ? session.businessName : 'Mi Panel')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {provider && <ProviderStatusLabel status={provider.status} />}
            <button
              type="button"
              onClick={() => selectMenu(section === 'preview' ? 'profile' : 'preview')}
              className={NEU_BTN}
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">
                {section === 'preview' ? 'Volver a editar' : 'Vista previa'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {toast && (
          <div
            className={`mb-6 p-4 rounded-2xl text-sm font-semibold flex items-center justify-between shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] ${
              toast.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)} className="p-1 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Sidebar Menu (8 items exactos) */}
          <aside
            className={`lg:col-span-3 ${
              mobileMenuOpen ? 'block' : 'hidden lg:block'
            } ${NEU_CARD} p-4 space-y-1.5 lg:sticky lg:top-24`}
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectMenu(item.id, item.path)}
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

          {/* Main Content */}
          <main className="lg:col-span-9 space-y-6">
            {loading ? (
              <div className={`${NEU_CARD} p-12 text-center`}>
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-600" />
                <p className="text-sm text-gray-600 mt-3">Cargando tu información...</p>
              </div>
            ) : !provider ? (
              <div className={`${NEU_CARD} p-8 text-center text-sm text-gray-600`}>
                No se pudo cargar tu perfil. Intenta recargar la página.
              </div>
            ) : (
              <>
                {/* Resumen superior rápido */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className={`${NEU_CARD_SM} p-4`}>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                      Estado
                    </div>
                    <div className="mt-2">
                      <ProviderStatusLabel status={provider.status} />
                    </div>
                  </div>
                  <div className={`${NEU_CARD_SM} p-4`}>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                      Cobertura
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">
                      {provider.coverageCities.length}
                    </div>
                  </div>
                  <div className={`${NEU_CARD_SM} p-4`}>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                      Paquetes
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">
                      {provider.packages.length}
                    </div>
                  </div>
                  <div className={`${NEU_CARD_SM} p-4`}>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                      Adicionales
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">
                      {provider.additionals.length}
                    </div>
                  </div>
                </div>

                {/* VISTA PREVIA */}
                {section === 'preview' && (
                  <ProviderProfilePreview provider={provider} showAllUnpublished />
                )}

                {/* MI PERFIL */}
                {section === 'profile' && (
                  <form onSubmit={handleSaveProfileSection} className={`${NEU_CARD} p-6 sm:p-8 space-y-5`}>
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-300/60">
                      <div>
                        <h1
                          className="text-2xl font-bold text-gray-900"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          Mi perfil profesional
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Información general visible en el Directorio de Proveedores CASANOVIA
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isPublished}
                          onChange={(e) => setIsPublished(e.target.checked)}
                          className="w-4 h-4 accent-gray-900"
                        />
                        <span>Visible en directorio</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prof-name" className={NEU_LABEL}>
                          Nombre del proveedor o marca *
                        </label>
                        <input
                          id="prof-name"
                          type="text"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          className={NEU_INPUT}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-cat" className={NEU_LABEL}>
                          Categoría de servicio
                        </label>
                        <select
                          id="prof-cat"
                          value={categoryId}
                          onChange={(e) => setCategoryId(e.target.value)}
                          className={NEU_INPUT}
                        >
                          <option value="">Selecciona una categoría</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="prof-contact" className={NEU_LABEL}>
                          Nombre de contacto
                        </label>
                        <input
                          id="prof-contact"
                          type="text"
                          value={contactPerson}
                          onChange={(e) => setContactPerson(e.target.value)}
                          className={NEU_INPUT}
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-phone" className={NEU_LABEL}>
                          Teléfono / WhatsApp
                        </label>
                        <input
                          id="prof-phone"
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+51 999 000 000"
                          className={NEU_INPUT}
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-email" className={NEU_LABEL}>
                          Correo electrónico de contacto
                        </label>
                        <input
                          id="prof-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={NEU_INPUT}
                        />
                      </div>
                    </div>

                    <ImageUploadField
                      label="Fotografía o logotipo"
                      value={logoUrl}
                      onChange={setLogoUrl}
                      square
                    />

                    <div>
                      <label htmlFor="prof-desc" className={NEU_LABEL}>
                        Descripción comercial
                      </label>
                      <textarea
                        id="prof-desc"
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Cuenta tu propuesta de valor, años de experiencia y enfoque..."
                        className={NEU_INPUT}
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button type="submit" disabled={savingProfile} className={NEU_BTN_PRIMARY}>
                        {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>Guardar perfil</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* UBICACIÓN Y COBERTURA */}
                {section === 'location' && (
                  <form onSubmit={handleSaveProfileSection} className={`${NEU_CARD} p-6 sm:p-8 space-y-5`}>
                    <div>
                      <h1
                        className="text-2xl font-bold text-gray-900"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        Ubicación y cobertura geográfica
                      </h1>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Define tu ciudad de origen y todas las ciudades donde atiendes eventos
                      </p>
                    </div>

                    <div>
                      <label htmlFor="loc-origin" className={NEU_LABEL}>
                        Ciudad de origen
                      </label>
                      <select
                        id="loc-origin"
                        value={originCityId}
                        onChange={(e) => setOriginCityId(e.target.value)}
                        className={NEU_INPUT}
                      >
                        <option value="">Selecciona ciudad de origen</option>
                        {cities.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={NEU_LABEL}>
                        Ciudades de cobertura ({coverageCityIds.length} seleccionadas)
                      </label>
                      <div className={`${NEU_INSET} p-4 flex flex-wrap gap-2.5`}>
                        {cities.map((c) => {
                          const selected = coverageCityIds.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => toggleCoverageCity(c.id)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                selected
                                  ? 'bg-gray-900 text-white shadow-sm'
                                  : 'bg-[#EBEBEB] text-gray-700 shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff]'
                              }`}
                            >
                              {c.name}
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Si necesitas atender en una ciudad que aún no figura en el listado, solicita su incorporación al administrador CASANOVIA.
                      </p>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button type="submit" disabled={savingProfile} className={NEU_BTN_PRIMARY}>
                        {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>Guardar ubicación</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* REDES SOCIALES */}
                {section === 'socials' && (
                  <form onSubmit={handleSaveProfileSection} className={`${NEU_CARD} p-6 sm:p-8 space-y-5`}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h1
                          className="text-2xl font-bold text-gray-900"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          Redes sociales
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Agrega hasta 3 enlaces validados (https://) para mostrar tu trabajo
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={socialLinks.length >= 3}
                        onClick={addSocialRow}
                        className={NEU_BTN}
                      >
                        <Plus className="w-4 h-4" />
                        <span>Agregar red ({socialLinks.length}/3)</span>
                      </button>
                    </div>

                    {socialLinks.length === 0 ? (
                      <div className={`${NEU_INSET} p-6 text-center text-sm text-gray-500`}>
                        No has agregado redes sociales aún. Puedes registrar hasta 3 enlaces.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {socialLinks.map((sl, idx) => (
                          <div key={idx} className={`${NEU_CARD_SM} p-4 space-y-3`}>
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                              <div className="sm:col-span-4">
                                <label className={NEU_LABEL}>Red social</label>
                                <select
                                  value={sl.networkName}
                                  onChange={(e) => updateSocialRow(idx, 'networkName', e.target.value)}
                                  className={NEU_INPUT}
                                >
                                  {SOCIAL_NETWORK_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="sm:col-span-6">
                                <label className={NEU_LABEL}>Enlace completo (https://)</label>
                                <input
                                  type="url"
                                  value={sl.url}
                                  onChange={(e) => updateSocialRow(idx, 'url', e.target.value)}
                                  placeholder="https://instagram.com/tumarca"
                                  className={NEU_INPUT}
                                  required
                                />
                              </div>
                              <div className="sm:col-span-2 flex items-center gap-2 justify-end">
                                {sl.url && <CopyButton text={sl.url} label="Copiar" />}
                                <button
                                  type="button"
                                  onClick={() => removeSocialRow(idx)}
                                  aria-label="Eliminar red social"
                                  className={`${NEU_BTN} !p-2.5 text-rose-600`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <button type="submit" disabled={savingProfile} className={NEU_BTN_PRIMARY}>
                        {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>Guardar redes sociales</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* MIS PAQUETES Y SERVICIOS */}
                {section === 'packages' && (
                  <div className={`${NEU_CARD} p-6 sm:p-8 space-y-6`}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                          MIS PAQUETES Y SERVICIOS
                        </p>
                        <h1
                          className="text-2xl font-bold text-gray-900 mt-0.5"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          Paquetes comerciales
                        </h1>
                      </div>
                      <button type="button" onClick={openNewPkg} className={NEU_BTN_PRIMARY}>
                        <Plus className="w-4 h-4" />
                        <span>Nuevo paquete</span>
                      </button>
                    </div>

                    {pkgFormOpen && (
                      <form onSubmit={handleSavePkg} className={`${NEU_INSET} p-5 sm:p-6 space-y-4`}>
                        <div className="flex items-center justify-between">
                          <h2 className="text-base font-bold text-gray-900">
                            {editingPkgId ? 'Editar paquete' : 'Agregar paquete'}
                          </h2>
                          <button
                            type="button"
                            onClick={() => setPkgFormOpen(false)}
                            className="text-xs font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
                          >
                            Cerrar
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="sm:col-span-2">
                            <label htmlFor="pkg-name" className={NEU_LABEL}>
                              Nombre del paquete *
                            </label>
                            <input
                              id="pkg-name"
                              type="text"
                              value={pkgName}
                              onChange={(e) => setPkgName(e.target.value)}
                              placeholder="ej. Cobertura Completa de Boda"
                              className={NEU_INPUT}
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor="pkg-currency" className={NEU_LABEL}>
                              Moneda
                            </label>
                            <select
                              id="pkg-currency"
                              value={pkgCurrency}
                              onChange={(e) => setPkgCurrency(e.target.value)}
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

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="pkg-price" className={NEU_LABEL}>
                              Precio referencial (opcional)
                            </label>
                            <input
                              id="pkg-price"
                              type="number"
                              step="0.01"
                              min="0"
                              value={pkgPrice}
                              onChange={(e) => setPkgPrice(e.target.value)}
                              placeholder="Dejar vacío para mostrar 'Consultar precio'"
                              className={NEU_INPUT}
                            />
                          </div>
                          <div className="flex items-end pb-3">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={pkgPublished}
                                onChange={(e) => setPkgPublished(e.target.checked)}
                                className="w-4 h-4 accent-gray-900"
                              />
                              <span>Publicar paquete en mi perfil</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="pkg-desc" className={NEU_LABEL}>
                            Descripción del paquete
                          </label>
                          <textarea
                            id="pkg-desc"
                            rows={2}
                            value={pkgDesc}
                            onChange={(e) => setPkgDesc(e.target.value)}
                            className={NEU_INPUT}
                          />
                        </div>

                        <ImageUploadField
                          label="Fotografía referencial (opcional)"
                          value={pkgPhoto}
                          onChange={setPkgPhoto}
                        />

                        <div>
                          <label htmlFor="pkg-inc" className={NEU_LABEL}>
                            Servicios incluidos (uno por línea)
                          </label>
                          <textarea
                            id="pkg-inc"
                            rows={3}
                            value={pkgIncludedText}
                            onChange={(e) => setPkgIncludedText(e.target.value)}
                            placeholder={'8 horas de cobertura\nSesión pre-boda\nGalería digital privada'}
                            className={NEU_INPUT}
                          />
                        </div>

                        <div>
                          <label htmlFor="pkg-cond" className={NEU_LABEL}>
                            Condiciones o notas
                          </label>
                          <input
                            id="pkg-cond"
                            type="text"
                            value={pkgConditions}
                            onChange={(e) => setPkgConditions(e.target.value)}
                            placeholder="ej. Viáticos fuera de Lima se cotizan aparte"
                            className={NEU_INPUT}
                          />
                        </div>

                        <div className="flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setPkgFormOpen(false)}
                            className={NEU_BTN}
                          >
                            Cancelar
                          </button>
                          <button type="submit" disabled={savingPkg} className={NEU_BTN_PRIMARY}>
                            {savingPkg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            <span>Guardar paquete</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {provider.packages.length === 0 ? (
                      <div className={`${NEU_INSET} p-8 text-center text-sm text-gray-500`}>
                        Aún no has creado paquetes comerciales.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {provider.packages.map((pkg, idx) => (
                          <div
                            key={pkg.id}
                            className={`${NEU_CARD_SM} p-5 flex flex-col sm:flex-row gap-4 justify-between items-start`}
                          >
                            <div className="flex gap-4 min-w-0 flex-1">
                              {pkg.photoUrl && (
                                <img
                                  src={pkg.photoUrl}
                                  alt={pkg.name}
                                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-gray-200"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-base font-bold text-gray-900">{pkg.name}</h3>
                                  <span className="text-xs font-bold text-gray-700 tabular-nums">
                                    · {formatPackagePrice(pkg.price, pkg.currency)}
                                  </span>
                                  {!pkg.isPublished && (
                                    <span className="text-[11px] font-semibold text-amber-700">
                                      (Oculto)
                                    </span>
                                  )}
                                </div>
                                {pkg.description && (
                                  <p className="text-xs text-gray-600 mt-1">{pkg.description}</p>
                                )}
                                {pkg.includedServices.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-2">
                                    {pkg.includedServices.map((srv, sIdx) => (
                                      <span
                                        key={sIdx}
                                        className="inline-flex items-center gap-1 text-[11px] text-gray-700 bg-white/50 px-2 py-0.5 rounded-lg"
                                      >
                                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                        {srv}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => movePkg(idx, -1)}
                                aria-label="Subir orden"
                                className={`${NEU_BTN} !p-2`}
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === provider.packages.length - 1}
                                onClick={() => movePkg(idx, 1)}
                                aria-label="Bajar orden"
                                className={`${NEU_BTN} !p-2`}
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditPkg(pkg)}
                                className={`${NEU_BTN} text-xs px-3 py-2`}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget({ type: 'pkg', id: pkg.id, name: pkg.name })}
                                aria-label={`Eliminar ${pkg.name}`}
                                className={`${NEU_BTN} !p-2 text-rose-600`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* SERVICIOS ADICIONALES */}
                {section === 'additionals' && (
                  <div className={`${NEU_CARD} p-6 sm:p-8 space-y-6`}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                          SERVICIOS ADICIONALES
                        </p>
                        <h1
                          className="text-2xl font-bold text-gray-900 mt-0.5"
                          style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                          Complementos y extras
                        </h1>
                      </div>
                      <button type="button" onClick={openNewAdd} className={NEU_BTN_PRIMARY}>
                        <Plus className="w-4 h-4" />
                        <span>Nuevo adicional</span>
                      </button>
                    </div>

                    {addFormOpen && (
                      <form onSubmit={handleSaveAdd} className={`${NEU_INSET} p-5 sm:p-6 space-y-4`}>
                        <div className="flex items-center justify-between">
                          <h2 className="text-base font-bold text-gray-900">
                            {editingAddId ? 'Editar servicio adicional' : 'Agregar servicio adicional'}
                          </h2>
                          <button
                            type="button"
                            onClick={() => setAddFormOpen(false)}
                            className="text-xs font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
                          >
                            Cerrar
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="sm:col-span-2">
                            <label htmlFor="add-name" className={NEU_LABEL}>
                              Nombre del servicio adicional *
                            </label>
                            <input
                              id="add-name"
                              type="text"
                              value={addName}
                              onChange={(e) => setAddName(e.target.value)}
                              placeholder="ej. Dron 4K / Hora extra"
                              className={NEU_INPUT}
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor="add-currency" className={NEU_LABEL}>
                              Moneda
                            </label>
                            <select
                              id="add-currency"
                              value={addCurrency}
                              onChange={(e) => setAddCurrency(e.target.value)}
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

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="add-price" className={NEU_LABEL}>
                              Precio (opcional)
                            </label>
                            <input
                              id="add-price"
                              type="number"
                              step="0.01"
                              min="0"
                              value={addPrice}
                              onChange={(e) => setAddPrice(e.target.value)}
                              placeholder="Dejar vacío para 'Consultar precio'"
                              className={NEU_INPUT}
                            />
                          </div>
                          <div className="flex items-end pb-3">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={addPublished}
                                onChange={(e) => setAddPublished(e.target.checked)}
                                className="w-4 h-4 accent-gray-900"
                              />
                              <span>Publicar adicional</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="add-desc" className={NEU_LABEL}>
                            Descripción
                          </label>
                          <textarea
                            id="add-desc"
                            rows={2}
                            value={addDesc}
                            onChange={(e) => setAddDesc(e.target.value)}
                            className={NEU_INPUT}
                          />
                        </div>

                        <ImageUploadField
                          label="Imagen referencial (opcional)"
                          value={addPhoto}
                          onChange={setAddPhoto}
                        />

                        <div className="flex justify-end gap-3">
                          <button type="button" onClick={() => setAddFormOpen(false)} className={NEU_BTN}>
                            Cancelar
                          </button>
                          <button type="submit" disabled={savingAdd} className={NEU_BTN_PRIMARY}>
                            {savingAdd ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            <span>Guardar adicional</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {provider.additionals.length === 0 ? (
                      <div className={`${NEU_INSET} p-8 text-center text-sm text-gray-500`}>
                        Aún no has registrado servicios adicionales.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {provider.additionals.map((add) => (
                          <div key={add.id} className={`${NEU_CARD_SM} p-4 flex flex-col justify-between gap-3`}>
                            <div className="flex gap-3 items-start">
                              {add.photoUrl && (
                                <img
                                  src={add.photoUrl}
                                  alt={add.name}
                                  className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-200"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-bold text-gray-900">{add.name}</h3>
                                <p className="text-xs font-bold text-gray-700 mt-0.5 tabular-nums">
                                  {formatPackagePrice(add.price, add.currency)}
                                </p>
                                {add.description && (
                                  <p className="text-xs text-gray-600 mt-1">{add.description}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-300/60">
                              <button
                                type="button"
                                onClick={() => openEditAdd(add)}
                                className={`${NEU_BTN} text-xs px-3 py-1.5`}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget({ type: 'add', id: add.id, name: add.name })}
                                aria-label={`Eliminar ${add.name}`}
                                className={`${NEU_BTN} !p-2 text-rose-600`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* MI CUENTA */}
                {section === 'account' && (
                  <div className={`${NEU_CARD} p-6 sm:p-8 space-y-6`}>
                    <div>
                      <h1
                        className="text-2xl font-bold text-gray-900"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        Seguridad de mi cuenta
                      </h1>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Usuario: <strong>{provider.accountUsername || session?.username}</strong>
                      </p>
                    </div>

                    <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                      <div>
                        <label htmlFor="acc-curr" className={NEU_LABEL}>
                          Contraseña actual
                        </label>
                        <input
                          id="acc-curr"
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className={NEU_INPUT}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="acc-new" className={NEU_LABEL}>
                          Nueva contraseña
                        </label>
                        <input
                          id="acc-new"
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Mínimo 8 caracteres, letras y números"
                          className={NEU_INPUT}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="acc-conf" className={NEU_LABEL}>
                          Confirmar nueva contraseña
                        </label>
                        <input
                          id="acc-conf"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className={NEU_INPUT}
                          required
                        />
                      </div>
                      <button type="submit" disabled={changingPass} className={NEU_BTN_PRIMARY}>
                        {changingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                        <span>Actualizar contraseña</span>
                      </button>
                    </form>
                  </div>
                )}

                {/* INVITA A OTROS PROVEEDORES */}
                {section === 'invite' && (
                  <div className={`${NEU_CARD} p-6 sm:p-8 space-y-5`}>
                    <div>
                      <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                        INVITA A OTROS PROVEEDORES
                      </p>
                      <h1
                        className="text-2xl font-bold text-gray-900 mt-0.5"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        Comparte tu invitación de ingreso
                      </h1>
                      <p className="text-xs text-gray-600 mt-1">
                        Cada enlace de invitación admite un máximo de 3 registros en el directorio.
                      </p>
                    </div>

                    {!shareInfo ? (
                      <div className={`${NEU_INSET} p-6 text-sm text-gray-600`}>
                        Tu perfil fue registrado directamente por el administrador, por lo que no tienes un enlace de invitación asignado.
                      </div>
                    ) : shareInfo.remainingUses > 0 && shareInfo.status === 'active' ? (
                      <div className={`${NEU_INSET} p-5 space-y-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-gray-700">
                            Código: {shareInfo.code}
                          </span>
                          <span className="text-xs font-bold text-emerald-700 tabular-nums">
                            {shareInfo.remainingUses} de {shareInfo.maxUses} cupos disponibles
                          </span>
                        </div>
                        <div className="bg-[#EBEBEB] rounded-xl p-3 text-xs font-mono text-gray-800 break-all shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff]">
                          {inviteUrl}
                        </div>
                        <div className="flex justify-end">
                          <CopyButton text={inviteUrl} label="Copiar enlace de invitación" />
                        </div>
                      </div>
                    ) : (
                      <div className={`${NEU_INSET} p-6 text-sm text-gray-600`}>
                        El enlace de invitación <strong>{shareInfo.code}</strong> ya agotó sus {shareInfo.maxUses} registros disponibles ({shareInfo.usedCount}/{shareInfo.maxUses}).
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Confirmar eliminación"
        message={`¿Seguro que deseas eliminar "${deleteTarget?.name || ''}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        danger
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
