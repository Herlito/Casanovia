import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { directoryApi } from '../api/directoryApi';
import type { ProviderStatus, InvitationStatus } from '../types';

export const NEU_CANVAS = 'bg-[#EBEBEB]';
export const NEU_CARD =
  'bg-[#EBEBEB] rounded-3xl shadow-[10px_10px_20px_#d1d1d1,-10px_-10px_20px_#ffffff]';
export const NEU_CARD_SM =
  'bg-[#EBEBEB] rounded-2xl shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff]';
export const NEU_INSET =
  'bg-[#EBEBEB] rounded-2xl shadow-[inset_5px_5px_10px_#d1d1d1,inset_-5px_-5px_10px_#ffffff]';
export const NEU_LABEL =
  'block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5';
export const NEU_INPUT =
  'w-full bg-[#EBEBEB] text-gray-900 placeholder:text-gray-400 rounded-2xl px-4 py-3 text-sm shadow-[inset_5px_5px_10px_#d1d1d1,inset_-5px_-5px_10px_#ffffff] focus:outline-none focus:shadow-[inset_6px_6px_12px_#c8c8c8,inset_-6px_-6px_12px_#ffffff] transition-all';
export const NEU_BTN =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap bg-[#EBEBEB] text-gray-900 font-semibold text-sm rounded-2xl px-4 py-2.5 shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] hover:shadow-[8px_8px_16px_#c8c8c8,-8px_-8px_16px_#ffffff] active:shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
export const NEU_BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap bg-gray-900 text-white font-semibold text-sm rounded-2xl px-5 py-2.5 shadow-[6px_6px_12px_#c8c8c8,-6px_-6px_12px_#ffffff] hover:bg-gray-800 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export function ProviderStatusLabel({ status }: { status: ProviderStatus }) {
  const map: Record<ProviderStatus, { label: string; cls: string }> = {
    active: { label: 'Activo', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    pending: { label: 'Pendiente', cls: 'text-amber-700 bg-amber-50 border-amber-200' },
    suspended: { label: 'Suspendido', cls: 'text-rose-700 bg-rose-50 border-rose-200' },
    inactive: { label: 'Inactivo', cls: 'text-gray-600 bg-gray-100 border-gray-300' },
  };
  const cfg = map[status] || map.pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function InvitationStatusLabel({ status }: { status: InvitationStatus }) {
  const map: Record<InvitationStatus, { label: string; cls: string }> = {
    active: { label: 'Activo', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    exhausted: { label: 'Agotado', cls: 'text-amber-700 bg-amber-50 border-amber-200' },
    revoked: { label: 'Revocado', cls: 'text-rose-700 bg-rose-50 border-rose-200' },
    expired: { label: 'Caducado', cls: 'text-gray-600 bg-gray-100 border-gray-300' },
  };
  const cfg = map[status] || map.active;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function CopyButton({ text, label = 'Copiar enlace' }: { text: string; label?: string }) {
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

  return (
    <button type="button" onClick={handleCopy} className={`${NEU_BTN} text-xs px-3 py-2`}>
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-600" />}
      <span>{copied ? 'Copiado' : label}</span>
    </button>
  );
}

export function ImageUploadField({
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
      <label className={NEU_LABEL}>{label}</label>
      <div className={`${NEU_INSET} p-4 flex flex-col sm:flex-row items-center gap-4`}>
        <div
          className={`${
            square ? 'w-24 h-24' : 'w-28 h-20'
          } shrink-0 rounded-2xl bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] overflow-hidden flex items-center justify-center border border-white/60`}
        >
          {displaySrc ? (
            <img src={displaySrc} alt={label} className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-7 h-7 text-gray-400" />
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
              className={`${NEU_BTN} text-xs px-3.5 py-2`}
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>{uploading ? 'Subiendo...' : displaySrc ? 'Cambiar imagen' : 'Subir imagen'}</span>
            </button>
            {displaySrc && !uploading && (
              <button
                type="button"
                onClick={() => {
                  setLocalPreview(null);
                  onChange('');
                }}
                className={`${NEU_BTN} text-xs px-3 py-2 text-rose-600`}
              >
                <X className="w-3.5 h-3.5" />
                <span>Quitar</span>
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-2">{hint}</p>
          {error && <p className="text-xs text-rose-600 font-medium mt-1">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export function ConfirmModal({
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className={`${NEU_CARD} max-w-md w-full p-6 sm:p-7`}>
        <h3 className="text-xl font-bold text-gray-900" style={{ fontFamily: "'Playfair Display', serif" }}>
          {title}
        </h3>
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-3 mt-6">
          <button type="button" disabled={busy} onClick={onCancel} className={NEU_BTN}>
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`${NEU_BTN_PRIMARY} ${danger ? '!bg-rose-600 hover:!bg-rose-700' : ''}`}
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function formatPackagePrice(price: number | null | undefined, currency = 'PEN'): string {
  if (price === null || price === undefined || Number.isNaN(Number(price))) {
    return 'Consultar precio';
  }
  const symbolMap: Record<string, string> = {
    PEN: 'S/',
    USD: 'US$',
    EUR: '€',
    MXN: 'MX$',
    COP: 'COP$',
    CLP: 'CLP$',
  };
  const sym = symbolMap[currency] || currency;
  return `${sym} ${Number(price).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
