import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { DirectoryAuthProvider, useDirectoryAuth } from './context/DirectoryAuthContext';
import { AdminLoginOrClaimPage } from './pages/AdminLoginOrClaimPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ProviderLoginPage } from './pages/ProviderLoginPage';
import { ProviderRegisterPage } from './pages/ProviderRegisterPage';
import { ProviderPortalPage } from './pages/ProviderPortalPage';
import { PublicDirectoryPage } from './pages/PublicDirectoryPage';
import { NEU_BTN_PRIMARY, NEU_CANVAS, NEU_CARD } from './components/NeumorphicUI';

function DirectoryRouter() {
  const { session, loading } = useDirectoryAuth();
  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));

  const navigate = useCallback((to: string) => {
    window.history.pushState({}, '', to);
    setLocationState({
      pathname: window.location.pathname,
      search: window.location.search,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const { pathname, search } = locationState;

  // 0. Acceso libre al Directorio de Proveedores (/proveedores) sin requerir login
  if (pathname === '/proveedores' || pathname.startsWith('/proveedores/')) {
    return <PublicDirectoryPage navigate={navigate} />;
  }

  if (loading) {
    return (
      <div className={`${NEU_CANVAS} min-h-screen flex items-center justify-center p-4`}>
        <div className={`${NEU_CARD} p-8 text-center`}>
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-700" />
          <p className="text-xs font-semibold text-gray-600 mt-3 uppercase tracking-wider">
            CASANOVIA · Directorio de Proveedores
          </p>
        </div>
      </div>
    );
  }

  // 1. Rutas del Portal del Proveedor (/proveedor/*)
  if (pathname.startsWith('/proveedor/registro')) {
    const token = new URLSearchParams(search).get('token') || '';
    return <ProviderRegisterPage token={token} navigate={navigate} />;
  }

  if (pathname.startsWith('/proveedor/login')) {
    if (session?.role === 'provider') {
      return <ProviderPortalPage pathname="/proveedor/panel" navigate={navigate} />;
    }
    return <ProviderLoginPage navigate={navigate} />;
  }

  if (pathname.startsWith('/proveedor')) {
    if (!session || session.role !== 'provider') {
      return <ProviderLoginPage navigate={navigate} />;
    }
    return <ProviderPortalPage pathname={pathname} navigate={navigate} />;
  }

  // 2. Rutas del Administrador (/directorio-proveedores*)
  if (session?.role === 'provider') {
    // Bloquear acceso de proveedores a rutas administrativas
    return (
      <div className={`${NEU_CANVAS} min-h-screen flex items-center justify-center p-4`}>
        <div className={`${NEU_CARD} p-8 max-w-md w-full text-center space-y-4`}>
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-rose-600" />
          </div>
          <h1
            className="text-2xl font-bold text-gray-900"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Acceso restringido
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed">
            Tu sesión de proveedor es exclusiva para tu panel profesional. Esta sección corresponde al administrador de CASANOVIA.
          </p>
          <button
            type="button"
            onClick={() => navigate('/proveedor/panel')}
            className={NEU_BTN_PRIMARY}
          >
            Ir a mi panel de proveedor
          </button>
        </div>
      </div>
    );
  }

  if (!session || session.role !== 'admin') {
    return <AdminLoginOrClaimPage navigate={navigate} />;
  }

  return <AdminDashboardPage pathname={pathname} navigate={navigate} />;
}

export default function ProvidersDirectoryApp() {
  return (
    <DirectoryAuthProvider>
      <DirectoryRouter />
    </DirectoryAuthProvider>
  );
}
