import React, { useEffect } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { formatPackagePrice } from './NeumorphicUI';
import type { ProviderProfile } from '../types';

function CopyUrlButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Silencioso si el navegador bloquea clipboard
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#E5D5CE] bg-[#FDF8F5] text-xs font-medium text-[#5C4F4C] hover:bg-[#F4E6E2] hover:text-[#443836] transition-colors cursor-pointer"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-[#8C9A84]" /> : <Copy className="w-3.5 h-3.5 text-[#BA8F88]" />}
      <span>{copied ? 'Copiado' : 'Copiar'}</span>
    </button>
  );
}

export function PublicProviderDetailModal({
  provider,
  loading,
  fallbackCover,
  onClose,
}: {
  provider: ProviderProfile | null;
  loading: boolean;
  fallbackCover: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!provider && !loading) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [provider, loading, onClose]);

  if (!provider && !loading) return null;

  const publishedPackages = provider ? provider.packages.filter((p) => p.isPublished) : [];
  const publishedAdditionals = provider ? provider.additionals.filter((a) => a.isPublished) : [];
  const cleanPhone = provider ? provider.phone.replace(/[^\d+]/g, '') : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3B302F]/55 backdrop-blur-xs overflow-y-auto p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-w-4xl mx-auto my-4 sm:my-8 bg-[#FFFDFB] rounded-2xl shadow-[0_24px_60px_rgba(68,56,54,0.22)] border border-[#E8D9D3] overflow-hidden">
        {/* Cabecera superior modal */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-[#EBDCD6] bg-[#FAF2EE]/75">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#8B7B77]">
            <Package className="w-4 h-4 text-[#BA8F88]" strokeWidth={1.6} />
            <span>Ficha comercial del proveedor</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="w-9 h-9 rounded-full border border-[#E5D5CE] bg-white text-[#5C4F4C] hover:bg-[#F5E7E3] hover:text-[#443836] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#BA8F88]" />
            <p className="text-sm text-[#7E6F6B] mt-3">Cargando ficha comercial...</p>
          </div>
        ) : provider ? (
          <div className="divide-y divide-[#EBDCD6]">
            {/* Cabecera del proveedor */}
            <div className="p-5 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl overflow-hidden border border-[#E5D5CE] bg-[#FDF8F5] flex items-center justify-center">
                  {provider.logoUrl ? (
                    <img
                      src={provider.logoUrl}
                      alt={provider.businessName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : fallbackCover ? (
                    <img
                      src={fallbackCover}
                      alt={provider.categoryName || provider.businessName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="w-9 h-9 text-[#BA8F88]" strokeWidth={1.4} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#A57972]">
                    <span className="uppercase tracking-[0.14em]">
                      {provider.categoryName || 'Servicios para bodas'}
                    </span>
                    {provider.originCityName && (
                      <>
                        <span aria-hidden="true" className="text-[#D4BEB7]">
                          ·
                        </span>
                        <span className="text-[#6B5B58] inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#8C9A84]" strokeWidth={1.6} />
                          {provider.originCityName}
                        </span>
                      </>
                    )}
                  </div>

                  <h2
                    className="text-2xl sm:text-3xl font-semibold text-[#443836] mt-1.5 break-words"
                    style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                  >
                    {provider.businessName}
                  </h2>

                  {provider.description && (
                    <p className="text-sm text-[#5C4F4C] leading-relaxed mt-3 whitespace-pre-line">
                      {provider.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Contacto y cobertura */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#EBDCD6] bg-[#FDF8F5] p-4 space-y-2.5">
                  <div className="text-[11px] font-bold text-[#8B7B77] uppercase tracking-[0.16em]">
                    Contacto directo
                  </div>
                  {provider.contactPerson && (
                    <div className="flex items-center gap-2 text-sm text-[#443836]">
                      <User className="w-4 h-4 text-[#BA8F88] shrink-0" strokeWidth={1.6} />
                      <span>{provider.contactPerson}</span>
                    </div>
                  )}
                  {provider.phone && (
                    <div className="flex items-center gap-2 text-sm text-[#443836]">
                      <Phone className="w-4 h-4 text-[#BA8F88] shrink-0" strokeWidth={1.6} />
                      <a
                        href={`tel:${cleanPhone}`}
                        className="font-semibold text-[#443836] hover:text-[#A57972] transition-colors tabular-nums"
                      >
                        {provider.phone}
                      </a>
                    </div>
                  )}
                  {provider.email && (
                    <div className="flex items-center gap-2 text-sm text-[#443836]">
                      <Mail className="w-4 h-4 text-[#BA8F88] shrink-0" strokeWidth={1.6} />
                      <a
                        href={`mailto:${provider.email}`}
                        className="font-medium text-[#443836] hover:text-[#A57972] transition-colors break-all"
                      >
                        {provider.email}
                      </a>
                    </div>
                  )}
                  {!provider.contactPerson && !provider.phone && !provider.email && (
                    <p className="text-xs text-[#8B7B77]">Sin datos de contacto publicados.</p>
                  )}
                </div>

                <div className="rounded-xl border border-[#EBDCD6] bg-[#FDF8F5] p-4 space-y-2.5">
                  <div className="text-[11px] font-bold text-[#8B7B77] uppercase tracking-[0.16em]">
                    Ciudades de cobertura ({provider.coverageCities.length})
                  </div>
                  {provider.coverageCities.length > 0 ? (
                    <div className="text-sm text-[#5C4F4C] leading-relaxed">
                      {provider.coverageCities.map((c) => c.name).join(' · ')}
                    </div>
                  ) : (
                    <p className="text-xs text-[#8B7B77]">
                      {provider.originCityName
                        ? `Atención principal en ${provider.originCityName}.`
                        : 'Consultar disponibilidad geográfica.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Redes sociales */}
              {provider.socialLinks.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold text-[#8B7B77] uppercase tracking-[0.16em]">
                    Redes sociales y portafolio
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {provider.socialLinks.map((sl, idx) => (
                      <div
                        key={sl.id || `${sl.networkName}-${idx}`}
                        className="rounded-xl border border-[#EBDCD6] bg-white px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#443836]">
                            <Globe className="w-3.5 h-3.5 text-[#BA8F88] shrink-0" strokeWidth={1.6} />
                            <span className="truncate">{sl.networkName}</span>
                          </div>
                          <a
                            href={sl.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#7E6F6B] hover:text-[#A57972] underline truncate block mt-0.5"
                          >
                            {sl.url}
                          </a>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <CopyUrlButton text={sl.url} />
                          <a
                            href={sl.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Abrir ${sl.networkName}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#E5D5CE] text-[#5C4F4C] hover:bg-[#F5E7E3] hover:text-[#443836] transition-colors"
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

            {/* Paquetes */}
            <div className="p-5 sm:p-8 bg-[#FAF3EE]/60 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3
                    className="text-xl font-semibold text-[#443836]"
                    style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                  >
                    Paquetes y servicios
                  </h3>
                  <p className="text-xs text-[#7E6F6B]">
                    Propuestas comerciales vigentes del proveedor
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#7E6F6B] tabular-nums">
                  {publishedPackages.length} {publishedPackages.length === 1 ? 'paquete' : 'paquetes'}
                </span>
              </div>

              {publishedPackages.length === 0 ? (
                <div className="rounded-xl border border-[#EBDCD6] bg-white p-6 text-center text-sm text-[#7E6F6B]">
                  Este proveedor aún no publica paquetes detallados. Contáctalo directamente para solicitar cotización.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {publishedPackages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="rounded-xl border border-[#E8D9D3] bg-[#FFFDFB] overflow-hidden flex flex-col"
                    >
                      {pkg.photoUrl && (
                        <div className="h-40 w-full bg-[#F5EAE5] overflow-hidden">
                          <img
                            src={pkg.photoUrl}
                            alt={pkg.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <h4 className="text-base font-bold text-[#443836] leading-snug">
                              {pkg.name}
                            </h4>
                            <span className="text-sm font-bold text-[#A57972] tabular-nums shrink-0">
                              {formatPackagePrice(pkg.price, pkg.currency)}
                            </span>
                          </div>
                          {pkg.description && (
                            <p className="text-xs text-[#5C4F4C] mt-2 leading-relaxed whitespace-pre-line">
                              {pkg.description}
                            </p>
                          )}
                          {pkg.includedServices.length > 0 && (
                            <ul className="mt-3 space-y-1.5">
                              {pkg.includedServices.map((srv, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-xs text-[#5C4F4C]">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#8C9A84] shrink-0 mt-0.5" />
                                  <span>{srv}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        {pkg.conditions && (
                          <p className="text-[11px] text-[#7E6F6B] pt-3 border-t border-[#F0E2DC]">
                            <strong className="text-[#5C4F4C]">Condiciones:</strong> {pkg.conditions}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Adicionales */}
            {publishedAdditionals.length > 0 && (
              <div className="p-5 sm:p-8 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#BA8F88]" strokeWidth={1.6} />
                    <h3
                      className="text-xl font-semibold text-[#443836]"
                      style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                    >
                      Servicios adicionales
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-[#7E6F6B] tabular-nums">
                    {publishedAdditionals.length}{' '}
                    {publishedAdditionals.length === 1 ? 'adicional' : 'adicionales'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {publishedAdditionals.map((add) => (
                    <div
                      key={add.id}
                      className="rounded-xl border border-[#E8D9D3] bg-[#FFFDFB] p-4 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-[#443836]">{add.name}</h4>
                        {add.description && (
                          <p className="text-xs text-[#5C4F4C] mt-1 leading-relaxed">{add.description}</p>
                        )}
                      </div>
                      <div className="pt-2 border-t border-[#F0E2DC] text-xs font-bold text-[#A57972] tabular-nums">
                        {formatPackagePrice(add.price, add.currency)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
