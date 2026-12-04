import {StrictMode, Suspense, lazy} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

const ProvidersDirectoryApp = lazy(() => import('./providersDirectory/ProvidersDirectoryApp'));

// Guard against negative radius errors from third-party canvas libraries
if (typeof window !== 'undefined' && window.CanvasRenderingContext2D) {
  const originalArc = CanvasRenderingContext2D.prototype.arc;
  CanvasRenderingContext2D.prototype.arc = function(
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    counterclockwise?: boolean
  ) {
    const safeRadius = Math.max(0, isNaN(radius) ? 0 : radius);
    return originalArc.call(this, x, y, safeRadius, startAngle, endAngle, counterclockwise);
  };
}

const isProvidersDirectoryRoute =
  typeof window !== 'undefined' &&
  (window.location.pathname.startsWith('/panel') ||
    window.location.pathname.startsWith('/directorio-proveedores') ||
    window.location.pathname.startsWith('/proveedor'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {isProvidersDirectoryRoute ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#EBEBEB] flex items-center justify-center text-sm font-semibold text-gray-600">
              Cargando Directorio de Proveedores CASANOVIA...
            </div>
          }
        >
          <ProvidersDirectoryApp />
        </Suspense>
      ) : (
        <App />
      )}
    </ErrorBoundary>
  </StrictMode>,
);

