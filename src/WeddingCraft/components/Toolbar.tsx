import React, { useEffect, useMemo, useState } from 'react';
import { useEditorStore, clearPublishedDesignsCache } from '../store/useEditorStore';
import { useWedding } from '../../context/WeddingContext';
import { downloadHTML } from '../lib/exportHTML';
import {
  Save,
  FilePlus,
  Download,
  Undo2,
  Redo2,
  BookmarkPlus,
  Check,
  Loader2,
  Globe,
  Heart,
  ChevronDown,
  Trash2,
  Link2,
  Eye,
  ArrowLeft,
  Cloud,
  CloudOff,
  AlertCircle
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { normalizeToCanonicalSlug } from '../../lib/slugUtils';

interface ToolbarProps {
  onClose?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ onClose }) => {
  const [isSavingDirect, setIsSavingDirect] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [justPublished, setJustPublished] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const { activeWedding, accessibleWeddings, selectWedding } = useWedding();

  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.history.past.length > 0);
  const canRedo = useEditorStore((s) => s.history.future.length > 0);
  const currentTemplateId = useEditorStore((s) => s.currentTemplateId);
  const currentTemplateName = useEditorStore((s) => s.currentTemplateName);
  const lastSavedHash = useEditorStore((s) => s.lastSavedHash);
  const docVersion = useEditorStore((s) => s.docVersion);
  const hasUnsavedChanges = useEditorStore((s) => s.hasUnsavedChanges);
  const openSaveModal = useEditorStore((s) => s.openSaveModal);
  const directSaveCurrentTemplate = useEditorStore((s) => s.directSaveCurrentTemplate);
  const publishDesign = useEditorStore((s) => s.publishDesign);
  const setPreviewModalOpen = useEditorStore((s) => s.setPreviewModalOpen);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Clear stale error message when document changes
  useEffect(() => {
    if (syncError) {
      setSyncError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docVersion]);

  const handleNewTemplate = () => {
    const store = useEditorStore.getState();
    const currentElements = store.document?.pages?.[0]?.elements || [];

    if (currentElements.length === 0) {
      store.setCurrentTemplate(null, null);
      store.setLastSavedHash(null);
      return;
    }

    const hasUnsaved = store.hasUnsavedChanges();

    if (hasUnsaved) {
      const shouldSave = window.confirm(
        'Hay cambios sin guardar en la plantilla actual.\n\n¿Deseas guardar los cambios antes de crear una nueva plantilla?\n\n• Aceptar: Guardar cambios\n• Cancelar: Descartar y limpiar lienzo'
      );

      if (shouldSave) {
        store.openSaveModal('prompt');
        return;
      }
    }

    store.initializeDocument({
      id: uuidv4(),
      parentEventId: store.eventData?.eventId || '',
      metadata: { createdAt: Date.now(), lastModified: Date.now(), version: '1.0.0' },
      canvas: {
        width: 375,
        height: 812,
        backgroundColor: store.document.theme?.palette?.background || '#FDFBF7'
      },
      theme: store.document.theme,
      pages: [{ id: 'cover', name: 'Portada', elements: [] }],
      assetReferences: []
    });
    store.setCurrentTemplate(null, null);
    store.setLastSavedHash(null);
  };

  const handleSaveDirect = async () => {
    const state = useEditorStore.getState();
    setIsSavingDirect(true);
    setSyncError(null);
    setJustSaved(false);
    try {
      let confirmed = false;

      if (state.eventData?.eventId) {
        const pubRes = await publishDesign();
        if (!pubRes.success) {
          throw new Error(pubRes.error || 'No se pudo confirmar el guardado en el servidor.');
        }
        confirmed = true;
      }

      if (currentTemplateId && currentTemplateName) {
        const tplRes = await directSaveCurrentTemplate();
        if (!tplRes?.success) {
          throw new Error('No se pudo guardar la plantilla actual.');
        }
        confirmed = true;
      } else if (!state.eventData?.eventId) {
        openSaveModal('save_as');
        setIsSavingDirect(false);
        return;
      }

      if (confirmed) {
        setJustSaved(true);
        setTimeout(() => setJustSaved(false), 2500);
      }
    } catch (err: any) {
      console.error('Error saving invitation:', err);
      setSyncError(err?.message || 'Error al guardar en el servidor');
    } finally {
      setIsSavingDirect(false);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    setSyncError(null);
    setJustPublished(false);
    try {
      const res = await publishDesign();
      if (res.success) {
        setJustPublished(true);
        setTimeout(() => setJustPublished(false), 3000);
      } else {
        setSyncError(res.error || 'No se pudo confirmar la publicación');
      }
    } catch (err: any) {
      setSyncError(err?.message || 'Error de conexión al publicar');
    } finally {
      setIsPublishing(false);
    }
  };

  const dirty = useMemo(() => hasUnsavedChanges(), [docVersion, lastSavedHash, hasUnsavedChanges]);
  const isConfirmedSaved = lastSavedHash !== null && !dirty;

  const renderStatusAndSync = () => {
    if (isSavingDirect || isPublishing) {
      return (
        <div className="flex items-center gap-2 text-xs text-amber-700 font-medium whitespace-nowrap">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>{isPublishing ? 'Publicando...' : 'Guardando...'}</span>
        </div>
      );
    }

    if (syncError) {
      return (
        <div
          className="flex items-center gap-1.5 text-xs text-rose-700 font-medium whitespace-nowrap"
          title={syncError}
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden xl:inline">Error al guardar</span>
        </div>
      );
    }

    if (!isOnline) {
      return (
        <div
          className="flex items-center gap-1.5 text-xs text-amber-700 font-medium whitespace-nowrap"
          title="Sin conexión a internet. Los cambios requieren conexión para sincronizarse."
        >
          <CloudOff className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden xl:inline">Sin conexión</span>
        </div>
      );
    }

    if (isConfirmedSaved) {
      return (
        <div
          className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium whitespace-nowrap"
          title="Cambios guardados y sincronizados con Casanovia"
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden md:inline">Guardado</span>
          <span className="hidden xl:inline text-slate-300" aria-hidden="true">·</span>
          <Cloud className="hidden xl:inline w-3.5 h-3.5 shrink-0 text-emerald-600" />
          <span className="hidden xl:inline text-slate-600">Sincronizado</span>
        </div>
      );
    }

    return (
      <div
        className="flex items-center gap-1.5 text-xs text-slate-500 font-medium whitespace-nowrap"
        title={
          lastSavedHash === null
            ? 'Documento cargado; guarda o publica para confirmar sincronización'
            : 'Hay cambios pendientes por guardar'
        }
      >
        <Cloud className="w-3.5 h-3.5 shrink-0 text-slate-400" />
        <span className="hidden md:inline">
          {dirty ? 'Cambios sin guardar' : 'Sin confirmar'}
        </span>
      </div>
    );
  };

  return (
    <header className="h-14 bg-white wc-surface border-b border-slate-200 px-3 lg:px-4 flex items-center justify-between gap-3 shrink-0 z-30 wc-toolbar select-none">
      {/* ZONA A - SECTOR IZQUIERDO: Identidad CASANOVIA, Proyecto y Retorno */}
      <div className="flex items-center gap-2.5 min-w-0">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Regresar al entorno principal de Casanovia"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Volver</span>
          </button>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <img
            src="/casanovia.svg"
            alt="Casanovia"
            className="h-6 w-auto object-contain select-none"
            referrerPolicy="no-referrer"
          />
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
          <span className="hidden sm:inline text-xs font-semibold tracking-tight text-slate-800 whitespace-nowrap">
            WeddingCraft Design
          </span>
        </div>

        {activeWedding && (
          <>
            <span className="hidden md:inline text-slate-300" aria-hidden="true">·</span>
            <div className="relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs min-w-0">
              <Heart className="w-3.5 h-3.5 text-[#6A2534] shrink-0" />
              <span
                className="text-xs font-semibold text-slate-800 truncate max-w-[110px] sm:max-w-[160px] lg:max-w-[200px]"
                title={activeWedding.coupleNames}
              >
                {activeWedding.coupleNames}
              </span>
              {accessibleWeddings && accessibleWeddings.length > 1 && (
                <>
                  <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                  <select
                    value={activeWedding.id}
                    onChange={(e) => selectWedding(e.target.value)}
                    className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                    title="Cambiar boda activa"
                  >
                    {accessibleWeddings.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.coupleNames}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </>
        )}

        {currentTemplateName && (
          <span
            className="hidden xl:inline-block text-xs text-slate-500 truncate max-w-[150px]"
            title={`Plantilla activa: ${currentTemplateName}`}
          >
            · {currentTemplateName}
          </span>
        )}
      </div>

      {/* ZONA A - SECTOR CENTRAL: Deshacer, Rehacer, Estado de Guardado y Sincronización */}
      <div className="flex items-center gap-2 lg:gap-3 shrink-0">
        <div className="flex items-center gap-1 border border-slate-200 rounded-lg p-0.5 bg-slate-50/70">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              !canUndo
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-700 hover:bg-white hover:text-slate-900'
            }`}
            title="Deshacer (Ctrl+Z)"
            aria-label="Deshacer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              !canRedo
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-700 hover:bg-white hover:text-slate-900'
            }`}
            title="Rehacer (Ctrl+Y)"
            aria-label="Rehacer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <div className="hidden sm:flex items-center pl-1">{renderStatusAndSync()}</div>
      </div>

      {/* ZONA A - SECTOR DERECHO: Acciones Globales */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Limpiar Caché */}
        <button
          type="button"
          onClick={async () => {
            const confirmed = window.confirm(
              '¿Limpiar TODA la caché de diseños publicados?\n\nEsto borrará:\n- Todos los diseños en localStorage\n- Todos los diseños en IndexedDB\n\nPodrás volver a publicar los diseños desde WeddingCraft.\n\n¿Continuar?'
            );
            if (confirmed) {
              setIsClearingCache(true);
              try {
                const result = await clearPublishedDesignsCache();
                if (result.success) {
                  alert(
                    `Caché limpiado:\n- ${result.clearedLocalStorage} entradas de localStorage\n- IndexedDB completamente limpiado`
                  );
                } else {
                  alert('Error al limpiar caché. Verifica la consola.');
                }
              } finally {
                setIsClearingCache(false);
              }
            }
          }}
          disabled={isClearingCache}
          className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-rose-700 transition-colors cursor-pointer disabled:opacity-50"
          title="Limpiar caché de diseños (localStorage + IndexedDB)"
          aria-label="Limpiar caché"
        >
          {isClearingCache ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
        </button>

        {/* Nueva Plantilla */}
        <button
          type="button"
          onClick={handleNewTemplate}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          title="Nueva Plantilla"
        >
          <FilePlus className="w-4 h-4 shrink-0" />
          <span className="hidden 2xl:inline">Nueva</span>
        </button>

        {/* Vista Previa */}
        <button
          type="button"
          onClick={() => setPreviewModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          title="Vista previa interactiva con animaciones"
        >
          <Eye className="w-4 h-4 shrink-0" />
          <span className="hidden lg:inline">Vista previa</span>
        </button>

        {/* Guardar Como */}
        <button
          type="button"
          onClick={() => openSaveModal('save_as')}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          title="Guardar como nueva plantilla"
        >
          <BookmarkPlus className="w-4 h-4 shrink-0" />
          <span className="hidden xl:inline">Guardar como</span>
        </button>

        {/* Guardar */}
        <button
          type="button"
          onClick={handleSaveDirect}
          disabled={isSavingDirect}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            justSaved
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
          }`}
          title={
            currentTemplateName
              ? `Guardar cambios en "${currentTemplateName}"`
              : 'Guardar invitación de boda'
          }
        >
          {isSavingDirect ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : justSaved ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <Save className="w-4 h-4 shrink-0" />
          )}
          <span className="hidden sm:inline">
            {isSavingDirect ? 'Guardando...' : justSaved ? 'Guardado' : 'Guardar'}
          </span>
        </button>

        {/* Copiar Link Invitación */}
        <button
          type="button"
          onClick={() => {
            const state = useEditorStore.getState();
            const rawId = state.eventData?.eventId || activeWedding?.id || 'default_wedding';
            const canonicalSlug = normalizeToCanonicalSlug(
              rawId,
              state.eventData || activeWedding
            );
            const linkToCopy = `https://www.casanovia.pe/?boda=${encodeURIComponent(canonicalSlug)}`;

            navigator.clipboard
              .writeText(linkToCopy)
              .then(() => {
                setIsLinkCopied(true);
                setTimeout(() => setIsLinkCopied(false), 3000);
              })
              .catch(() => {
                const input = window.document.createElement('input');
                input.value = linkToCopy;
                window.document.body.appendChild(input);
                input.select();
                window.document.execCommand('copy');
                window.document.body.removeChild(input);
                setIsLinkCopied(true);
                setTimeout(() => setIsLinkCopied(false), 3000);
              });
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            isLinkCopied
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900'
          }`}
          title="Copiar enlace público de la invitación"
        >
          {isLinkCopied ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <Link2 className="w-4 h-4 shrink-0" />
          )}
          <span className="hidden xl:inline">
            {isLinkCopied ? 'Link copiado' : 'Copiar link'}
          </span>
        </button>

        {/* Descargar HTML */}
        <button
          type="button"
          onClick={() => downloadHTML(useEditorStore.getState().document)}
          className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
          title="Descargar Diseño Web (HTML)"
          aria-label="Descargar Diseño Web"
        >
          <Download className="w-4 h-4" />
        </button>

        {/* Publicar (Acción Principal Destacada) */}
        <button
          type="button"
          onClick={handlePublish}
          disabled={isPublishing}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            justPublished
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'wc-cta-primary bg-[#6A2534] hover:bg-[#551C28] text-white border-[#6A2534]'
          }`}
          title="Publicar diseño para Web Invitados"
        >
          {isPublishing ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : justPublished ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <Globe className="w-4 h-4 shrink-0" />
          )}
          <span>
            {isPublishing ? 'Publicando...' : justPublished ? 'Publicado' : 'Publicar'}
          </span>
        </button>
      </div>
    </header>
  );
};
