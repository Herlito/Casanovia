import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Globe,
  Loader2,
  MapPin,
  Package,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import { formatPackagePrice } from './NeumorphicUI';
import {
  ED_BTN,
  ED_BTN_ICON,
  ED_BTN_PRIMARY,
  ED_CARD,
  ED_CARD_SM,
  ED_INPUT,
  ED_INSET,
  ED_LABEL,
  EditorialConfirmModal,
  EditorialImageUploadField,
  SocialNetworkIcon,
} from './DirectoryEditorialUI';
import type {
  DirectoryCategory,
  DirectoryCity,
  ProviderAdditional,
  ProviderPackage,
  ProviderProfile,
  ProviderSocialLink,
} from '../types';

type EditorTab = 'profile' | 'location' | 'socials' | 'packages' | 'additionals';

const SOCIAL_NETWORK_OPTIONS = [
  'Instagram',
  'Facebook',
  'TikTok',
  'YouTube',
  'Pinterest',
  'WhatsApp',
  'LinkedIn',
  'X (Twitter)',
  'Sitio Web',
  'Otra',
];

const CURRENCY_OPTIONS = ['PEN', 'USD', 'EUR', 'MXN', 'COP', 'CLP'];

export function ProviderFichaEditorModal({
  open,
  provider,
  categories,
  cities,
  onClose,
  onProviderUpdated,
}: {
  open: boolean;
  provider: ProviderProfile;
  categories: DirectoryCategory[];
  cities: DirectoryCity[];
  onClose: () => void;
  onProviderUpdated: (updated: ProviderProfile) => void;
}) {
  const [tab, setTab] = useState<EditorTab>('profile');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Profile / Location / Socials state
  const [businessName, setBusinessName] = useState(provider.businessName || '');
  const [categoryId, setCategoryId] = useState(provider.categoryId || '');
  const [contactPerson, setContactPerson] = useState(provider.contactPerson || '');
  const [phone, setPhone] = useState(provider.phone || '');
  const [email, setEmail] = useState(provider.email || '');
  const [logoUrl, setLogoUrl] = useState(provider.logoUrl || '');
  const [description, setDescription] = useState(provider.description || '');
  const [originCityId, setOriginCityId] = useState(provider.originCityId || '');
  const [coverageCityIds, setCoverageCityIds] = useState<string[]>(
    provider.coverageCities.map((c) => c.id),
  );
  const [socialLinks, setSocialLinks] = useState<ProviderSocialLink[]>(
    provider.socialLinks.map((s) => ({ networkName: s.networkName, url: s.url })),
  );
  const [isPublished, setIsPublished] = useState(provider.isPublished);
  const [savingProfile, setSavingProfile] = useState(false);

  // Package subform state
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

  // Additional subform state
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [editingAddId, setEditingAddId] = useState<string | null>(null);
  const [addName, setAddName] = useState('');
  const [addDesc, setAddDesc] = useState('');
  const [addPhoto, setAddPhoto] = useState('');
  const [addPrice, setAddPrice] = useState('');
  const [addCurrency, setAddCurrency] = useState('PEN');
  const [addPublished, setAddPublished] = useState(true);
  const [savingAdd, setSavingAdd] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'pkg' | 'add';
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setBusinessName(provider.businessName || '');
    setCategoryId(provider.categoryId || '');
    setContactPerson(provider.contactPerson || '');
    setPhone(provider.phone || '');
    setEmail(provider.email || '');
    setLogoUrl(provider.logoUrl || '');
    setDescription(provider.description || '');
    setOriginCityId(provider.originCityId || '');
    setCoverageCityIds(provider.coverageCities.map((c) => c.id));
    setSocialLinks(provider.socialLinks.map((s) => ({ networkName: s.networkName, url: s.url })));
    setIsPublished(provider.isPublished);
    setNotice(null);
  }, [open, provider]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !pkgFormOpen && !addFormOpen && !deleteTarget) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, pkgFormOpen, addFormOpen, deleteTarget, onClose]);

  if (!open) return null;

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 3600);
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!businessName.trim()) {
      showNotice('err', 'El nombre comercial es obligatorio.');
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
      onProviderUpdated(res.provider);
      showNotice('ok', 'Ficha actualizada correctamente.');
    } catch (err: any) {
      showNotice('err', err?.message || 'No se pudieron guardar los cambios.');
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
      showNotice('err', 'Ingresa el nombre del paquete.');
      return;
    }
    const parsedPrice = pkgPrice.trim() === '' ? null : Number(pkgPrice);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      showNotice('err', 'Ingresa un precio válido o déjalo vacío.');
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
      onProviderUpdated({ ...provider, packages: res.packages });
      setPkgFormOpen(false);
      showNotice('ok', editingPkgId ? 'Paquete actualizado.' : 'Paquete agregado.');
    } catch (err: any) {
      showNotice('err', err?.message || 'Error al guardar el paquete.');
    } finally {
      setSavingPkg(false);
    }
  };

  const movePkg = async (idx: number, dir: -1 | 1) => {
    const list = [...provider.packages];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(target, 0, moved);
    onProviderUpdated({ ...provider, packages: list });
    try {
      const res = await directoryApi.reorderProviderPackages(list.map((p) => p.id));
      onProviderUpdated({ ...provider, packages: res.packages });
    } catch {
      // Silencioso
    }
  };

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
      showNotice('err', 'Ingresa el nombre del servicio adicional.');
      return;
    }
    const parsedPrice = addPrice.trim() === '' ? null : Number(addPrice);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      showNotice('err', 'Ingresa un precio válido o déjalo vacío.');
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
      onProviderUpdated({ ...provider, additionals: res.additionals });
      setAddFormOpen(false);
      showNotice('ok', editingAddId ? 'Servicio adicional actualizado.' : 'Servicio adicional agregado.');
    } catch (err: any) {
      showNotice('err', err?.message || 'Error al guardar el servicio adicional.');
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
        onProviderUpdated({ ...provider, packages: res.packages });
        showNotice('ok', 'Paquete eliminado.');
      } else {
        const res = await directoryApi.deleteProviderAdditional(deleteTarget.id);
        onProviderUpdated({ ...provider, additionals: res.additionals });
        showNotice('ok', 'Servicio adicional eliminado.');
      }
      setDeleteTarget(null);
    } catch (err: any) {
      showNotice('err', err?.message || 'No se pudo eliminar.');
    } finally {
      setDeleting(false);
    }
  };

  const tabs: Array<{ id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'location', label: 'Cobertura', icon: MapPin },
    { id: 'socials', label: 'Redes', icon: Globe },
    { id: 'packages', label: `Paquetes (${provider.packages.length})`, icon: Package },
    { id: 'additionals', label: `Adicionales (${provider.additionals.length})`, icon: Sparkles },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3B302F]/55 backdrop-blur-xs overflow-y-auto p-2.5 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget && !pkgFormOpen && !addFormOpen && !deleteTarget) {
          onClose();
        }
      }}
    >
      <div className={`${ED_CARD} max-w-4xl mx-auto my-2 sm:my-6 overflow-hidden`}>
        {/* Cabecera */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-3.5 sm:py-4 border-b border-[#EBDCD6] bg-[#FAF2EE]/80">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6E5E5B]">
              Editar ficha del proveedor
            </p>
            <h2
              className="text-xl sm:text-2xl font-semibold text-[#3A2E2C] leading-tight"
              style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
            >
              {provider.businessName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar editor"
            className={ED_BTN_ICON}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-navegación de secciones */}
        <div className="px-4 sm:px-7 py-3 border-b border-[#EBDCD6] bg-[#FDF8F5] flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#9E6C65] text-white border-[#9E6C65]'
                    : 'bg-[#FFFDFB] text-[#443836] border-[#E5D5CE] hover:bg-[#F5EAE6]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-7 space-y-5">
          {notice && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center justify-between ${
                notice.type === 'ok'
                  ? 'border border-emerald-200 bg-emerald-50 text-[#4F6349]'
                  : 'border border-rose-200 bg-rose-50 text-[#A1454A]'
              }`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Cerrar aviso"
                className="text-current cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* PERFIL GENERAL */}
          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFE2DC]">
                <span className="text-xs font-semibold text-[#6E5E5B]">
                  Datos generales y contacto directo
                </span>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#443836] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="w-4 h-4 accent-[#9E6C65]"
                  />
                  <span>Visible en /proveedores</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="ed-name" className={ED_LABEL}>
                    Nombre comercial *
                  </label>
                  <input
                    id="ed-name"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className={ED_INPUT}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="ed-cat" className={ED_LABEL}>
                    Rubro / Categoría
                  </label>
                  <select
                    id="ed-cat"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className={ED_INPUT}
                  >
                    <option value="">Selecciona un rubro</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="ed-contact" className={ED_LABEL}>
                    Persona de contacto
                  </label>
                  <input
                    id="ed-contact"
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className={ED_INPUT}
                  />
                </div>
                <div>
                  <label htmlFor="ed-phone" className={ED_LABEL}>
                    Teléfono / WhatsApp
                  </label>
                  <input
                    id="ed-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={ED_INPUT}
                  />
                </div>
                <div>
                  <label htmlFor="ed-email" className={ED_LABEL}>
                    Correo comercial
                  </label>
                  <input
                    id="ed-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={ED_INPUT}
                  />
                </div>
              </div>

              <EditorialImageUploadField
                label="Fotografía principal o logotipo"
                value={logoUrl}
                onChange={setLogoUrl}
                square
              />

              <div>
                <label htmlFor="ed-desc" className={ED_LABEL}>
                  Descripción comercial
                </label>
                <textarea
                  id="ed-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={ED_INPUT}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button type="button" onClick={onClose} className={ED_BTN}>
                  Cerrar
                </button>
                <button type="submit" disabled={savingProfile} className={ED_BTN_PRIMARY}>
                  {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Guardar cambios</span>
                </button>
              </div>
            </form>
          )}

          {/* UBICACIÓN Y COBERTURA */}
          {tab === 'location' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label htmlFor="ed-origin" className={ED_LABEL}>
                  Ciudad de origen
                </label>
                <select
                  id="ed-origin"
                  value={originCityId}
                  onChange={(e) => setOriginCityId(e.target.value)}
                  className={ED_INPUT}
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
                <label className={ED_LABEL}>
                  Ciudades de cobertura ({coverageCityIds.length} seleccionadas)
                </label>
                <div className={`${ED_INSET} p-3.5 flex flex-wrap gap-1.5`}>
                  {cities.map((c) => {
                    const active = coverageCityIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCoverageCity(c.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#9E6C65] text-white border-[#9E6C65]'
                            : 'bg-[#FFFDFB] text-[#443836] border-[#E5D5CE] hover:bg-[#F5EAE6]'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button type="button" onClick={onClose} className={ED_BTN}>
                  Cerrar
                </button>
                <button type="submit" disabled={savingProfile} className={ED_BTN_PRIMARY}>
                  {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Guardar cobertura</span>
                </button>
              </div>
            </form>
          )}

          {/* REDES SOCIALES */}
          {tab === 'socials' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#6E5E5B]">
                  Hasta 3 enlaces de redes sociales o portafolio
                </span>
                {socialLinks.length < 3 && (
                  <button type="button" onClick={addSocialRow} className={ED_BTN}>
                    <Plus className="w-3.5 h-3.5 text-[#9E6C65]" />
                    <span>Agregar red</span>
                  </button>
                )}
              </div>

              {socialLinks.length === 0 ? (
                <div className={`${ED_INSET} p-6 text-center text-xs text-[#6E5E5B]`}>
                  Aún no agregas redes sociales.
                </div>
              ) : (
                <div className="space-y-3">
                  {socialLinks.map((sl, idx) => (
                    <div
                      key={idx}
                      className={`${ED_INSET} p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end`}
                    >
                      <div className="sm:col-span-4">
                        <label className={ED_LABEL}>Red social</label>
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 rounded-xl bg-white border border-[#E5D5CE] flex items-center justify-center shrink-0">
                            <SocialNetworkIcon name={sl.networkName} url={sl.url} className="w-4 h-4" />
                          </div>
                          <select
                            value={sl.networkName}
                            onChange={(e) => updateSocialRow(idx, 'networkName', e.target.value)}
                            className={ED_INPUT}
                          >
                            {SOCIAL_NETWORK_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="sm:col-span-7">
                        <label className={ED_LABEL}>Enlace (URL)</label>
                        <input
                          type="url"
                          value={sl.url}
                          onChange={(e) => updateSocialRow(idx, 'url', e.target.value)}
                          placeholder="https://instagram.com/tu_marca"
                          className={ED_INPUT}
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeSocialRow(idx)}
                          aria-label="Eliminar red social"
                          className={`${ED_BTN_ICON} text-[#A1454A] hover:bg-rose-50`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button type="button" onClick={onClose} className={ED_BTN}>
                  Cerrar
                </button>
                <button type="submit" disabled={savingProfile} className={ED_BTN_PRIMARY}>
                  {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Guardar redes</span>
                </button>
              </div>
            </form>
          )}

          {/* PAQUETES */}
          {tab === 'packages' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#6E5E5B]">
                  Propuestas y paquetes referenciales
                </span>
                <button type="button" onClick={openNewPkg} className={ED_BTN_PRIMARY}>
                  <Plus className="w-4 h-4" />
                  <span>Nuevo paquete</span>
                </button>
              </div>

              {provider.packages.length === 0 ? (
                <div className={`${ED_INSET} p-6 text-center text-xs text-[#6E5E5B]`}>
                  No hay paquetes registrados todavía.
                </div>
              ) : (
                <div className="space-y-3">
                  {provider.packages.map((pkg, idx) => (
                    <div key={pkg.id} className={`${ED_CARD_SM} p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-[#3A2E2C]">{pkg.name}</h4>
                          <span className="text-xs font-bold text-[#8A5A53] tabular-nums">
                            {formatPackagePrice(pkg.price, pkg.currency)}
                          </span>
                          {!pkg.isPublished && (
                            <span className="text-[11px] font-semibold text-[#9A6838]">(Oculto)</span>
                          )}
                        </div>
                        {pkg.description && (
                          <p className="text-xs text-[#524441] mt-1 line-clamp-2">{pkg.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => movePkg(idx, -1)}
                          aria-label="Subir paquete"
                          className={ED_BTN_ICON}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === provider.packages.length - 1}
                          onClick={() => movePkg(idx, 1)}
                          aria-label="Bajar paquete"
                          className={ED_BTN_ICON}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditPkg(pkg)}
                          aria-label="Editar paquete"
                          className={ED_BTN_ICON}
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#9E6C65]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: 'pkg', id: pkg.id, name: pkg.name })}
                          aria-label="Eliminar paquete"
                          className={`${ED_BTN_ICON} text-[#A1454A] hover:bg-rose-50`}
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

          {/* ADICIONALES */}
          {tab === 'additionals' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#6E5E5B]">
                  Servicios complementarios o adicionales
                </span>
                <button type="button" onClick={openNewAdd} className={ED_BTN_PRIMARY}>
                  <Plus className="w-4 h-4" />
                  <span>Nuevo adicional</span>
                </button>
              </div>

              {provider.additionals.length === 0 ? (
                <div className={`${ED_INSET} p-6 text-center text-xs text-[#6E5E5B]`}>
                  No hay servicios adicionales registrados todavía.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {provider.additionals.map((add) => (
                    <div key={add.id} className={`${ED_CARD_SM} p-3.5 flex items-start justify-between gap-3`}>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[#3A2E2C]">
                          {add.name}
                          {!add.isPublished && (
                            <span className="ml-1.5 text-[11px] font-semibold text-[#9A6838]">(Oculto)</span>
                          )}
                        </h4>
                        <div className="text-xs font-bold text-[#8A5A53] tabular-nums mt-0.5">
                          {formatPackagePrice(add.price, add.currency)}
                        </div>
                        {add.description && (
                          <p className="text-xs text-[#524441] mt-1 line-clamp-2">{add.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditAdd(add)}
                          aria-label="Editar adicional"
                          className={ED_BTN_ICON}
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#9E6C65]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: 'add', id: add.id, name: add.name })}
                          aria-label="Eliminar adicional"
                          className={`${ED_BTN_ICON} text-[#A1454A] hover:bg-rose-50`}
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
        </div>
      </div>

      {/* Sub-modal Paquete */}
      {pkgFormOpen && (
        <div className="fixed inset-0 z-[60] bg-[#3B302F]/55 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 flex items-start justify-center">
          <div className={`${ED_CARD} max-w-lg w-full my-6 p-5 sm:p-7 space-y-4`}>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE2DC]">
              <h3
                className="text-xl font-semibold text-[#3A2E2C]"
                style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
              >
                {editingPkgId ? 'Editar paquete' : 'Nuevo paquete'}
              </h3>
              <button
                type="button"
                onClick={() => setPkgFormOpen(false)}
                aria-label="Cerrar"
                className={ED_BTN_ICON}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePkg} className="space-y-3.5">
              <div>
                <label htmlFor="pkg-name" className={ED_LABEL}>
                  Nombre del paquete *
                </label>
                <input
                  id="pkg-name"
                  type="text"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  className={ED_INPUT}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pkg-price" className={ED_LABEL}>
                    Precio (opcional)
                  </label>
                  <input
                    id="pkg-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={pkgPrice}
                    onChange={(e) => setPkgPrice(e.target.value)}
                    placeholder="Consultar"
                    className={ED_INPUT}
                  />
                </div>
                <div>
                  <label htmlFor="pkg-cur" className={ED_LABEL}>
                    Moneda
                  </label>
                  <select
                    id="pkg-cur"
                    value={pkgCurrency}
                    onChange={(e) => setPkgCurrency(e.target.value)}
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

              <EditorialImageUploadField
                label="Imagen del paquete (opcional)"
                value={pkgPhoto}
                onChange={setPkgPhoto}
              />

              <div>
                <label htmlFor="pkg-desc" className={ED_LABEL}>
                  Descripción
                </label>
                <textarea
                  id="pkg-desc"
                  rows={2}
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  className={ED_INPUT}
                />
              </div>

              <div>
                <label htmlFor="pkg-inc" className={ED_LABEL}>
                  Servicios incluidos (uno por línea)
                </label>
                <textarea
                  id="pkg-inc"
                  rows={3}
                  value={pkgIncludedText}
                  onChange={(e) => setPkgIncludedText(e.target.value)}
                  className={ED_INPUT}
                />
              </div>

              <div>
                <label htmlFor="pkg-cond" className={ED_LABEL}>
                  Condiciones
                </label>
                <input
                  id="pkg-cond"
                  type="text"
                  value={pkgConditions}
                  onChange={(e) => setPkgConditions(e.target.value)}
                  className={ED_INPUT}
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#443836] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pkgPublished}
                  onChange={(e) => setPkgPublished(e.target.checked)}
                  className="w-4 h-4 accent-[#9E6C65]"
                />
                <span>Publicado en la ficha</span>
              </label>

              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setPkgFormOpen(false)} className={ED_BTN}>
                  Cancelar
                </button>
                <button type="submit" disabled={savingPkg} className={ED_BTN_PRIMARY}>
                  {savingPkg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Guardar paquete</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sub-modal Adicional */}
      {addFormOpen && (
        <div className="fixed inset-0 z-[60] bg-[#3B302F]/55 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 flex items-start justify-center">
          <div className={`${ED_CARD} max-w-md w-full my-6 p-5 sm:p-7 space-y-4`}>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE2DC]">
              <h3
                className="text-xl font-semibold text-[#3A2E2C]"
                style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
              >
                {editingAddId ? 'Editar adicional' : 'Nuevo adicional'}
              </h3>
              <button
                type="button"
                onClick={() => setAddFormOpen(false)}
                aria-label="Cerrar"
                className={ED_BTN_ICON}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-3.5">
              <div>
                <label htmlFor="add-name" className={ED_LABEL}>
                  Nombre *
                </label>
                <input
                  id="add-name"
                  type="text"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  className={ED_INPUT}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="add-price" className={ED_LABEL}>
                    Precio (opcional)
                  </label>
                  <input
                    id="add-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={addPrice}
                    onChange={(e) => setAddPrice(e.target.value)}
                    placeholder="Consultar"
                    className={ED_INPUT}
                  />
                </div>
                <div>
                  <label htmlFor="add-cur" className={ED_LABEL}>
                    Moneda
                  </label>
                  <select
                    id="add-cur"
                    value={addCurrency}
                    onChange={(e) => setAddCurrency(e.target.value)}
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

              <div>
                <label htmlFor="add-desc" className={ED_LABEL}>
                  Descripción
                </label>
                <textarea
                  id="add-desc"
                  rows={2}
                  value={addDesc}
                  onChange={(e) => setAddDesc(e.target.value)}
                  className={ED_INPUT}
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#443836] cursor-pointer">
                <input
                  type="checkbox"
                  checked={addPublished}
                  onChange={(e) => setAddPublished(e.target.checked)}
                  className="w-4 h-4 accent-[#9E6C65]"
                />
                <span>Publicado en la ficha</span>
              </label>

              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setAddFormOpen(false)} className={ED_BTN}>
                  Cancelar
                </button>
                <button type="submit" disabled={savingAdd} className={ED_BTN_PRIMARY}>
                  {savingAdd ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Guardar adicional</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <EditorialConfirmModal
        open={Boolean(deleteTarget)}
        title="Confirmar eliminación"
        message={`¿Deseas eliminar "${deleteTarget?.name || ''}" de tu ficha?`}
        confirmLabel="Eliminar"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
