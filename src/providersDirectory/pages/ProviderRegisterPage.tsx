import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Share2,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import { useDirectoryAuth } from '../context/DirectoryAuthContext';
import {
  CopyButton,
  ImageUploadField,
  NEU_BTN,
  NEU_BTN_PRIMARY,
  NEU_CANVAS,
  NEU_CARD,
  NEU_INPUT,
  NEU_INSET,
  NEU_LABEL,
} from '../components/NeumorphicUI';
import type { DirectoryCategory, DirectoryCity, InvitationShareInfo } from '../types';

export function ProviderRegisterPage({
  token,
  navigate,
}: {
  token: string;
  navigate: (path: string) => void;
}) {
  const { session, registerProvider, setInvitationShare } = useDirectoryAuth();

  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [invInfo, setInvInfo] = useState<{
    code: string;
    remainingUses: number;
    maxUses: number;
    usedCount: number;
  } | null>(null);

  // Step 1: Account creation
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [submittingStep1, setSubmittingStep1] = useState(false);
  const [step1Error, setStep1Error] = useState<string | null>(null);

  // Share info returned after registration
  const [shareData, setShareData] = useState<InvitationShareInfo | null>(null);

  // Step 2: Profile completion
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
      if (!token) {
        setTokenValid(false);
        setTokenError('Falta el código o token de invitación en el enlace.');
        setValidating(false);
        return;
      }
      setValidating(true);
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
      directoryApi.getPublicCatalogs().then((res) => {
        setCategories(res.categories);
        setCities(res.cities);
      }).catch(() => {});
    }
  }, [step]);

  // If user is already logged in as provider right after step 1, show step 2
  useEffect(() => {
    if (session?.role === 'provider' && step === 1 && shareData) {
      setStep(2);
    }
  }, [session, step, shareData]);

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
      window.setTimeout(() => navigate('/proveedor/panel'), 900);
    } catch (err: any) {
      setStep2Error(err?.message || 'No se pudo guardar el perfil.');
    } finally {
      setSubmittingStep2(false);
    }
  };

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/proveedor/registro?token=${encodeURIComponent(shareData?.token || token)}`
      : '';

  if (validating && step === 1) {
    return (
      <div className={`${NEU_CANVAS} min-h-screen flex items-center justify-center p-4`}>
        <div className={`${NEU_CARD} p-8 text-center max-w-sm w-full`}>
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-700" />
          <p className="text-sm font-semibold text-gray-700 mt-4">
            Verificando enlace de invitación...
          </p>
        </div>
      </div>
    );
  }

  if (!tokenValid && step === 1) {
    return (
      <div className={`${NEU_CANVAS} min-h-screen flex items-center justify-center p-4`}>
        <div className={`${NEU_CARD} p-8 max-w-md w-full text-center`}>
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] flex items-center justify-center mb-4">
            <AlertTriangle className="w-7 h-7 text-rose-600" />
          </div>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.2em]">
            CASANOVIA | Directorio de Proveedores
          </p>
          <h1
            className="text-2xl font-bold text-gray-900 mt-1"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Invitación no disponible
          </h1>
          <p className="text-sm text-gray-600 mt-3 leading-relaxed">
            {tokenError || 'Este enlace no es válido o ya alcanzó su límite de registros.'}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => navigate('/proveedor/login')}
              className={NEU_BTN_PRIMARY}
            >
              Ya tengo cuenta, iniciar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${NEU_CANVAS} min-h-screen py-10 px-4`}>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Cabecera */}
        <div className="text-center">
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.22em]">
            CASANOVIA | Directorio de Proveedores
          </p>
          <h1
            className="text-3xl sm:text-4xl font-bold text-gray-900 mt-1"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {step === 1 ? 'Registro de Proveedor' : 'Completa tu perfil profesional'}
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            {step === 1
              ? 'Paso 1 de 2 · Crea tus credenciales exclusivas para el directorio'
              : 'Paso 2 de 2 · Información general, ciudad de origen y cobertura'}
          </p>
        </div>

        {/* Paso 1: Crear cuenta */}
        {step === 1 && (
          <div className={`${NEU_CARD} p-6 sm:p-9`}>
            {invInfo && (
              <div className={`${NEU_INSET} p-4 mb-6 flex flex-wrap items-center justify-between gap-2 text-xs`}>
                <div className="flex items-center gap-2 text-gray-700 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Invitación verificada · Código {invInfo.code}</span>
                </div>
                <span className="font-bold text-gray-800 tabular-nums">
                  {invInfo.remainingUses} de {invInfo.maxUses} cupos disponibles
                </span>
              </div>
            )}

            <form onSubmit={handleStep1} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-user" className={NEU_LABEL}>
                    Nombre de usuario *
                  </label>
                  <input
                    id="reg-user"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ej. studio.aurora"
                    className={NEU_INPUT}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className={NEU_LABEL}>
                    Correo electrónico *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contacto@tumarca.com"
                    className={NEU_INPUT}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-pass" className={NEU_LABEL}>
                    Contraseña *
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mín. 8 caracteres, letras y números"
                    className={NEU_INPUT}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="reg-pass2" className={NEU_LABEL}>
                    Confirmar contraseña *
                  </label>
                  <input
                    id="reg-pass2"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repite tu contraseña"
                    className={NEU_INPUT}
                    required
                  />
                </div>
              </div>

              <div className={`${NEU_INSET} p-4 space-y-3`}>
                <label className="flex items-start gap-3 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-gray-900"
                  />
                  <span>
                    Acepto los términos y condiciones de participación en el Directorio de Proveedores CASANOVIA.
                  </span>
                </label>
                <label className="flex items-start gap-3 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptPrivacy}
                    onChange={(e) => setAcceptPrivacy(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-gray-900"
                  />
                  <span>
                    Acepto la política de privacidad y el tratamiento de datos comerciales publicados.
                  </span>
                </label>
              </div>

              {step1Error && (
                <div className={`${NEU_INSET} p-3 text-xs font-semibold text-rose-600`}>
                  {step1Error}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/proveedor/login')}
                  className="text-xs text-gray-600 hover:text-gray-900 underline font-medium cursor-pointer"
                >
                  ¿Ya tienes cuenta? Inicia sesión
                </button>
                <button type="submit" disabled={submittingStep1} className={NEU_BTN_PRIMARY}>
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
        )}

        {/* Paso 2: Completar perfil + Tarjeta INVITA A OTROS PROVEEDORES */}
        {step === 2 && (
          <>
            {shareData && (
              <div className={`${NEU_CARD} p-6 sm:p-7`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] flex items-center justify-center shrink-0">
                      <Share2 className="w-5 h-5 text-gray-800" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                        INVITA A OTROS PROVEEDORES
                      </p>
                      <h2 className="text-base font-bold text-gray-900 mt-0.5">
                        {shareData.remainingUses > 0
                          ? `Comparte este enlace (${shareData.remainingUses} ${shareData.remainingUses === 1 ? 'cupo restante' : 'cupos restantes'} de ${shareData.maxUses})`
                          : 'Este enlace alcanzó sus 3 registros disponibles'}
                      </h2>
                      <p className="text-xs text-gray-600 mt-1">
                        Código de invitación: <strong className="text-gray-900">{shareData.code}</strong>
                      </p>
                    </div>
                  </div>
                  {shareData.remainingUses > 0 && <CopyButton text={inviteUrl} label="Copiar enlace" />}
                </div>
                {shareData.remainingUses > 0 && (
                  <div className={`${NEU_INSET} p-3 mt-4 text-xs text-gray-700 break-all font-mono`}>
                    {inviteUrl}
                  </div>
                )}
              </div>
            )}

            <div className={`${NEU_CARD} p-6 sm:p-9`}>
              <form onSubmit={handleStep2} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="p2-name" className={NEU_LABEL}>
                      Nombre del proveedor o marca *
                    </label>
                    <input
                      id="p2-name"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Nombre comercial"
                      className={NEU_INPUT}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="p2-cat" className={NEU_LABEL}>
                      Categoría principal
                    </label>
                    <select
                      id="p2-cat"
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
                    <label htmlFor="p2-contact" className={NEU_LABEL}>
                      Persona de contacto
                    </label>
                    <input
                      id="p2-contact"
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Nombre y apellido"
                      className={NEU_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="p2-phone" className={NEU_LABEL}>
                      Teléfono / WhatsApp
                    </label>
                    <input
                      id="p2-phone"
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+51 999 000 000"
                      className={NEU_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="p2-email" className={NEU_LABEL}>
                      Correo comercial
                    </label>
                    <input
                      id="p2-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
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
                  <label htmlFor="p2-desc" className={NEU_LABEL}>
                    Descripción comercial
                  </label>
                  <textarea
                    id="p2-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe tu estilo, experiencia y propuesta para novios y planners..."
                    className={NEU_INPUT}
                  />
                </div>

                <div>
                  <label htmlFor="p2-origin" className={NEU_LABEL}>
                    Ciudad de origen
                  </label>
                  <select
                    id="p2-origin"
                    value={originCityId}
                    onChange={(e) => setOriginCityId(e.target.value)}
                    className={NEU_INPUT}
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
                  <label className={NEU_LABEL}>Ciudades donde ofreces tus servicios</label>
                  <div className={`${NEU_INSET} p-4 flex flex-wrap gap-2`}>
                    {cities.map((c) => {
                      const active = coverageCityIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCoverageCity(c.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-gray-900 text-white shadow-sm'
                              : 'bg-[#EBEBEB] text-gray-700 shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff]'
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {step2Error && (
                  <div className={`${NEU_INSET} p-3 text-xs font-semibold text-rose-600`}>
                    {step2Error}
                  </div>
                )}

                {step2Saved && (
                  <div className={`${NEU_INSET} p-3 text-xs font-semibold text-emerald-700 flex items-center gap-2`}>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Perfil guardado. Redirigiendo a tu panel...</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/proveedor/panel')}
                    className={NEU_BTN}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Continuar después desde mi panel</span>
                  </button>
                  <button type="submit" disabled={submittingStep2} className={NEU_BTN_PRIMARY}>
                    {submittingStep2 ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                    <span>Guardar perfil y abrir panel</span>
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
