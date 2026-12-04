import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Share2,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import {
  ED_BTN,
  ED_BTN_ICON,
  ED_BTN_PRIMARY,
  ED_CARD,
  ED_INPUT,
  ED_INSET,
  ED_LABEL,
  EditorialCopyButton,
  EditorialImageUploadField,
  RomanticDivider,
} from './DirectoryEditorialUI';
import type { DirectoryCategory, DirectoryCity, InvitationShareInfo } from '../types';

export function ProviderInviteRegisterModal({
  token,
  onClose,
  onCompleted,
  navigate,
}: {
  token: string;
  onClose: () => void;
  onCompleted: () => void;
  navigate: (path: string) => void;
}) {
  const { registerProvider, setInvitationShare } = useDirectoryAuth();

  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [invInfo, setInvInfo] = useState<{
    code: string;
    remainingUses: number;
    maxUses: number;
    usedCount: number;
  } | null>(null);

  // Step 1: Account registration
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [submittingStep1, setSubmittingStep1] = useState(false);
  const [step1Error, setStep1Error] = useState<string | null>(null);

  const [shareData, setShareData] = useState<InvitationShareInfo | null>(null);

  // Step 2: Initial commercial profile
  const [categories, setCategories] = useState<DirectoryCategory[]>([]);
  const [cities, setCities] = useState<DirectoryCity[]>([]);
  const [businessName, setBusinessName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [originCityId, setOriginCityId] = useState('');
  const [coverageCityIds, setCoverageCityIds] = useState<string[]>([]);
  const [submittingStep2, setSubmittingStep2] = useState(false);
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [step2Saved, setStep2Saved] = useState(false);

  useEffect(() => {
    let active = true;
    async function run() {
      if (!token.trim()) {
        setTokenValid(false);
        setTokenError('Falta el código o token de invitación en el enlace.');
        setValidating(false);
        return;
      }
      setValidating(true);
      setTokenError(null);
      try {
        const res = await directoryApi.validateInvitation(token);
        if (!active) return;
        if (res.valid && res.invitation) {
          setTokenValid(true);
          setInvInfo(res.invitation);
        } else {
          setTokenValid(false);
          setTokenError(res.error || 'Enlace de invitación no válido o agotado.');
        }
      } catch {
        if (!active) return;
        setTokenValid(false);
        setTokenError('No se pudo validar el enlace de invitación.');
      } finally {
        if (active) setValidating(false);
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (step === 2) {
      directoryApi
        .getPublicCatalogs()
        .then((res) => {
          setCategories(res.categories);
          setCities(res.cities);
        })
        .catch(() => {});
    }
  }, [step]);

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep1Error(null);

    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username.trim())) {
      setStep1Error('El usuario debe tener entre 3 y 40 caracteres (letras, números, punto o guion).');
      return;
    }
    if (!email.includes('@')) {
      setStep1Error('Ingresa un correo electrónico válido.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setStep1Error('La contraseña debe tener al menos 8 caracteres e incluir letras y números.');
      return;
    }
    if (password !== confirmPassword) {
      setStep1Error('Las contraseñas no coinciden.');
      return;
    }
    if (!acceptTerms || !acceptPrivacy) {
      setStep1Error('Debes aceptar los términos y condiciones y la política de privacidad.');
      return;
    }

    setSubmittingStep1(true);
    try {
      const share = await registerProvider({
        token,
        username: username.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        acceptTerms,
        acceptPrivacy,
      });
      setShareData(share);
      setInvitationShare(share);
      setContactEmail(email.trim());
      setStep(2);
    } catch (err: any) {
      setStep1Error(err?.message || 'No se pudo completar el registro.');
    } finally {
      setSubmittingStep1(false);
    }
  };

  const toggleCoverageCity = (cityId: string) => {
    setCoverageCityIds((prev) =>
      prev.includes(cityId) ? prev.filter((id) => id !== cityId) : [...prev, cityId],
    );
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep2Error(null);
    if (businessName.trim().length < 2) {
      setStep2Error('Ingresa el nombre comercial de tu marca o empresa.');
      return;
    }

    setSubmittingStep2(true);
    try {
      await directoryApi.saveProviderProfile({
        businessName: businessName.trim(),
        categoryId,
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: contactEmail.trim(),
        logoUrl,
        description: description.trim(),
        originCityId,
        coverageCityIds,
        socialLinks: [],
        isPublished: true,
      });
      setStep2Saved(true);
      window.setTimeout(() => {
        onCompleted();
      }, 650);
    } catch (err: any) {
      setStep2Error(err?.message || 'No se pudo guardar el perfil.');
    } finally {
      setSubmittingStep2(false);
    }
  };

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/panel?token=${encodeURIComponent(shareData?.token || token)}`
      : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3B302F]/60 backdrop-blur-xs overflow-y-auto p-2.5 sm:p-6 flex items-start justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submittingStep1 && !submittingStep2) {
          onClose();
        }
      }}
    >
      <div className={`${ED_CARD} max-w-2xl w-full my-3 sm:my-8 overflow-hidden`}>
        {/* Cabecera del modal */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 sm:py-4 border-b border-[#EBDCD6] bg-[#FAF2EE]/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/casanovia.svg" alt="Casanovia" className="h-4 sm:h-5 w-auto object-contain shrink-0" />
            <span className="text-[#D4BEB7]">·</span>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E5E5B] truncate">
              Registro por invitación
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar registro"
            className={ED_BTN_ICON}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-8">
          {validating && step === 1 ? (
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#9E6C65]" />
              <p className="text-sm font-semibold text-[#5C4F4C]">
                Verificando enlace de invitación...
              </p>
            </div>
          ) : !tokenValid && step === 1 ? (
            <div className="py-4 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F6E9E5] border border-[#E6CFC8] flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-[#A1454A]" />
              </div>
              <div>
                <h2
                  className="text-2xl sm:text-3xl font-semibold text-[#3A2E2C]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Invitación no disponible
                </h2>
                <RomanticDivider className="mt-2" />
                <p className="text-xs sm:text-sm text-[#524441] mt-3 leading-relaxed max-w-md mx-auto">
                  {tokenError || 'Este enlace no es válido o ya alcanzó su límite de registros.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className={ED_BTN_PRIMARY}
                >
                  Ir al ingreso de /panel
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/proveedores')}
                  className={ED_BTN}
                >
                  Ver directorio
                </button>
              </div>
            </div>
          ) : step === 1 ? (
            <div className="space-y-5">
              <div className="text-center">
                <p className="text-[11px] font-bold text-[#6E5E5B] uppercase tracking-[0.2em]">
                  Paso 1 de 2 · Primera vez
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-semibold text-[#3A2E2C] mt-1"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Crea tu cuenta de proveedor
                </h2>
                <RomanticDivider className="mt-2" />
              </div>

              {invInfo && (
                <div className={`${ED_INSET} px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs`}>
                  <div className="flex items-center gap-2 text-[#443836] font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#6E7D66]" />
                    <span>Invitación verificada · Código {invInfo.code}</span>
                  </div>
                  <span className="font-bold text-[#8A5A53] tabular-nums">
                    {invInfo.remainingUses} de {invInfo.maxUses} cupos disponibles
                  </span>
                </div>
              )}

              <form onSubmit={handleStep1} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="modal-reg-user" className={ED_LABEL}>
                      Nombre de usuario *
                    </label>
                    <input
                      id="modal-reg-user"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="ej. studio.aurora"
                      className={ED_INPUT}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="modal-reg-email" className={ED_LABEL}>
                      Correo electrónico *
                    </label>
                    <input
                      id="modal-reg-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contacto@tumarca.com"
                      className={ED_INPUT}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="modal-reg-pass" className={ED_LABEL}>
                      Contraseña *
                    </label>
                    <div className="relative">
                      <input
                        id="modal-reg-pass"
                        type={showPass ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mín. 8 caracteres, letras y números"
                        className={`${ED_INPUT} !pr-10`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label="Mostrar u ocultar contraseña"
                        className="absolute right-3 top-2.5 text-[#7E6F6B] hover:text-[#3A2E2C] cursor-pointer"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="modal-reg-pass2" className={ED_LABEL}>
                      Confirmar contraseña *
                    </label>
                    <input
                      id="modal-reg-pass2"
                      type={showPass ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repite tu contraseña"
                      className={ED_INPUT}
                      required
                    />
                  </div>
                </div>

                <div className={`${ED_INSET} p-3.5 space-y-2.5`}>
                  <label className="flex items-start gap-2.5 text-xs text-[#443836] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#9E6C65]"
                    />
                    <span>
                      Acepto los términos y condiciones de participación en el Directorio de Proveedores CASANOVIA.
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 text-xs text-[#443836] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptPrivacy}
                      onChange={(e) => setAcceptPrivacy(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#9E6C65]"
                    />
                    <span>
                      Acepto la política de privacidad y el tratamiento de datos comerciales publicados.
                    </span>
                  </label>
                </div>

                {step1Error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-[#A1454A]">
                    {step1Error}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-xs text-[#5C4F4C] hover:text-[#9E6C65] underline font-semibold cursor-pointer"
                  >
                    ¿Ya tienes cuenta? Ir al ingreso
                  </button>
                  <button type="submit" disabled={submittingStep1} className={ED_BTN_PRIMARY}>
                    {submittingStep1 ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <UserPlus className="w-4 h-4" />
                    )}
                    <span>Crear cuenta y continuar</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="text-center">
                <p className="text-[11px] font-bold text-[#6E5E5B] uppercase tracking-[0.2em]">
                  Paso 2 de 2 · Ficha inicial
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-semibold text-[#3A2E2C] mt-1"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  Completa tu perfil profesional
                </h2>
                <RomanticDivider className="mt-2" />
              </div>

              {shareData && shareData.remainingUses > 0 && (
                <div className={`${ED_INSET} p-3.5 space-y-2`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#3A2E2C]">
                      <Share2 className="w-4 h-4 text-[#9E6C65]" />
                      <span>
                        Comparte tu invitación ({shareData.remainingUses}{' '}
                        {shareData.remainingUses === 1 ? 'cupo restante' : 'cupos restantes'})
                      </span>
                    </div>
                    <EditorialCopyButton text={inviteUrl} label="Copiar enlace" />
                  </div>
                </div>
              )}

              <form onSubmit={handleStep2} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="m-p2-name" className={ED_LABEL}>
                      Nombre del proveedor o marca *
                    </label>
                    <input
                      id="m-p2-name"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Nombre comercial"
                      className={ED_INPUT}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="m-p2-cat" className={ED_LABEL}>
                      Categoría principal
                    </label>
                    <select
                      id="m-p2-cat"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className={ED_INPUT}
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label htmlFor="m-p2-contact" className={ED_LABEL}>
                      Persona de contacto
                    </label>
                    <input
                      id="m-p2-contact"
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Nombre y apellido"
                      className={ED_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="m-p2-phone" className={ED_LABEL}>
                      Teléfono / WhatsApp
                    </label>
                    <input
                      id="m-p2-phone"
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+51 999 000 000"
                      className={ED_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="m-p2-email" className={ED_LABEL}>
                      Correo comercial
                    </label>
                    <input
                      id="m-p2-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className={ED_INPUT}
                    />
                  </div>
                </div>

                <EditorialImageUploadField
                  label="Fotografía o logotipo"
                  value={logoUrl}
                  onChange={setLogoUrl}
                  square
                />

                <div>
                  <label htmlFor="m-p2-desc" className={ED_LABEL}>
                    Descripción comercial
                  </label>
                  <textarea
                    id="m-p2-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe tu estilo, experiencia y propuesta para novios..."
                    className={ED_INPUT}
                  />
                </div>

                <div>
                  <label htmlFor="m-p2-origin" className={ED_LABEL}>
                    Ciudad de origen
                  </label>
                  <select
                    id="m-p2-origin"
                    value={originCityId}
                    onChange={(e) => setOriginCityId(e.target.value)}
                    className={ED_INPUT}
                  >
                    <option value="">Selecciona tu ciudad base</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={ED_LABEL}>Ciudades de cobertura</label>
                  <div className={`${ED_INSET} p-3 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto`}>
                    {cities.map((c) => {
                      const active = coverageCityIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCoverageCity(c.id)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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

                {step2Error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-[#A1454A]">
                    {step2Error}
                  </div>
                )}

                {step2Saved && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#4F6349] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Perfil guardado. Abriendo tu ficha...</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onCompleted}
                    className={ED_BTN}
                  >
                    <Sparkles className="w-4 h-4 text-[#9E6C65]" />
                    <span>Completar después</span>
                  </button>
                  <button type="submit" disabled={submittingStep2} className={ED_BTN_PRIMARY}>
                    {submittingStep2 ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                    <span>Guardar y ver ficha</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
