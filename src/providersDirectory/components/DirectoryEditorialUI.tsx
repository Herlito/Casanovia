import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  CakeSlice,
  Camera,
  Car,
  Check,
  ClipboardCheck,
  Copy,
  Flower2,
  Gift,
  Heart,
  HeartHandshake,
  Image as ImageIcon,
  Loader2,
  Mic2,
  Music,
  Package,
  PartyPopper,
  ScrollText,
  Sparkles,
  Upload,
  Utensils,
  X,
} from 'lucide-react';
import heroWeddingImg from '../../assets/images/dir_hero_wedding_1796409657244.jpg';
import bannerCelebrationImg from '../../assets/images/dir_banner_celebration_1796409657068.jpg';
import catVenueCateringImg from '../../assets/images/dir_cat_venue_catering_1796409657559.jpg';
import catPhotoMusicImg from '../../assets/images/dir_cat_photo_music_1796409658052.jpg';
import catFloralDecorImg from '../../assets/images/dir_cat_floral_decor_1796409657934.jpg';
import catBridalCakeImg from '../../assets/images/dir_cat_bridal_cake_1796409658961.jpg';
import { directoryApi } from '../api/directoryApi';
import type { InvitationStatus, ProviderStatus } from '../types';

export {
  heroWeddingImg,
  bannerCelebrationImg,
  catVenueCateringImg,
  catPhotoMusicImg,
  catFloralDecorImg,
  catBridalCakeImg,
};

export const ED_CANVAS = 'bg-[#FDF8F5] text-[#443836]';
export const ED_CARD =
  'bg-[#FFFDFB] rounded-2xl border border-[#E8D9D3] shadow-[0_6px_22px_rgba(128,92,86,0.07)]';
export const ED_CARD_SM =
  'bg-[#FFFDFB] rounded-xl border border-[#E8D9D3] shadow-[0_3px_12px_rgba(128,92,86,0.06)]';
export const ED_INSET = 'bg-[#FAF3EE] rounded-xl border border-[#EBDCD6]';
export const ED_LABEL =
  'block text-[11px] font-bold text-[#6E5E5B] uppercase tracking-[0.14em] mb-1.5';
export const ED_INPUT =
  'w-full bg-[#FFFDFB] text-[#3A2E2C] placeholder:text-[#8B7B77] border border-[#E5D5CE] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9E6C65] focus:ring-2 focus:ring-[#9E6C65]/20 transition-all';
export const ED_BTN =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 bg-[#FFFDFB] hover:bg-[#F5EAE6] text-[#443836] border border-[#E5D5CE] font-semibold text-xs sm:text-sm rounded-full px-4 py-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
export const ED_BTN_ICON =
  'inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#FFFDFB] hover:bg-[#F5EAE6] text-[#5C4F4C] hover:text-[#3A2E2C] border border-[#E5D5CE] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0';
export const ED_BTN_PRIMARY =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 bg-[#9E6C65] hover:bg-[#8A5A53] text-white font-semibold text-xs sm:text-sm rounded-full px-5 py-2 shadow-[0_4px_12px_rgba(158,108,101,0.26)] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export type CategoryVisual = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badgeBg: string;
  coverImg: string;
};

const CATEGORY_VISUALS: Array<{ match: RegExp; visual: CategoryVisual }> = [
  {
    match: /locaci|local|finca|salon/i,
    visual: { icon: Building2, badgeBg: '#A492B2', coverImg: catVenueCateringImg },
  },
  {
    match: /banquet|catering|bebida|bar/i,
    visual: { icon: Utensils, badgeBg: '#BA8F88', coverImg: catVenueCateringImg },
  },
  {
    match: /foto|video/i,
    visual: { icon: Camera, badgeBg: '#C4A18B', coverImg: catPhotoMusicImg },
  },
  {
    match: /music|ilumin|orquesta|dj|sonido/i,
    visual: { icon: Music, badgeBg: '#9B8AA8', coverImg: catPhotoMusicImg },
  },
  {
    match: /hora loca|show|animacion/i,
    visual: { icon: PartyPopper, badgeBg: '#C78F8C', coverImg: bannerCelebrationImg },
  },
  {
    match: /flor|ramo/i,
    visual: { icon: Flower2, badgeBg: '#8C9A84', coverImg: catFloralDecorImg },
  },
  {
    match: /decor|mobiliario|ambient/i,
    visual: { icon: Sparkles, badgeBg: '#98A491', coverImg: catFloralDecorImg },
  },
  {
    match: /planner|coordin/i,
    visual: { icon: ClipboardCheck, badgeBg: '#B28D97', coverImg: catVenueCateringImg },
  },
  {
    match: /vestuario|novia|novio|maquillaje|peinado|belleza/i,
    visual: { icon: HeartHandshake, badgeBg: '#CA9A95', coverImg: catBridalCakeImg },
  },
  {
    match: /pastel|torta|dulce|mesa/i,
    visual: { icon: CakeSlice, badgeBg: '#C9A890', coverImg: catBridalCakeImg },
  },
  {
    match: /papeler|invitac|recuerdo/i,
    visual: { icon: ScrollText, badgeBg: '#9E93A6', coverImg: catFloralDecorImg },
  },
  {
    match: /transport|movilidad|auto/i,
    visual: { icon: Car, badgeBg: '#8E9988', coverImg: heroWeddingImg },
  },
  {
    match: /maestro|ceremonia|oficiante/i,
    visual: { icon: Mic2, badgeBg: '#A99692', coverImg: heroWeddingImg },
  },
  {
    match: /regalo|lista/i,
    visual: { icon: Gift, badgeBg: '#BF9689', coverImg: catBridalCakeImg },
  },
];

const FALLBACK_COVERS = [
  catVenueCateringImg,
  catPhotoMusicImg,
  catFloralDecorImg,
  catBridalCakeImg,
];

const ROMANTIC_PALETTE = [
  '#BA8F88',
  '#A492B2',
  '#8C9A84',
  '#C4A18B',
  '#B28D97',
  '#98A491',
  '#C9A890',
  '#9E93A6',
];

export function getCategoryVisual(
  categoryId: string,
  categoryName: string,
  index = 0,
): CategoryVisual {
  const haystack = `${categoryId} ${categoryName}`;
  const found = CATEGORY_VISUALS.find((entry) => entry.match.test(haystack));
  if (found) return found.visual;
  return {
    icon: Package,
    badgeBg: ROMANTIC_PALETTE[index % ROMANTIC_PALETTE.length],
    coverImg: FALLBACK_COVERS[index % FALLBACK_COVERS.length],
  };
}

export function RomanticDivider({ className = 'mt-2.5' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="w-10 h-px bg-[#D7BEB6]" />
      <Heart className="w-3 h-3 text-[#BA8F88] fill-[#BA8F88]/30" strokeWidth={1.6} />
      <span className="w-10 h-px bg-[#D7BEB6]" />
    </div>
  );
}

export function ProviderCardImage({
  logoUrl,
  fallbackCover,
  alt,
}: {
  logoUrl: string;
  fallbackCover: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = !failed && logoUrl ? logoUrl : fallbackCover;

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
}

export function EditorialProviderStatus({ status }: { status: ProviderStatus }) {
  const map: Record<ProviderStatus, { label: string; cls: string }> = {
    active: { label: 'Activo', cls: 'text-[#4F6349]' },
    pending: { label: 'Pendiente', cls: 'text-[#9A6838]' },
    suspended: { label: 'Suspendido', cls: 'text-[#A1454A]' },
    inactive: { label: 'Inactivo', cls: 'text-[#7A6B67]' },
  };
  const cfg = map[status] || map.pending;
  return (
    <span className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function EditorialInvitationStatus({ status }: { status: InvitationStatus }) {
  const map: Record<InvitationStatus, { label: string; cls: string }> = {
    active: { label: 'Activo', cls: 'text-[#4F6349]' },
    exhausted: { label: 'Agotado', cls: 'text-[#9A6838]' },
    revoked: { label: 'Revocado', cls: 'text-[#A1454A]' },
    expired: { label: 'Caducado', cls: 'text-[#7A6B67]' },
  };
  const cfg = map[status] || map.active;
  return (
    <span className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function EditorialCopyButton({
  text,
  label = 'Copiar enlace',
  iconOnly = false,
}: {
  text: string;
  label?: string;
  iconOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Copiado' : label}
        title={copied ? 'Copiado' : label}
        className={ED_BTN_ICON}
      >
        {copied ? <Check className="w-3.5 h-3.5 text-[#6E7D66]" /> : <Copy className="w-3.5 h-3.5 text-[#9E6C65]" />}
      </button>
    );
  }

  return (
    <button type="button" onClick={handleCopy} className={`${ED_BTN} !px-3.5 !py-1.5 text-xs`}>
      {copied ? <Check className="w-3.5 h-3.5 text-[#6E7D66]" /> : <Copy className="w-3.5 h-3.5 text-[#9E6C65]" />}
      <span>{copied ? 'Copiado' : label}</span>
    </button>
  );
}

export function EditorialImageUploadField({
  label,
  value,
  onChange,
  hint = 'JPG, PNG o WebP (máx. 5 MB)',
  square = false,
}: {
  label: string;
  value: string;
  onChange: (newUrl: string) => void;
  hint?: string;
  square?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Formato inválido. Usa JPG, PNG o WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen supera el límite de 5 MB.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setUploading(true);
    try {
      const savedUrl = await directoryApi.uploadImage(file);
      onChange(savedUrl);
    } catch (err: any) {
      setError(err?.message || 'Error al subir la imagen.');
      setLocalPreview(null);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const displaySrc = localPreview || value;

  return (
    <div>
      <label className={ED_LABEL}>{label}</label>
      <div className={`${ED_INSET} p-3.5 flex flex-col sm:flex-row items-center gap-3.5`}>
        <div
          className={`${
            square ? 'w-20 h-20' : 'w-24 h-18'
          } shrink-0 rounded-xl bg-[#FFFDFB] border border-[#E5D5CE] overflow-hidden flex items-center justify-center`}
        >
          {displaySrc ? (
            <img src={displaySrc} alt={label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-6 h-6 text-[#BA8F88]" />
          )}
        </div>

        <div className="flex-1 text-center sm:text-left">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFile}
          />
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className={`${ED_BTN} !px-3.5 !py-1.5 text-xs`}
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9E6C65]" /> : <Upload className="w-3.5 h-3.5 text-[#9E6C65]" />}
              <span>{uploading ? 'Subiendo...' : displaySrc ? 'Cambiar imagen' : 'Subir imagen'}</span>
            </button>
            {displaySrc && !uploading && (
              <button
                type="button"
                onClick={() => {
                  setLocalPreview(null);
                  onChange('');
                }}
                aria-label="Quitar imagen"
                title="Quitar imagen"
                className={`${ED_BTN_ICON} text-[#A1454A] hover:bg-rose-50`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <p className="text-[11px] text-[#6E5E5B] mt-1.5">{hint}</p>
          {error && <p className="text-xs text-[#A1454A] font-medium mt-1">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export function EditorialConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B302F]/55 backdrop-blur-xs p-3 sm:p-4">
      <div className={`${ED_CARD} max-w-md w-full p-5 sm:p-7`}>
        <h3
          className="text-2xl font-semibold text-[#3A2E2C]"
          style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
        >
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-[#524441] mt-2 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 mt-5">
          <button type="button" disabled={busy} onClick={onCancel} className={ED_BTN}>
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`${ED_BTN_PRIMARY} ${danger ? '!bg-[#A1454A] hover:!bg-[#8B353A]' : ''}`}
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
