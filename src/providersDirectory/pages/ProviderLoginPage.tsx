import React, { useState } from 'react';
import { Briefcase, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import {
  NEU_BTN_PRIMARY,
  NEU_CANVAS,
  NEU_CARD,
  NEU_INPUT,
  NEU_INSET,
  NEU_LABEL,
} from '../components/NeumorphicUI';

export function ProviderLoginPage({ navigate }: { navigate: (path: string) => void }) {
  const { loginProvider } = useDirectoryAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim() || !password) {
      setError('Ingresa tu usuario o correo electrónico y tu contraseña.');
      return;
    }
    setSubmitting(true);
    try {
      await loginProvider({ identifier: identifier.trim(), password });
      navigate('/proveedor/panel');
    } catch (err: any) {
      setError(err?.message || 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`${NEU_CANVAS} min-h-screen flex flex-col justify-center items-center px-4 py-12`}>
      <div className={`${NEU_CARD} w-full max-w-md p-7 sm:p-9`}>
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] flex items-center justify-center mb-4">
            <Briefcase className="w-6 h-6 text-gray-800" />
          </div>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.22em]">
            CASANOVIA | Portal de Proveedores
          </p>
          <h1
            className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Iniciar sesión
          </h1>
          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
            Accede a tu perfil comercial, cobertura geográfica, paquetes y servicios adicionales.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="prov-ident" className={NEU_LABEL}>
              Usuario o correo electrónico
            </label>
            <input
              id="prov-ident"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="tu.usuario o correo@empresa.com"
              className={NEU_INPUT}
              required
            />
          </div>

          <div>
            <label htmlFor="prov-pass" className={NEU_LABEL}>
              Contraseña
            </label>
            <div className="relative">
              <input
                id="prov-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`${NEU_INPUT} !pr-11`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-3 text-gray-500 hover:text-gray-900 cursor-pointer"
                aria-label="Mostrar u ocultar contraseña"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className={`${NEU_INSET} p-3 text-xs font-semibold text-rose-600`}>
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className={`${NEU_BTN_PRIMARY} w-full py-3 mt-2`}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>Entrar a mi panel</span>
          </button>
        </form>

        <div className={`${NEU_INSET} p-4 mt-6 text-xs text-gray-600 leading-relaxed space-y-2`}>
          <p>
            El registro de nuevos proveedores se realiza únicamente mediante un enlace de invitación emitido por CASANOVIA o compartido por otro proveedor con cupos disponibles.
          </p>
          <button
            type="button"
            onClick={() => navigate('/proveedores')}
            className="text-gray-900 font-bold underline cursor-pointer"
          >
            Explorar directorio público de proveedores →
          </button>
        </div>
      </div>
    </div>
  );
}
