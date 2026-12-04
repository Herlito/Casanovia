import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { DirectoryAuthProvider, useDirectoryAuth } from './context/DirectoryAuthContext';
import { PanelPage } from './pages/PanelPage';
import { PublicDirectoryPage } from './pages/PublicDirectoryPage';
import { ProviderInviteRegisterModal } from './components/ProviderInviteRegisterModal';
import { ED_CANVAS, ED_CARD } from './components/DirectoryEditorialUI';

function getInviteTokenFromSearch(search: string): string {
  const params = new URLSearchParams(search);
  return (
    params.get('token') ||
    params.get('invite') ||
    params.get('invitacion') ||
    params.get('inv') ||
    ''
  ).trim();
}

function DirectoryRouter() {
  const { loading } = useDirectoryAuth();
  const [locationState, setLocationState] = useState(() => {
    const { pathname, search } = window.location;
    if (pathname.startsWith('/directorio-proveedores')) {
      const target = `/panel${search}`;
      window.history.replaceState({}, '', target);
      return { pathname: '/panel', search };
    }
    return { pathname, search };
  });
  const [panelRefreshTrigger, setPanelRefreshTrigger] = useState(0);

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
  const inviteToken = getInviteTokenFromSearch(search);
  const isInviteRoute =
    Boolean(inviteToken) ||
    pathname.startsWith('/proveedor/registro') ||
    pathname.startsWith('/panel/registro');

  const closeInviteModal = useCallback(() => {
    if (pathname.startsWith('/proveedores')) {
      navigate('/proveedores');
    } else {
      navigate('/panel');
    }
  }, [navigate, pathname]);

  const completeInviteModal = useCallback(() => {
    setPanelRefreshTrigger((prev) => prev + 1);
    navigate('/panel');
  }, [navigate]);

  // 0. Acceso libre al Directorio Público de Proveedores (/proveedores)
  if (pathname === '/proveedores' || pathname.startsWith('/proveedores/')) {
    return (
      <>
        <PublicDirectoryPage navigate={navigate} />
        {isInviteRoute && (
          <ProviderInviteRegisterModal
            token={inviteToken}
            onClose={closeInviteModal}
            onCompleted={completeInviteModal}
            navigate={navigate}
          />
        )}
      </>
    );
  }

  if (loading && !isInviteRoute) {
    return (
      <div className={`${ED_CANVAS} min-h-screen flex items-center justify-center p-4`}>
        <div className={`${ED_CARD} p-8 text-center space-y-3`}>
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#9E6C65]" />
          <p className="text-xs font-semibold text-[#6E5E5B] uppercase tracking-[0.18em]">
            CASANOVIA · Panel de Proveedores
          </p>
        </div>
      </div>
    );
  }

  // 1. Módulo /panel (incluye login independiente, previsualización de ficha + edición, y modal directo de invitación)
  return (
    <>
      <PanelPage navigate={navigate} refreshTrigger={panelRefreshTrigger} />
      {isInviteRoute && (
        <ProviderInviteRegisterModal
          token={inviteToken}
          onClose={closeInviteModal}
          onCompleted={completeInviteModal}
          navigate={navigate}
        />
      )}
    </>
  );
}

export default function ProvidersDirectoryApp() {
  return (
    <DirectoryAuthProvider>
      <DirectoryRouter />
    </DirectoryAuthProvider>
  );
}
