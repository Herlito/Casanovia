import React, { useEffect, useRef, useState } from 'react';
import { useEditorStore, TemplateItem } from '../store/useEditorStore';
import { normalizeCanvasDocument, getUniqueTemplateName, normalizeImageUrl } from '../lib/canvasElementUtils';
import { RESTORED_MASTER_TEMPLATES } from '../data/masterTemplates';
import { saveTemplateToHosting } from '../../services/hostingStorage';
import {
  resolveTemplateDocument,
  resolveTemplateThumbnail,
  resolveTemplatePreviewSlice,
  releaseTemplateThumbnailsFromMemory,
  TemplatePreviewSlice
} from '../lib/templateStorageLazy';
import { getPanelUiState, setPanelUiState } from '../lib/panelStateCache';
import {
  Download,
  Upload,
  Plus,
  Edit3,
  Copy,
  Trash2,
  Check,
  FileCode2,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface TemplatesPanelProps {
  searchQuery?: string;
  cacheKey?: string;
}

const TemplateCoverMiniPreview: React.FC<{ slice: TemplatePreviewSlice; name: string }> = ({ slice, name }) => {
  const cw = Math.max(120, Number(slice.canvas?.width) || 720);
  const ch = Math.min(Math.max(120, Number(slice.canvas?.height) || 980), Math.round(cw * 1.48));
  const boxSize = 112;
  const scale = Math.min((boxSize - 8) / cw, (boxSize - 8) / ch);
  const pageW = Math.round(cw * scale);
  const pageH = Math.round(ch * scale);
  const bg = slice.canvas?.backgroundColor || '#FFFFFF';
  const themePrimary = slice.theme?.palette?.primary || '#6A2534';

  return (
    <div
      className="relative overflow-hidden rounded-sm shadow-sm border border-slate-200/90 pointer-events-none shrink-0"
      style={{
        width: `${pageW}px`,
        height: `${pageH}px`,
        backgroundColor: bg
      }}
      aria-label={name}
    >
      {slice.elements.map((el) => {
        const tr = el.transform || { x: 0, y: 0, width: 100, height: 40, rotation: 0 };
        const left = (Number(tr.x) || 0) * scale;
        const top = (Number(tr.y) || 0) * scale;
        const width = Math.max(2, (Number(tr.width) || 100) * scale);
        const height = Math.max(2, (Number(tr.height) || 40) * scale);
        const style = el.style || {};
        const content = el.content || {};
        const opacity = typeof style.opacity === 'number' ? Math.max(0, Math.min(1, style.opacity)) : 1;
        const rotation = Number(tr.rotation) || 0;

        if (el.type === 'image' || el.type === 'image-frame') {
          const rawSrc =
            el.type === 'image-frame'
              ? content.imageSrc || content.src || ''
              : content.src || content.url || content.originalSrc || '';
          const src = normalizeImageUrl(rawSrc);
          if (!src) return null;
          const borderRadius =
            el.type === 'image-frame' && (content.shapeVariant === 'circle' || content.shapeVariant === 'oval')
              ? '9999px'
              : style.borderRadius
              ? `${Math.round(style.borderRadius * scale)}px`
              : undefined;
          return (
            <img
              key={el.id}
              src={src}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute pointer-events-none"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                width: `${width}px`,
                height: `${height}px`,
                objectFit: (style.objectFit as any) || 'cover',
                opacity,
                borderRadius,
                transform: rotation ? `rotate(${rotation}deg)` : undefined,
                transformOrigin: 'top left'
              }}
            />
          );
        }

        if (el.type === 'text') {
          const rawText = String(content.text || '').trim();
          if (!rawText) return null;
          const fontSize = Math.max(4, (Number(style.fontSize) || 24) * scale);
          return (
            <div
              key={el.id}
              className="absolute overflow-hidden leading-tight whitespace-pre-wrap break-words pointer-events-none"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                width: `${width}px`,
                maxHeight: `${Math.max(height, fontSize * 3.5)}px`,
                fontSize: `${fontSize}px`,
                fontFamily: style.fontFamily || 'serif',
                fontWeight: style.fontWeight || 'normal',
                fontStyle: style.fontStyle || 'normal',
                textTransform: (style.textTransform as any) || 'none',
                color: style.fill || style.color || '#1E293B',
                textAlign: (style.align as any) || 'center',
                opacity,
                transform: rotation ? `rotate(${rotation}deg)` : undefined,
                transformOrigin: 'top left'
              }}
            >
              {rawText}
            </div>
          );
        }

        if (el.type === 'svg-shape') {
          const variant = style.variant || 'rectangle';
          const isCircle = variant === 'circle' || variant === 'oval' || variant === 'ovalo';
          const isLine = variant === 'line';
          const shapeFill = isLine
            ? style.stroke || style.fill || '#475569'
            : style.fill === 'transparent'
            ? 'transparent'
            : style.fill || themePrimary;
          return (
            <div
              key={el.id}
              className="absolute pointer-events-none"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                width: `${width}px`,
                height: `${isLine ? Math.max(1, height) : height}px`,
                backgroundColor: shapeFill,
                borderRadius: isCircle ? '9999px' : style.borderRadius ? `${style.borderRadius * scale}px` : undefined,
                border:
                  !isLine && style.stroke && style.stroke !== 'transparent'
                    ? `1px solid ${style.stroke}`
                    : undefined,
                opacity,
                transform: rotation ? `rotate(${rotation}deg)` : undefined,
                transformOrigin: 'top left'
              }}
            />
          );
        }

        if (
          el.type === 'audio-player' ||
          el.type === 'interactive-button' ||
          el.type === 'countdown-widget' ||
          el.type === 'event-ceremony-card' ||
          el.type === 'event-reception-card' ||
          el.type === 'dress-code-card' ||
          el.type === 'wishes-wall-card' ||
          el.type === 'couple-quote-contacts-card'
        ) {
          return (
            <div
              key={el.id}
              className="absolute pointer-events-none border border-slate-300/70"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                width: `${width}px`,
                height: `${height}px`,
                backgroundColor:
                  style.backgroundColor ||
                  style.fill ||
                  (el.type === 'interactive-button' ? themePrimary : '#FFFFFF'),
                borderRadius: `${Math.max(2, (style.borderRadius ?? 12) * scale)}px`,
                opacity
              }}
            />
          );
        }

        return null;
      })}
    </div>
  );
};

const LazyTemplateThumbnail: React.FC<{
  tpl: TemplateItem;
  templatesLoaded: boolean;
  onClick: () => void;
}> = ({ tpl, templatesLoaded, onClick }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(tpl.thumbnail || null);
  const [previewSlice, setPreviewSlice] = useState<TemplatePreviewSlice | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (tpl.thumbnail) {
      setThumbUrl(tpl.thumbnail);
    }
  }, [tpl.thumbnail]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible || thumbUrl) return;
    let cancelled = false;

    const loadVisual = async () => {
      const resolvedThumb = await resolveTemplateThumbnail(tpl.id);
      if (cancelled) return;
      if (resolvedThumb) {
        setThumbUrl(resolvedThumb);
        return;
      }

      const slice = await resolveTemplatePreviewSlice(tpl.id, tpl.document);
      if (!cancelled && slice) {
        setPreviewSlice(slice);
      }
    };

    loadVisual().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isVisible, thumbUrl, tpl.id, tpl.hasThumbnail, tpl.document, templatesLoaded]);

  return (
    <div
      ref={boxRef}
      onClick={onClick}
      className="w-full aspect-square my-1.5 rounded-lg bg-slate-50 border border-slate-200/80 p-0.5 flex flex-col items-center justify-center overflow-hidden cursor-pointer hover:border-slate-300 transition-colors"
      title="Cargar plantilla en el lienzo"
    >
      {thumbUrl ? (
        <img
          src={thumbUrl}
          alt={tpl.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top rounded-md pointer-events-none"
        />
      ) : previewSlice ? (
        <TemplateCoverMiniPreview slice={previewSlice} name={tpl.name} />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-1 gap-1">
          <FileCode2 className="w-5 h-5 text-slate-400" />
          <span className="text-[10px] text-slate-400 font-medium line-clamp-2">
            {tpl.name}
          </span>
        </div>
      )}
    </div>
  );
};

export const TemplatesPanel: React.FC<TemplatesPanelProps> = ({
  searchQuery = '',
  cacheKey = 'templates-panel'
}) => {
  const templates = useEditorStore((state) => state.templates);
  const templatesLoaded = useEditorStore((state) => state.templatesLoaded);
  const isLoadingTemplates = useEditorStore((state) => state.isLoadingTemplates);
  const ensureTemplatesLoaded = useEditorStore((state) => state.ensureTemplatesLoaded);
  const loadTemplates = useEditorStore((state) => state.loadTemplates);
  const loadTemplateToCanvas = useEditorStore((state) => state.loadTemplateToCanvas);
  const duplicateTemplate = useEditorStore((state) => state.duplicateTemplate);
  const deleteTemplate = useEditorStore((state) => state.deleteTemplate);
  const openSaveModal = useEditorStore((state) => state.openSaveModal);
  const initializeDocument = useEditorStore((state) => state.initializeDocument);
  const saveTemplate = useEditorStore((state) => state.saveTemplate);
  const currentTemplateId = useEditorStore((state) => state.currentTemplateId);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Lazy-hydrate full template list only when TemplatesPanel is opened,
  // and release temporary thumbnails when panel unmounts.
  useEffect(() => {
    ensureTemplatesLoaded().catch(() => {});

    const container = scrollContainerRef.current;
    const saved = getPanelUiState(cacheKey);
    if (container && typeof saved.scrollTop === 'number') {
      container.scrollTop = saved.scrollTop;
    }

    return () => {
      if (scrollContainerRef.current) {
        setPanelUiState(cacheKey, { scrollTop: scrollContainerRef.current.scrollTop });
      }
      releaseTemplateThumbnailsFromMemory();
    };
  }, [ensureTemplatesLoaded, cacheKey]);

  const showStatus = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  // 1. Export Individual Template as JSON file (resolves full document lazily on demand)
  const handleExportSingleTemplate = async (tpl: TemplateItem) => {
    try {
      const fullDoc = await resolveTemplateDocument(tpl.id, tpl.document);
      if (!fullDoc) {
        showStatus('No se pudo cargar el contenido de la plantilla.', 'error');
        return;
      }

      const templateTitle = tpl.name || 'plantilla_weddingcraft';
      const cleanTitle = templateTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const fileName = `${cleanTitle}_${Date.now()}.json`;

      const jsonPayload = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        templateName: tpl.name,
        template: { ...tpl, document: fullDoc },
        document: fullDoc
      };

      const jsonString = JSON.stringify(jsonPayload, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showStatus(`¡Plantilla "${tpl.name}" exportada en JSON exitosamente!`);
    } catch (err) {
      console.error('Error al exportar plantilla:', err);
      showStatus('Ocurrió un error al exportar la plantilla.', 'error');
    }
  };

  // 2. Import Design or Templates from JSON file
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onerror = (error) => {
      console.error('Error en FileReader:', error);
      showStatus('Error al leer el archivo. El archivo podría estar corrupto.', 'error');
    };

    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        if (!content) throw new Error('Archivo vacío');

        const parsed = JSON.parse(content);
        const importedDocument = parsed.document || parsed.template?.document || parsed;

        if (importedDocument && (importedDocument.pages || importedDocument.canvas || importedDocument.id)) {
          const normalizedDoc = normalizeCanvasDocument(importedDocument);
          initializeDocument(normalizedDoc);

          const rawName = parsed.templateName || parsed.name || normalizedDoc.metadata?.title || file.name.replace(/\.json$/i, '') || 'Diseño Importado';
          const savedRes = await saveTemplate(rawName, false);

          showStatus(`¡Diseño "${savedRes.name}" importado y guardado con éxito!`);
        } else if (Array.isArray(parsed) || Array.isArray(parsed.templates)) {
          const importedList = Array.isArray(parsed) ? parsed : parsed.templates;
          const validList = importedList.filter((t: any) => t && t.id && t.document);

          if (validList.length > 0) {
            const map = new Map<string, TemplateItem>();
            templates.forEach(t => map.set(t.id, t));

            const existingNames = [
              ...templates.map(t => t.name),
              ...RESTORED_MASTER_TEMPLATES.map(t => t.name)
            ];

            for (const item of validList) {
              const normDoc = normalizeCanvasDocument(item.document);
              const rawName = item.name || item.templateName || normDoc.metadata?.title || 'Plantilla Importada';
              const uniqueName = getUniqueTemplateName(rawName, existingNames);
              existingNames.push(uniqueName);

              const cleanId = map.has(String(item.id))
                ? Date.now().toString() + Math.random().toString(36).substring(2, 6)
                : String(item.id);

              const cleanItem: TemplateItem = {
                id: cleanId,
                name: uniqueName,
                document: normDoc,
                author: item.author || 'Importado',
                thumbnail: item.thumbnail || '',
                createdAt: item.createdAt || Date.now(),
                updatedAt: Date.now()
              };

              map.set(cleanItem.id, cleanItem);
              try {
                await saveTemplateToHosting(cleanItem);
              } catch {}
            }

            const mergedTemplates = Array.from(map.values());
            loadTemplates(mergedTemplates);

            if (validList[0]?.document) {
              initializeDocument(normalizeCanvasDocument(validList[0].document));
            }

            showStatus(`¡Se importaron ${validList.length} plantilla(s) con nombres únicos!`);
          } else {
            showStatus('El archivo JSON no contiene plantillas válidas.', 'error');
          }
        } else {
          showStatus('El archivo no posee un formato reconocido de WeddingCraft.', 'error');
        }
      } catch (err) {
        console.error('Error al importar JSON:', err);
        showStatus('Error al leer el archivo JSON. Verifica la validez del archivo.', 'error');
      } finally {
        if (e.target) e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const formatTemplateDate = (timestamp?: number) => {
    if (!timestamp) return 'Reciente';
    const date = new Date(timestamp);
    const day = date.getDate();
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTemplates = normalizedQuery
    ? templates.filter((tpl) => tpl.name.toLowerCase().includes(normalizedQuery))
    : templates;

  return (
    <div
      ref={scrollContainerRef}
      onScroll={(e) => setPanelUiState(cacheKey, { scrollTop: e.currentTarget.scrollTop })}
      className="h-full flex flex-col p-3 overflow-y-auto space-y-3 select-none wc-thin-scroll bg-white"
    >
      {/* Hidden File Input for JSON import */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".json,application/json"
        onChange={handleImportJSON}
        className="hidden"
      />

      {/* Status Alert Banner */}
      {statusMsg && (
        <div
          className={`p-2.5 rounded-xl flex items-center gap-2 text-xs font-semibold ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="flex-1">{statusMsg.text}</span>
        </div>
      )}

      {/* PLANTILLAS List Section Header */}
      <div className="flex items-center justify-between pt-0.5">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider tabular-nums flex items-center gap-1.5">
          <span>
            {filteredTemplates.length} {filteredTemplates.length === 1 ? 'plantilla' : 'plantillas'}
          </span>
          {isLoadingTemplates && <Loader2 className="w-3 h-3 animate-spin text-[#6A2534]" />}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
            title="Importar plantilla desde archivo JSON"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => openSaveModal('prompt')}
            className="px-2.5 py-1.5 rounded-lg bg-[#6A2534] hover:bg-[#551C28] wc-cta-primary text-white text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            title="Guardar el diseño activo como una nueva plantilla"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Guardar Actual</span>
          </button>
        </div>
      </div>

      {/* Templates List Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="text-center py-8 px-3 text-xs text-slate-500">
          {isLoadingTemplates
            ? 'Cargando plantillas...'
            : `No se encontraron plantillas que coincidan con "${searchQuery}".`}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 pb-6">
          {filteredTemplates.map((tpl) => {
            const isActive = currentTemplateId === tpl.id;

            return (
              <div
                key={tpl.id}
                className={`bg-white p-2 rounded-xl border transition-all flex flex-col justify-between relative group ${
                  isActive
                    ? 'border-[#6A2534] ring-1 ring-[#6A2534]/20 bg-[#F5EFF1]/25'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {isActive && (
                  <div className="absolute top-2 right-2 z-10 px-1.5 py-0.5 rounded bg-[#6A2534] text-white text-[9px] font-bold">
                    Activa
                  </div>
                )}

                <div>
                  <h4 className="text-[11px] font-bold text-slate-900 truncate pr-8" title={tpl.name}>
                    {tpl.name}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {formatTemplateDate(tpl.updatedAt || tpl.createdAt)}
                  </p>
                </div>

                <LazyTemplateThumbnail
                  tpl={tpl}
                  templatesLoaded={templatesLoaded}
                  onClick={() => loadTemplateToCanvas(tpl)}
                />

                <div className="flex items-center gap-1 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => loadTemplateToCanvas(tpl)}
                    className="flex-1 py-1 rounded-md bg-slate-50 hover:bg-slate-100 text-blue-600 hover:text-blue-800 border border-slate-200 transition-colors cursor-pointer flex items-center justify-center"
                    title="Editar en el lienzo"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportSingleTemplate(tpl)}
                    className="flex-1 py-1 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer flex items-center justify-center"
                    title="Exportar plantilla individual como JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => duplicateTemplate(tpl.id)}
                    className="flex-1 py-1 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer flex items-center justify-center"
                    title="Duplicar plantilla"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`¿Estás seguro de eliminar la plantilla "${tpl.name}"?`)) {
                        deleteTemplate(tpl.id);
                      }
                    }}
                    className="flex-1 py-1 rounded-md bg-slate-50 hover:bg-rose-50 text-rose-500 hover:text-rose-700 border border-slate-200 transition-colors cursor-pointer flex items-center justify-center"
                    title="Eliminar plantilla"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
