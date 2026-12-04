import React, { useEffect, useId, useRef, useState } from 'react';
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
  Globe,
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

export function SocialNetworkIcon({
  name,
  url = '',
  className = 'w-4 h-4',
}: {
  name: string;
  url?: string;
  className?: string;
}) {
  const igGradId = useId();
  const haystack = `${name} ${url}`.toLowerCase();

  // Instagram
  if (/instagram|instagr\.am/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id={igGradId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F58529" />
            <stop offset="50%" stopColor="#DD2A7B" />
            <stop offset="100%" stopColor="#8134AF" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5.5" fill={`url(#${igGradId})`} />
        <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.4" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
        <circle cx="12" cy="12" r="2.75" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
        <circle cx="15.7" cy="8.3" r="0.95" fill="#FFFFFF" />
      </svg>
    );
  }

  // Facebook
  if (/facebook|fb\.com|fb\.watch/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#1877F2" />
        <path
          d="M14.7 12.9l.45-2.9h-2.78V8.12c0-.79.39-1.56 1.63-1.56h1.26V4.09s-1.14-.2-2.24-.2c-2.28 0-3.78 1.38-3.78 3.89v2.22H6.7v2.9h2.54v7.02a10.2 10.2 0 003.13 0V12.9h2.33z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // TikTok
  if (/tiktok|vm\.tiktok/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#111111" />
        <path
          d="M15.4 6.2c.68.78 1.57 1.27 2.58 1.37v2.36a6.1 6.1 0 01-2.58-.64v4.13a4.35 4.35 0 11-3.75-4.3v2.4a1.98 1.98 0 101.4 1.9V5.8h2.35v.4z"
          fill="#25F4EE"
          transform="translate(-0.45 -0.35)"
        />
        <path
          d="M15.4 6.2c.68.78 1.57 1.27 2.58 1.37v2.36a6.1 6.1 0 01-2.58-.64v4.13a4.35 4.35 0 11-3.75-4.3v2.4a1.98 1.98 0 101.4 1.9V5.8h2.35v.4z"
          fill="#FE2C55"
          transform="translate(0.4 0.3)"
        />
        <path
          d="M15.4 6.2c.68.78 1.57 1.27 2.58 1.37v2.36a6.1 6.1 0 01-2.58-.64v4.13a4.35 4.35 0 11-3.75-4.3v2.4a1.98 1.98 0 101.4 1.9V5.8h2.35v.4z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // YouTube
  if (/youtube|youtu\.be/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000" />
        <path d="M10 9.1l5.6 2.9-5.6 2.9V9.1z" fill="#FFFFFF" />
      </svg>
    );
  }

  // Pinterest
  if (/pinterest|pin\.it/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#E60023" />
        <path
          d="M12.2 6.2c-3.15 0-4.95 2.08-4.95 4.35 0 1.05.56 2.36 1.46 2.78.14.06.21.03.24-.09l.25-1c.02-.09.01-.17-.07-.27-.29-.36-.52-1.01-.52-1.62 0-1.57 1.19-3.09 3.22-3.09 1.75 0 2.98 1.18 2.98 2.86 0 1.9-.97 3.22-2.22 3.22-.7 0-1.22-.58-1.05-1.29.2-.84.59-1.75.59-2.36 0-.54-.29-1-.89-1-.71 0-1.28.73-1.28 1.72 0 .63.21 1.05.21 1.05l-.85 3.6c-.25 1.06-.04 2.36-.02 2.49.01.07.1.09.14.03.06-.08.8-1.01 1.05-1.93.07-.26.4-1.54.4-1.54.21.4.82.74 1.47.74 1.93 0 3.31-1.77 3.31-4.13 0-2.18-1.85-3.83-4.38-3.83z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // WhatsApp
  if (/whatsapp|wa\.me/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#25D366" />
        <path
          d="M16.9 14.35c-.26-.13-1.52-.75-1.76-.84-.23-.08-.4-.13-.57.13-.17.26-.66.84-.81 1.01-.15.17-.3.2-.56.07-.26-.13-1.09-.4-2.08-1.28-.77-.69-1.29-1.54-1.44-1.8-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.45.13-.15.17-.26.26-.43.08-.17.04-.33-.02-.45-.07-.13-.57-1.39-.79-1.9-.2-.5-.42-.43-.57-.44h-.49c-.17 0-.45.06-.68.32-.23.26-.9.88-.9 2.14 0 1.26.92 2.48 1.05 2.65.13.17 1.81 2.77 4.38 3.88.61.26 1.09.42 1.46.54.61.2 1.17.17 1.61.1.49-.07 1.52-.62 1.73-1.22.22-.6.22-1.11.15-1.22-.06-.11-.23-.17-.49-.3z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // LinkedIn
  if (/linkedin/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
        <circle cx="7.4" cy="7.6" r="1.35" fill="#FFFFFF" />
        <rect x="6.2" y="10.2" width="2.4" height="7.6" rx="0.4" fill="#FFFFFF" />
        <path
          d="M10.8 10.2h2.3v1.04h.03c.32-.61 1.11-1.25 2.28-1.25 2.44 0 2.89 1.61 2.89 3.7v4.11h-2.4v-3.65c0-.87-.02-1.99-1.21-1.99-1.22 0-1.4.95-1.4 1.93v3.71h-2.49V10.2z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // X / Twitter
  if (/(^|\s|\/)x(\s|$)|twitter|x\.com/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#14171A" />
        <path
          d="M13.3 10.9L17.9 5.6h-1.1l-4 4.6-3.2-4.6H5.9l4.8 7-4.8 5.6h1.1l4.2-4.9 3.4 4.9h3.7l-5-7.3zm-1.5 1.7l-.5-.7-3.9-5.5h1.7l3.1 4.4.5.7 4 5.8h-1.7l-3.2-4.7z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Threads
  if (/threads/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#181818" />
        <path
          d="M15.8 11.4c-.2-.9-.9-1.6-2.1-1.8-.9-.2-1.9.1-2.5.7l1 .9c.4-.3.9-.5 1.4-.4.6.1.9.5 1 1-.9-.1-1.9 0-2.7.5-.9.5-1.4 1.4-1.2 2.4.2 1 1 1.7 2.1 1.8.9.1 1.7-.2 2.2-.8.3-.4.5-.9.6-1.5.5.3.8.8.8 1.5 0 1.4-1.2 2.5-3.1 2.5-2.1 0-3.7-1.6-3.7-4.1 0-2.6 1.7-4.4 4.1-4.4 1.5 0 2.7.6 3.3 1.7l1.2-.7C17.4 7.7 15.8 6.8 13.8 6.8 10.5 6.8 8 9.4 8 13.1c0 3.5 2.4 5.9 5.8 5.9 2.9 0 4.8-1.7 4.8-4.2 0-1.6-.9-2.8-2.8-3.4zm-2.3 3.4c-.5 0-1-.3-1.1-.7-.1-.5.2-.9.8-1.2.4-.2 1-.2 1.6-.1-.1 1.3-.6 2-1.3 2z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Vimeo
  if (/vimeo/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#1AB7EA" />
        <path
          d="M17.8 9.2c-.1 1.8-1.4 4.3-3.8 7.5-1.1 1.5-2.1 2.2-2.9 2.2-.5 0-1-.5-1.3-1.4l-.7-2.6c-.3-.9-.6-1.4-1-1.4-.1 0-.4.2-.9.6l-.5-.7c.6-.5 1.1-1 1.7-1.5.7-.6 1.3-.9 1.6-.9.9-.1 1.4.5 1.6 1.7.2 1.3.4 2.1.5 2.4.3 1.2.6 1.8 1 1.8.3 0 .7-.4 1.3-1.3.5-.9.8-1.5.9-2 .1-.7-.2-1.1-.9-1.1-.3 0-.6.1-1 .2.6-2 1.9-3 3.7-2.9 1.3.1 1.9.9 1.7 2.4z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Spotify
  if (/spotify/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#1DB954" />
        <path
          d="M7.2 9.8c3.1-.9 6.7-.7 9.6.8M7.9 12.6c2.6-.7 5.6-.6 8 .7M8.5 15.2c2.1-.5 4.4-.4 6.4.6"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Behance
  if (/behance/.test(haystack)) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#1769FF" />
        <text x="12" y="15.3" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF" fontFamily="sans-serif">
          Bē
        </text>
      </svg>
    );
  }

  return <Globe className={`${className} text-[#9E6C65] shrink-0`} strokeWidth={1.6} />;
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
