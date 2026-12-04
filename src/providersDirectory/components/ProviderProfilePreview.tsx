import React from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Package,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { SocialNetworkIcon } from './DirectoryEditorialUI';
import {
  CopyButton,
  NEU_BTN,
  NEU_CARD,
  NEU_CARD_SM,
  NEU_INSET,
  ProviderStatusLabel,
  formatPackagePrice,
} from './NeumorphicUI';
import type { ProviderProfile } from '../types';

export function ProviderProfilePreview({
  provider,
  showAllUnpublished = false,
}: {
  provider: ProviderProfile;
  showAllUnpublished?: boolean;
}) {
  const packages = showAllUnpublished
    ? provider.packages
    : provider.packages.filter((p) => p.isPublished);
  const additionals = showAllUnpublished
    ? provider.additionals
    : provider.additionals.filter((a) => a.isPublished);

  const cleanPhone = provider.phone.replace(/[^\d+]/g, '');

  return (
    <div className="space-y-6">
      {/* Cabecera del perfil */}
      <div className={`${NEU_CARD} p-6 sm:p-8`}>
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-3xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] overflow-hidden flex items-center justify-center border border-white/70">
            {provider.logoUrl ? (
              <img
                src={provider.logoUrl}
                alt={provider.businessName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Building2 className="w-10 h-10 text-gray-400" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <ProviderStatusLabel status={provider.status} />
              {provider.categoryName && (
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  {provider.categoryName}
                </span>
              )}
            </div>

            <h2
              className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2 break-words"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {provider.businessName || 'Nombre del proveedor'}
            </h2>

            {provider.originCityName && (
              <p className="inline-flex items-center gap-1.5 text-sm text-gray-600 mt-2">
                <MapPin className="w-4 h-4 text-gray-500 shrink-0" />
                <span>
                  Ciudad de origen: <strong className="text-gray-800">{provider.originCityName}</strong>
                </span>
              </p>
            )}

            {provider.description && (
              <p className="text-sm text-gray-700 leading-relaxed mt-3 whitespace-pre-line">
                {provider.description}
              </p>
            )}
          </div>
        </div>

        {/* Contacto directo y cobertura */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-300/60">
          <div className={`${NEU_INSET} p-4 space-y-2.5`}>
            <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
              Información de contacto
            </div>
            {provider.contactPerson && (
              <div className="flex items-center gap-2 text-sm text-gray-800">
                <User className="w-4 h-4 text-gray-500 shrink-0" />
                <span>{provider.contactPerson}</span>
              </div>
            )}
            {provider.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-800">
                <Phone className="w-4 h-4 text-gray-500 shrink-0" />
                <a href={`tel:${cleanPhone}`} className="hover:underline font-medium">
                  {provider.phone}
                </a>
              </div>
            )}
            {provider.email && (
              <div className="flex items-center gap-2 text-sm text-gray-800">
                <Mail className="w-4 h-4 text-gray-500 shrink-0" />
                <a href={`mailto:${provider.email}`} className="hover:underline break-all font-medium">
                  {provider.email}
                </a>
              </div>
            )}
            {!provider.contactPerson && !provider.phone && !provider.email && (
              <p className="text-xs text-gray-500">Sin datos de contacto registrados aún.</p>
            )}
          </div>

          <div className={`${NEU_INSET} p-4 space-y-2.5`}>
            <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
              Ciudades de cobertura ({provider.coverageCities.length})
            </div>
            {provider.coverageCities.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {provider.coverageCities.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] text-xs font-medium text-gray-700"
                  >
                    <MapPin className="w-3 h-3 text-gray-500" />
                    {c.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500">
                {provider.originCityName
                  ? `Principalmente en ${provider.originCityName}`
                  : 'Sin ciudades adicionales registradas.'}
              </p>
            )}
          </div>
        </div>

        {/* Redes sociales */}
        {provider.socialLinks.length > 0 && (
          <div className="mt-6 pt-5 border-t border-gray-300/60">
            <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">
              Redes sociales y portafolio
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {provider.socialLinks.map((sl, idx) => (
                <div
                  key={sl.id || `${sl.networkName}-${idx}`}
                  className={`${NEU_CARD_SM} p-3 flex items-center justify-between gap-2`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                      <SocialNetworkIcon name={sl.networkName} url={sl.url} className="w-4 h-4" />
                      <span className="truncate">{sl.networkName}</span>
                    </div>
                    <a
                      href={sl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gray-600 hover:text-gray-900 underline truncate block mt-0.5"
                    >
                      {sl.url}
                    </a>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <CopyButton text={sl.url} label="Copiar" />
                    <a
                      href={sl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Abrir ${sl.networkName}`}
                      className={`${NEU_BTN} !p-2`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Paquetes y servicios */}
      <div className={`${NEU_CARD} p-6 sm:p-8`}>
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h3
              className="text-xl font-bold text-gray-900"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Paquetes y servicios
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Propuestas comerciales publicadas por el proveedor
            </p>
          </div>
          <span className="text-xs font-bold text-gray-600 tabular-nums">
            {packages.length} {packages.length === 1 ? 'paquete' : 'paquetes'}
          </span>
        </div>

        {packages.length === 0 ? (
          <div className={`${NEU_INSET} p-6 text-center text-sm text-gray-500`}>
            Aún no hay paquetes registrados.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {packages.map((pkg) => (
              <div key={pkg.id} className={`${NEU_CARD_SM} overflow-hidden flex flex-col`}>
                {pkg.photoUrl && (
                  <div className="h-44 w-full bg-gray-200 overflow-hidden">
                    <img src={pkg.photoUrl} alt={pkg.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-base font-bold text-gray-900 leading-snug">
                      {pkg.name}
                    </h4>
                    <span className="text-sm font-bold text-gray-900 tabular-nums shrink-0">
                      {formatPackagePrice(pkg.price, pkg.currency)}
                    </span>
                  </div>

                  {!pkg.isPublished && (
                    <span className="text-[11px] font-semibold text-amber-700 mt-1">
                      Borrador (oculto)
                    </span>
                  )}

                  {pkg.description && (
                    <p className="text-xs text-gray-600 mt-2 leading-relaxed whitespace-pre-line">
                      {pkg.description}
                    </p>
                  )}

                  {pkg.includedServices.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {pkg.includedServices.map((srv, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{srv}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {pkg.conditions && (
                    <p className="text-[11px] text-gray-500 mt-3 pt-3 border-t border-gray-300/60">
                      <strong className="text-gray-700">Condiciones:</strong> {pkg.conditions}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Servicios adicionales */}
      <div className={`${NEU_CARD} p-6 sm:p-8`}>
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gray-700" />
            <div>
              <h3
                className="text-xl font-bold text-gray-900"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Servicios adicionales
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Complementos opcionales disponibles para personalizar el evento
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-gray-600 tabular-nums">
            {additionals.length} {additionals.length === 1 ? 'adicional' : 'adicionales'}
          </span>
        </div>

        {additionals.length === 0 ? (
          <div className={`${NEU_INSET} p-6 text-center text-sm text-gray-500`}>
            Aún no hay servicios adicionales registrados.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {additionals.map((add) => (
              <div key={add.id} className={`${NEU_CARD_SM} p-4 flex flex-col justify-between gap-3`}>
                <div>
                  {add.photoUrl && (
                    <div className="h-32 w-full rounded-xl overflow-hidden mb-3 bg-gray-200">
                      <img src={add.photoUrl} alt={add.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-gray-900">{add.name}</h4>
                    <Package className="w-4 h-4 text-gray-400 shrink-0" />
                  </div>
                  {add.description && (
                    <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{add.description}</p>
                  )}
                </div>
                <div className="pt-2 border-t border-gray-300/60 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900 tabular-nums">
                    {formatPackagePrice(add.price, add.currency)}
                  </span>
                  {!add.isPublished && (
                    <span className="text-[11px] font-semibold text-amber-700">Oculto</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
