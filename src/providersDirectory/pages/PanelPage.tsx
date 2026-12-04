import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Pencil,
} from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import {
  ED_BTN,
  ED_BTN_PRIMARY,
  ED_CANVAS,
  ED_CARD,
  ED_INPUT,
  ED_INSET,
  ED_LABEL,
  EditorialProviderStatus,
  RomanticDivider,
  getCategoryVisual,
} from '../components/DirectoryEditorialUI';
import { ProviderFichaBody } from '../components/PublicProviderDetailModal';
import { ProviderFichaEditorModal } from '../components/ProviderFichaEditorModal';
import type { DirectoryCategory, DirectoryCity, ProviderProfile } from '../types';

const LAST_PROVIDER_STORAGE_KEY = 'casanovia_panel_last_provider_id';

export function PanelPage({
  navigate,
  refreshTrigger = 0,
}: {
  navigate: (path: string) => void;
  refreshTrigger?: number;
}) {
  const { session, loginPanel, logout } = useDirectoryAuth();

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Provider preview & edit state
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [provider, setProvider] = useState<ProviderProfile | null>(null);
  const [categories, setCategories] = useState<DirectoryCategory[]>([]);
  const [cities, setCities] = useState<DirectoryCity[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);

  const isProviderLoggedIn = session?.role === 'provider';
  const activeProviderId = session?.role === 'provider' ? session.providerId : '';

  const loadProviderAndCatalogs = useCallback(async () => {
    if (!isProviderLoggedIn) return;
    setLoadingProfile(true);
    setProfileError(null);
    try {
      const [profRes, catRes] = await Promise.all([
        directoryApi.getProviderProfile(),
        directoryApi.getPublicCatalogs(),
      ]);
      setProvider(profRes.provider);
      setCategories(catRes.categories);
      setCities(catRes.cities);
      try {
        window.sessionStorage.setItem(LAST_PROVIDER_STORAGE_KEY, profRes.provider.id);
      } catch {}
    } catch (err: any) {
      setProfileError(err?.message || 'No se pudo cargar la ficha del proveedor.');
    } finally {
      setLoadingProfile(false);
    }
  }, [isProviderLoggedIn, activeProviderId, refreshTrigger]);

  useEffect(() => {
    if (isProviderLoggedIn) {
      void loadProviderAndCatalogs();
    } else {
      setProvider(null);
      setEditorOpen(false);
    }
  }, [isProviderLoggedIn, loadProviderAndCatalogs]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!password) {
      setLoginError('Ingresa la contraseña de acceso.');
      return;
    }

    let excludeProviderId = '';
    try {
      excludeProviderId = window.sessionStorage.getItem(LAST_PROVIDER_STORAGE_KEY) || '';
    } catch {}

    setSubmitting(true);
    try {
      const newSess = await loginPanel({
        identifier: identifier.trim(),
        password,
        excludeProviderId,
      });
      if (newSess.role === 'provider') {
        try {
          window.sessionStorage.setItem(LAST_PROVIDER_STORAGE_KEY, newSess.providerId);
        } catch {}
      }
      setPassword('');
    } catch (err: any) {
      setLoginError(err?.message || 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setEditorOpen(false);
    await logout();
  };

  // Vista A: Login independiente de /panel
  if (!isProviderLoggedIn) {
    return (
      <div
        className={`${ED_CANVAS} min-h-screen flex flex-col justify-between`}
        style={{
          fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
          backgroundImage:
            'radial-gradient(circle at 15% 20%, rgba(220, 206, 232, 0.5), transparent 45%), radial-gradient(circle at 85% 80%, rgba(240, 214, 208, 0.55), transparent 48%)',
        }}
      >
        <header className="bg-[#FFFDFB]/95 backdrop-blur-sm border-b border-[#EADBD5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              className="flex items-center shrink-0 cursor-pointer py-1"
              aria-label="CASANOVIA Directorio"
            >
              <img src="/casanovia.svg" alt="Casanovia" className="h-5 sm:h-6 w-auto object-contain" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              className={ED_BTN}
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#9E6C65]" />
              <span>Directorio público</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className={`${ED_CARD} w-full max-w-md p-6 sm:p-9`}>
            <div className="text-center mb-6">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F6E9E5] border border-[#E6CFC8] flex items-center justify-center mb-3.5">
                <Briefcase className="w-5 h-5 text-[#9E6C65]" strokeWidth={1.6} />
              </div>
              <p className="text-[11px] font-semibold text-[#6E5B57] uppercase tracking-[0.22em]">
                CASANOVIA · Panel de Proveedores
              </p>
              <h1
                className="text-3xl font-semibold text-[#3A2E2C] mt-1"
                style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
              >
                Acceso al Panel
              </h1>
              <RomanticDivider className="mt-2" />
              <p className="text-xs text-[#524441] mt-3 leading-relaxed">
                Ingreso independiente para previsualizar y editar tu ficha comercial dentro del directorio.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="panel-ident" className={ED_LABEL}>
                  Usuario o correo electrónico
                </label>
                <input
                  id="panel-ident"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Opcional en pruebas o tu usuario"
                  className={ED_INPUT}
                />
              </div>

              <div>
                <label htmlFor="panel-pass" className={ED_LABEL}>
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="panel-pass"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="•••••"
                    className={`${ED_INPUT} !pr-11`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-[#7E6F6B] hover:text-[#3A2E2C] cursor-pointer"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className={`${ED_INSET} px-3.5 py-2.5 text-[11px] text-[#5C4F4C] leading-relaxed`}>
                Modo de pruebas activo: usa la clave temporal{' '}
                <strong className="text-[#3A2E2C] font-bold">00000</strong> para ingresar y editar un proveedor aleatorio en cada inicio de sesión.
              </div>

              {loginError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-[#A1454A]">
                  {loginError}
                </div>
              )}

              <button type="submit" disabled={submitting} className={`${ED_BTN_PRIMARY} w-full py-2.5 mt-1`}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                <span>Ingresar al panel</span>
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#EADBD5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E5E5B]">
              <button
                type="button"
                onClick={() => navigate('/proveedores')}
                className="text-[#5C4F4C] hover:text-[#9E6C65] underline font-semibold cursor-pointer"
              >
                Ver directorio público
              </button>
              <a href="/" className="text-[#5C4F4C] hover:text-[#9E6C65] font-medium">
                casanovia.pe
              </a>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Vista B: Previsualización exclusiva de la ficha del proveedor + botón Editar
  const fallbackCover = provider
    ? getCategoryVisual(provider.categoryId, provider.categoryName).coverImg
    : '';

  return (
    <div
      className={`${ED_CANVAS} min-h-screen flex flex-col`}
      style={{
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        backgroundImage:
          'radial-gradient(circle at 12% 18%, rgba(220, 206, 232, 0.4), transparent 45%), radial-gradient(circle at 88% 82%, rgba(240, 214, 208, 0.45), transparent 48%)',
      }}
    >
      {/* Barra superior compacta */}
      <header className="sticky top-0 z-30 bg-[#FFFDFB]/95 backdrop-blur-sm border-b border-[#EADBD5]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              className="flex items-center shrink-0 cursor-pointer py-1"
              aria-label="CASANOVIA"
            >
              <img src="/casanovia.svg" alt="Casanovia" className="h-5 sm:h-6 w-auto object-contain" />
            </button>
            <span className="text-[#D4BEB7] hidden sm:inline">·</span>
            <span className="hidden sm:inline text-xs font-semibold text-[#6E5E5B] uppercase tracking-[0.16em]">
              Panel de proveedor
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {provider && (
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className={ED_BTN_PRIMARY}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Editar ficha</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              aria-label="Ver directorio público"
              title="Ver directorio público"
              className={`${ED_BTN} !px-3`}
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#9E6C65]" />
              <span className="hidden sm:inline">Directorio</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className={`${ED_BTN} !px-3`}
            >
              <LogOut className="w-3.5 h-3.5 text-[#A1454A]" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-4">
        {loadingProfile ? (
          <div className={`${ED_CARD} py-20 text-center space-y-3`}>
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#9E6C65]" />
            <p className="text-xs font-semibold text-[#6E5E5B] uppercase tracking-[0.16em]">
              Cargando ficha del proveedor...
            </p>
          </div>
        ) : profileError ? (
          <div className={`${ED_CARD} p-6 sm:p-8 text-center space-y-4`}>
            <p className="text-sm font-semibold text-[#A1454A]">{profileError}</p>
            <div className="flex flex-wrap justify-center gap-2.5">
              <button type="button" onClick={loadProviderAndCatalogs} className={ED_BTN_PRIMARY}>
                Reintentar
              </button>
              <button type="button" onClick={handleLogout} className={ED_BTN}>
                Volver al ingreso
              </button>
            </div>
          </div>
        ) : provider ? (
          <div className={`${ED_CARD} overflow-hidden`}>
            {/* Cabecera de previsualización */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3.5 sm:py-4 border-b border-[#EBDCD6] bg-[#FAF2EE]/80">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E5E5B]">
                  Previsualización de ficha
                </span>
                <span className="text-[#D4BEB7]">·</span>
                <EditorialProviderStatus status={provider.status} />
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className={`${ED_BTN} !px-3.5 !py-1.5 text-xs`}
              >
                <Pencil className="w-3.5 h-3.5 text-[#9E6C65]" />
                <span>Editar</span>
              </button>
            </div>

            <ProviderFichaBody
              provider={provider}
              fallbackCover={fallbackCover}
              showAllUnpublished
            />
          </div>
        ) : null}
      </main>

      {provider && (
        <ProviderFichaEditorModal
          open={editorOpen}
          provider={provider}
          categories={categories}
          cities={cities}
          onClose={() => setEditorOpen(false)}
          onProviderUpdated={(updated) => setProvider(updated)}
        />
      )}
    </div>
  );
}
