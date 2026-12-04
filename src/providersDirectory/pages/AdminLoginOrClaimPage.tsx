import React, { useState } from 'react';
import { Loader2, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import {
  ED_BTN_PRIMARY,
  ED_CARD,
  ED_INSET,
  ED_INPUT,
  ED_LABEL,
  RomanticDivider,
} from '../components/DirectoryEditorialUI';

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
    <div
      className="min-h-screen flex flex-col justify-between bg-[#FDF8F5] text-[#443836]"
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
          <div className="flex items-center gap-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              className="text-[#5C4F4C] hover:text-[#9E6C65] transition-colors cursor-pointer"
            >
              Directorio público
            </button>
            <button
              type="button"
              onClick={() => navigate('/proveedor/login')}
              className="px-4 py-1.5 rounded-full bg-[#9E6C65] hover:bg-[#8A5A53] text-white transition-colors cursor-pointer"
            >
              Portal proveedor
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className={`${ED_CARD} w-full max-w-md p-6 sm:p-9`}>
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F6E9E5] border border-[#E6CFC8] flex items-center justify-center mb-3.5">
              {adminClaimRequired ? (
                <UserCheck className="w-5 h-5 text-[#9E6C65]" strokeWidth={1.6} />
              ) : (
                <ShieldCheck className="w-5 h-5 text-[#9E6C65]" strokeWidth={1.6} />
              )}
            </div>
            <p className="text-[11px] font-semibold text-[#6E5B57] uppercase tracking-[0.22em]">
              CASANOVIA · Administración
            </p>
            <h1
              className="text-3xl font-semibold text-[#3A2E2C] mt-1"
              style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
            >
              {adminClaimRequired ? 'Configuración inicial' : 'Acceso al Directorio'}
            </h1>
            <RomanticDivider className="mt-2" />
            <p className="text-xs text-[#524441] mt-3 leading-relaxed">
              {adminClaimRequired
                ? 'Este módulo utiliza credenciales independientes. Crea tu cuenta administradora para gestionar proveedores, rubros e invitaciones.'
                : 'Panel independiente para gestionar proveedores, categorías, coberturas e invitaciones.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="adm-user" className={ED_LABEL}>
                {adminClaimRequired ? 'Usuario administrador' : 'Usuario o correo'}
              </label>
              <input
                id="adm-user"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={adminClaimRequired ? 'ej. admin.directorio' : 'Usuario o correo'}
                className={ED_INPUT}
                required={adminClaimRequired}
              />
            </div>

            {adminClaimRequired && (
              <div>
                <label htmlFor="adm-email" className={ED_LABEL}>
                  Correo electrónico
                </label>
                <input
                  id="adm-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="administracion@casanovia.pe"
                  className={ED_INPUT}
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="adm-pass" className={ED_LABEL}>
                Contraseña
              </label>
              <input
                id="adm-pass"
                type="password"
                autoComplete={adminClaimRequired ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className={ED_INPUT}
                required
              />
            </div>

            {adminClaimRequired && (
              <div>
                <label htmlFor="adm-pass2" className={ED_LABEL}>
                  Confirmar contraseña
                </label>
                <input
                  id="adm-pass2"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite la contraseña"
                  className={ED_INPUT}
                  required
                />
              </div>
            )}

            {error && (
              <div className={`${ED_INSET} p-3 text-xs font-semibold text-[#A1454A]`}>
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className={`${ED_BTN_PRIMARY} w-full py-2.5 mt-2`}>
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              <span>
                {adminClaimRequired ? 'Crear cuenta y entrar' : 'Ingresar al directorio'}
              </span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#EADBD5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E5E5B]">
            <button
              type="button"
              onClick={() => navigate('/proveedores')}
              className="text-[#5C4F4C] hover:text-[#9E6C65] underline font-semibold cursor-pointer"
            >
              Ver /proveedores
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
