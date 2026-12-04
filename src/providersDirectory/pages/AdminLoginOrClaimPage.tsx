import React, { useState } from 'react';
import { Loader2, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import { NEU_BTN_PRIMARY, NEU_CANVAS, NEU_CARD, NEU_INPUT, NEU_INSET, NEU_LABEL } from '../components/NeumorphicUI';

export function AdminLoginOrClaimPage({ navigate }: { navigate: (path: string) => void }) {
  const { adminClaimRequired, claimAdmin, loginAdmin } = useDirectoryAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (adminClaimRequired) {
      if (username.trim().length < 3) {
        setError('El nombre de usuario debe tener al menos 3 caracteres.');
        return;
      }
      if (!email.includes('@')) {
        setError('Ingresa un correo electrónico válido.');
        return;
      }
      if (password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Las contraseñas no coinciden.');
        return;
      }
      setSubmitting(true);
      try {
        await claimAdmin({ username: username.trim(), email: email.trim(), password });
      } catch (err: any) {
        setError(err?.message || 'No se pudo configurar el acceso administrativo.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Ingresa tu contraseña.');
      return;
    }
    setSubmitting(true);
    try {
      await loginAdmin({ username: username.trim() || 'admin', password });
    } catch (err: any) {
      setError(err?.message || 'Credenciales incorrectas.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`${NEU_CANVAS} min-h-screen flex flex-col justify-center items-center px-4 py-12`}>
      <div className={`${NEU_CARD} w-full max-w-md p-7 sm:p-9`}>
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] flex items-center justify-center mb-4">
            {adminClaimRequired ? (
              <UserCheck className="w-6 h-6 text-gray-800" />
            ) : (
              <ShieldCheck className="w-6 h-6 text-gray-800" />
            )}
          </div>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.22em]">
            CASANOVIA | Directorio de Proveedores
          </p>
          <h1
            className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {adminClaimRequired ? 'Configuración inicial de administrador' : 'Acceso Administrador'}
          </h1>
          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
            {adminClaimRequired
              ? 'Este módulo utiliza credenciales independientes al sistema de eventos. Crea tu cuenta administradora para comenzar.'
              : 'Panel independiente de administración de proveedores, categorías e invitaciones.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="adm-user" className={NEU_LABEL}>
              {adminClaimRequired ? 'Usuario administrador' : 'Usuario o correo'}
            </label>
            <input
              id="adm-user"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={adminClaimRequired ? 'ej. admin.directorio' : 'Usuario o correo'}
              className={NEU_INPUT}
              required={adminClaimRequired}
            />
          </div>

          {adminClaimRequired && (
            <div>
              <label htmlFor="adm-email" className={NEU_LABEL}>
                Correo electrónico
              </label>
              <input
                id="adm-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="administracion@casanovia.pe"
                className={NEU_INPUT}
                required
              />
            </div>
          )}

          <div>
            <label htmlFor="adm-pass" className={NEU_LABEL}>
              Contraseña
            </label>
            <input
              id="adm-pass"
              type="password"
              autoComplete={adminClaimRequired ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className={NEU_INPUT}
              required
            />
          </div>

          {adminClaimRequired && (
            <div>
              <label htmlFor="adm-pass2" className={NEU_LABEL}>
                Confirmar contraseña
              </label>
              <input
                id="adm-pass2"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la contraseña"
                className={NEU_INPUT}
                required
              />
            </div>
          )}

          {error && (
            <div className={`${NEU_INSET} p-3 text-xs font-semibold text-rose-600`}>
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className={`${NEU_BTN_PRIMARY} w-full py-3 mt-2`}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>
              {adminClaimRequired ? 'Crear cuenta y entrar' : 'Ingresar al directorio'}
            </span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-gray-300/70 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          <button
            type="button"
            onClick={() => navigate('/proveedores')}
            className="hover:text-gray-900 underline font-semibold cursor-pointer"
          >
            Directorio público (/proveedores)
          </button>
          <button
            type="button"
            onClick={() => navigate('/proveedor/login')}
            className="hover:text-gray-900 underline font-medium cursor-pointer"
          >
            Portal proveedor
          </button>
          <a href="/" className="hover:text-gray-900 font-medium">
            casanovia.pe
          </a>
        </div>
      </div>
    </div>
  );
}
