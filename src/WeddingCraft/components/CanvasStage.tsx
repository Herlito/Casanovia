import React, { useEffect, useLayoutEffect, useRef, useState, useMemo } from 'react';
import { Stage, Layer, Transformer, Rect, Circle, Ellipse, RegularPolygon, Line, Group, Text as KonvaText, Image as KonvaImage, Shape as KonvaShape } from 'react-konva';
import { useEditorStore } from '../store/useEditorStore';
import { CanvasCountdown } from './CanvasCountdown';
import { CanvasInteractiveButton } from './CanvasInteractiveButton';
import { CanvasEventCard } from './CanvasEventCard';
import { CanvasDressCode } from './CanvasDressCode';
import { CanvasWishesWall } from './CanvasWishesWall';
import { CanvasCoupleContacts } from './CanvasCoupleContacts';
import { saveElementToLibrary } from '../lib/libraryService';
import { CanvasElement } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { detectHasTransparency } from '../lib/imageTransparency';
import { resolveClipboardRasterImage } from '../lib/clipboardImageUtils';
import { hexOrRgbToRgba } from '../lib/canvasShadowUtils';
import { formatSpanishDateLong } from '../../lib/dateUtils';
import { processAndOptimizeImage, uploadImageToCloudStorage } from '../../lib/storageUtils';
import { prepareSvgElementContent } from '../lib/svgUtils';

import { useEditorImage } from '../lib/imageMemoryManager';
import { buildAlignmentIndex, queryAlignmentSnap, AlignmentSpatialIndex } from '../lib/alignmentSpatialIndex';
import { DOMFallingPetals } from '../renderers/DOMFallingPetals';
import { clampFallingPetalsTransform } from '../lib/fallingPetalsEngine';
import { Copy, Lock, Unlock, Trash2, SlidersHorizontal, Pencil } from 'lucide-react';

export const getGradientProps = (style: any, w: number, h: number) => {
    if (!style.gradientEnabled) return {};
    const colors = style.gradientColors || ['#ff0000', '#0000ff'];
    const stops = style.gradientStops || [0, 1];
    let colorStops: any[] = [];
    stops.forEach((stop: number, idx: number) => {
        colorStops.push(stop);
        colorStops.push(colors[idx] || colors[0]);
    });
    
    if (style.gradientType === 'radial') {
        return {
            fillRadialGradientStartPoint: { x: w/2, y: h/2 },
            fillRadialGradientStartRadius: 0,
            fillRadialGradientEndPoint: { x: w/2, y: h/2 },
            fillRadialGradientEndRadius: Math.max(w, h) / 2,
            fillRadialGradientColorStops: colorStops,
        };
    } else {
        return {
            fillLinearGradientStartPoint: { x: 0, y: 0 },
            fillLinearGradientEndPoint: { x: w, y: h },
            fillLinearGradientColorStops: colorStops,
        };
    }
};

// Helper component for Image using shared reference-counted downscaled editor proxies
const URLImage = React.memo(({ image, ...props }: any) => {
  const imgSrc = image?.src || image?.url || image?.originalSrc || '';
  const img = useEditorImage(imgSrc, props.width, props.height);
  return <KonvaImage image={img} perfectDrawEnabled={false} {...props} />;
});

interface FloatingSelectionBarProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  elements: CanvasElement[];
  selectedElementIds: string[];
  stageX: number;
  stageY: number;
  scale: number;
  stageSize: { width: number; height: number };
  editingTextId: string | null;
  startEditingText: (el?: CanvasElement | null) => void;
  duplicateElements: (ids: string[]) => void;
  updateElement: (id: string, updates: Partial<CanvasElement>) => void;
  deleteElements: (ids: string[]) => void;
  onOpenProperties?: () => void;
}

/**
 * Isolated floating selection toolbar that subscribes to scroll offset via rAF
 * only while an element is selected, avoiding full CanvasStage re-renders on scroll.
 */
const FloatingSelectionBar: React.FC<FloatingSelectionBarProps> = React.memo(({
  containerRef,
  elements,
  selectedElementIds,
  stageX,
  stageY,
  scale,
  stageSize,
  editingTextId,
  startEditingText,
  duplicateElements,
  updateElement,
  deleteElements,
  onOpenProperties
}) => {
  const [scrollPos, setScrollPos] = useState({ left: 0, top: 0 });
  const active = !editingTextId && selectedElementIds.length > 0;

  useEffect(() => {
    const container = containerRef.current;
    if (!active || !container) return;

    const sync = () => {
      setScrollPos((prev) =>
        prev.left === container.scrollLeft && prev.top === container.scrollTop
          ? prev
          : { left: container.scrollLeft, top: container.scrollTop }
      );
    };

    sync();
    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        sync();
      });
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, containerRef, scale, stageX, stageY]);

  if (!active) return null;

  const selectedList = elements.filter(
    (el) => el && selectedElementIds.includes(el.id)
  );
  if (selectedList.length === 0) return null;

  const minX = Math.min(...selectedList.map((el) => el.transform?.x ?? 0));
  const minY = Math.min(...selectedList.map((el) => el.transform?.y ?? 0));
  const maxX = Math.max(
    ...selectedList.map((el) => (el.transform?.x ?? 0) + (el.transform?.width ?? 100))
  );
  const maxY = Math.max(
    ...selectedList.map((el) => (el.transform?.y ?? 0) + (el.transform?.height ?? 60))
  );

  const rawCenterX = stageX + ((minX + maxX) / 2) * scale;
  const boxTopY = stageY + minY * scale;
  const boxBottomY = stageY + maxY * scale;

  const viewTop = scrollPos.top + 10;
  const viewBottom = scrollPos.top + Math.max(120, stageSize.height - 48);
  const viewLeft = scrollPos.left + 96;
  const viewRight = scrollPos.left + Math.max(140, stageSize.width - 96);

  const clampedX = Math.max(viewLeft, Math.min(viewRight, rawCenterX));
  const preferredAboveY = boxTopY - 52;
  const rawY =
    preferredAboveY >= viewTop
      ? preferredAboveY
      : Math.min(viewBottom, boxBottomY + 14);
  const clampedY = Math.max(viewTop, Math.min(viewBottom, rawY));

  const allLocked = selectedList.every((el) => el.locked);

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className="hidden md:flex items-center gap-1 bg-white border border-slate-200 rounded-full px-2 py-1 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.18)] z-30 select-none"
      style={{
        position: 'absolute',
        left: `${clampedX}px`,
        top: `${clampedY}px`,
        transform: 'translateX(-50%)',
        pointerEvents: 'auto'
      }}
    >
      {selectedList.length === 1 && selectedList[0].type === 'text' && !selectedList[0].locked && (
        <>
          <button
            type="button"
            onClick={() => startEditingText(selectedList[0])}
            className="px-2 py-1 rounded-full text-[11px] font-semibold text-[#6A2534] bg-[#F5EFF1] hover:bg-[#ebdce1] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
            title="Editar texto directamente en el lienzo (o doble clic)"
          >
            <Pencil className="w-3 h-3" />
            <span>Editar</span>
          </button>
          <div className="w-px h-4 bg-slate-200 mx-0.5" />
        </>
      )}

      <button
        type="button"
        onClick={() => duplicateElements(selectedElementIds)}
        className="p-1.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
        title="Duplicar"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => {
          selectedList.forEach((el) => updateElement(el.id, { locked: !allLocked }));
        }}
        className={`p-1.5 rounded-full transition-colors cursor-pointer ${
          allLocked
            ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        }`}
        title={allLocked ? 'Desbloquear' : 'Bloquear'}
      >
        {allLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
      </button>

      <button
        type="button"
        onClick={() => deleteElements(selectedElementIds)}
        className="p-1.5 rounded-full text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
        title="Eliminar"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      <div className="w-px h-4 bg-slate-200 mx-0.5" />

      <button
        type="button"
        onClick={() => onOpenProperties?.()}
        className="px-2 py-1 rounded-full text-[11px] font-semibold text-slate-700 hover:text-[#6A2534] hover:bg-[#F5EFF1] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
        title="Más opciones en el inspector"
      >
        <SlidersHorizontal className="w-3 h-3" />
        <span>Más opciones</span>
      </button>
    </div>
  );
});

interface CanvasStageProps {
  onOpenProperties?: () => void;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({ onOpenProperties }) => {
  const elements = useEditorStore(state => state.document.pages?.[0]?.elements || []);
  const rawCanvas = useEditorStore(state => state.document?.canvas);
  const docTheme = useEditorStore(state => state.document?.theme);
  const updateElement = useEditorStore(state => state.updateElement);
  const selectedElementIds = useEditorStore(state => state.selectedElementIds);
  const selectElements = useEditorStore(state => state.selectElements);
  const deleteElements = useEditorStore(state => state.deleteElements);
  const duplicateElements = useEditorStore(state => state.duplicateElements);
  const eventData = useEditorStore(state => state.eventData);
  const zoom = useEditorStore(state => state.zoom);
  const magnetEnabled = useEditorStore(state => state.magnetEnabled);
  const gridEnabled = useEditorStore(state => state.gridEnabled);

  const canvasConfig = useMemo(() => ({
    width: typeof rawCanvas?.width === 'number' && !isNaN(rawCanvas.width) && rawCanvas.width >= 200 ? rawCanvas.width : 720,
    height: typeof rawCanvas?.height === 'number' && !isNaN(rawCanvas.height) && rawCanvas.height >= 200 ? rawCanvas.height : 980,
    backgroundColor: rawCanvas?.backgroundColor === '#FAF8F5' ? '#EBEBEB' : (rawCanvas?.backgroundColor || '#EBEBEB'),
    borderColor: rawCanvas?.borderColor || 'rgba(0, 0, 0, 0.08)',
    borderWidth: typeof rawCanvas?.borderWidth === 'number' ? rawCanvas.borderWidth : 1,
    borderRadius: typeof rawCanvas?.borderRadius === 'number' ? rawCanvas.borderRadius : 0,
    shadowPreset: rawCanvas?.shadowPreset || 'soft',
    shadowIntensity: typeof rawCanvas?.shadowIntensity === 'number' ? rawCanvas.shadowIntensity : 16,
    shadowOpacity: typeof rawCanvas?.shadowOpacity === 'number' ? rawCanvas.shadowOpacity : 0.06,
    shadowColor: rawCanvas?.shadowColor || '#000000',
    shadowOffsetX: typeof rawCanvas?.shadowOffsetX === 'number' ? rawCanvas.shadowOffsetX : 6,
    shadowOffsetY: typeof rawCanvas?.shadowOffsetY === 'number' ? rawCanvas.shadowOffsetY : 6,
    shadowEnabled: rawCanvas?.shadowEnabled,
    glowEnabled: rawCanvas?.glowEnabled,
    glowIntensity: rawCanvas?.glowIntensity,
    glowColor: rawCanvas?.glowColor,
    glowOpacity: rawCanvas?.glowOpacity,
    glowOffsetX: rawCanvas?.glowOffsetX,
    glowOffsetY: rawCanvas?.glowOffsetY,
    webBackgroundColor: rawCanvas?.webBackgroundColor
  }), [rawCanvas]);

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  const trRef = useRef<any>(null);
  const activeGuidelinesKeyRef = useRef<string>('');
  const lastActiveAnchorRef = useRef<string | null>(null);
  const activeSnapIndexRef = useRef<AlignmentSpatialIndex | null>(null);
  const lastSnapCacheRef = useRef<{ elId: string; rx: number; ry: number; result: { x: number; y: number } } | null>(null);

  const [stageSize, setStageSize] = useState({ 
    width: typeof window !== 'undefined' ? window.innerWidth : 1200, 
    height: typeof window !== 'undefined' ? window.innerHeight : 800 
  });
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editingTextValue, setEditingTextValue] = useState('');
  const [guidelines, setGuidelines] = useState<any[]>([]);
  const pendingZoomScrollRef = useRef<{ left: number; top: number } | null>(null);
  const inlineTextareaRef = useRef<HTMLTextAreaElement>(null);

  const getResolvedText = (el: CanvasElement) => {
    let txt = el.content?.text || '';
    if (el.dataBinding && eventData) {
      if (el.dataBinding.field === 'coupleNames' && eventData.coupleNames && eventData.coupleNames.length >= 2) {
        txt = el.dataBinding.format
          ? el.dataBinding.format.replace('{{0}}', eventData.coupleNames[0]).replace('{{1}}', eventData.coupleNames[1])
          : `${eventData.coupleNames[0]} & ${eventData.coupleNames[1]}`;
      } else if (el.dataBinding.field === 'eventDate' && eventData.eventDate) {
        txt = formatSpanishDateLong(eventData.eventDate);
      } else if (el.dataBinding.field === 'venueName') {
        txt = eventData.venueName || eventData.receptionVenue?.name || '';
      } else if (el.dataBinding.field === 'romanticQuote' && eventData.romanticQuote) {
        txt = `"${eventData.romanticQuote}"`;
      }
    }
    const venueDisplayName = (eventData?.receptionVenue?.name?.trim() && eventData.receptionVenue.name.trim().toLowerCase() !== 'lugar')
      ? eventData.receptionVenue.name.trim()
      : ((eventData?.venueName && eventData.venueName.trim().toLowerCase() !== 'lugar')
        ? eventData.venueName.trim()
        : (eventData?.receptionVenue?.name?.trim() || ''));
    if ((el.dataBinding?.field === 'venueName' || txt.trim().toLowerCase() === 'lugar') && venueDisplayName) {
      txt = venueDisplayName;
    }
    return txt;
  };

  const startEditingText = (el?: CanvasElement | null) => {
    if (!el || el.type !== 'text' || el.locked) return;
    selectElements([el.id]);
    setEditingTextId(el.id);
    setEditingTextValue(getResolvedText(el));
  };

  // Multi-selection marquee and group dragging state
  const [selectionBox, setSelectionBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const selectionStartRef = useRef<{ x: number; y: number } | null>(null);
  const pendingSelectedIdsRef = useRef<string[]>([]);
  const dragStartPositionsRef = useRef<Record<string, { x: number; y: number }>>({});
  const frameFileInputRef = useRef<HTMLInputElement>(null);
  const activeFrameTargetIdRef = useRef<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    const updateSize = () => {
      const w = container.clientWidth || container.offsetWidth;
      const h = container.clientHeight || container.offsetHeight;
      if (w > 0 && h > 0) {
        setStageSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };

    const scheduleSizeUpdate = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateSize();
      });
    };

    updateSize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleSizeUpdate);
      ro.observe(container);
    }

    window.addEventListener('resize', scheduleSizeUpdate);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', scheduleSizeUpdate);
    };
  }, []);

  // Keyboard shortcuts (reads latest state via store.getState() to avoid listener churn)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingTextId || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const store = useEditorStore.getState();
      const currentSelected = store.selectedElementIds;
      const currentElements = store.document?.pages?.[0]?.elements || [];
      
      if (e.key.toLowerCase() === 'c' && (e.ctrlKey || e.metaKey)) {
        if (currentSelected.length > 0) {
            const elementsToCopy = currentElements.filter(el => currentSelected.includes(el.id));
            const dataString = JSON.stringify({ wc_internal: true, elements: elementsToCopy });
            sessionStorage.setItem('wc_clipboard', dataString);
            navigator.clipboard.writeText(dataString).catch(() => {});
        }
      }
      
      if (currentSelected.length === 1) {
        const id = currentSelected[0];
        if ((e.key === 'Enter' || e.key === 'F2') && !e.ctrlKey && !e.metaKey) {
          const targetEl = currentElements.find(el => el.id === id);
          if (targetEl?.type === 'text' && !targetEl.locked) {
            e.preventDefault();
            startEditingText(targetEl);
            return;
          }
        }
        if (e.key === ']' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          store.bringToFront(id);
        } else if (e.key === '[' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          store.sendToBack(id);
        } else if (e.key === ']') {
          e.preventDefault();
          store.bringForward(id);
        } else if (e.key === '[') {
          e.preventDefault();
          store.sendBackward(id);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingTextId]);

  // Global Paste Event
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      // Ignore if typing in a text input, text area, or editable element
      const target = e.target;
      const isTextControl =
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLInputElement &&
          !['range', 'checkbox', 'radio', 'button', 'submit', 'color', 'file'].includes(
            (target.type || '').toLowerCase()
          )) ||
        (target instanceof HTMLElement && target.isContentEditable);
      if (editingTextId || isTextControl) return;
      
      const store = useEditorStore.getState();
      const liveCanvasW = store.document?.canvas?.width || 720;
      const liveCanvasH = store.document?.canvas?.height || 980;
      const canvasConfig = { width: liveCanvasW, height: liveCanvasH };
      const clipboardData = e.clipboardData;
      if (!clipboardData) return;

      // 1. Collect ALL image files from clipboardData.items and clipboardData.files
      // (Photoshop/Windows clipboards can expose multiple image representations or 32-bit DIB/BMP)
      const candidateFiles: File[] = [];
      let svgFile: File | null = null;

      if (clipboardData.items) {
        for (let i = 0; i < clipboardData.items.length; i++) {
          const it = clipboardData.items[i];
          if (it.kind === 'file' || it.type.startsWith('image/')) {
            const f = it.getAsFile();
            if (f) {
              if (f.type === 'image/svg+xml' || f.name.toLowerCase().endsWith('.svg')) {
                if (!svgFile) svgFile = f;
              } else if (
                f.type.startsWith('image/') ||
                f.name.match(/\.(png|webp|bmp|gif|jpe?g|tiff?)$/i) ||
                !f.type
              ) {
                candidateFiles.push(f);
              }
            }
          }
        }
      }
      if (clipboardData.files && clipboardData.files.length > 0) {
        for (let i = 0; i < clipboardData.files.length; i++) {
          const f = clipboardData.files[i];
          if (f.type === 'image/svg+xml' || f.name.toLowerCase().endsWith('.svg')) {
            if (!svgFile) svgFile = f;
          } else if (
            f.type.startsWith('image/') ||
            f.name.match(/\.(png|webp|bmp|gif|jpe?g|tiff?)$/i) ||
            !f.type
          ) {
            const isDup = candidateFiles.some(
              (existing) => existing.size === f.size && existing.type === f.type && existing.name === f.name
            );
            if (!isDup) {
              candidateFiles.push(f);
            }
          }
        }
      }

      // Check if text/html contains an original transparent image URL (preserves transparency if OS clipboard flattened it)
      const htmlText = clipboardData.getData('text/html');
      let htmlImgSrc: string | null = null;
      if (htmlText) {
        const imgMatch = htmlText.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (imgMatch && imgMatch[1]) {
          const cand = imgMatch[1];
          if (cand.match(/\.(png|webp|svg)(\?.*)?$/i) || cand.startsWith('data:image/png') || cand.startsWith('data:image/webp') || cand.startsWith('data:image/svg')) {
            htmlImgSrc = cand;
          }
        }
      }

      const createImageElement = (
        src: string,
        img: HTMLImageElement,
        isKnownTransparent = false,
        rawUnprocessedSrc?: string
      ) => {
        const detectedAlpha = detectHasTransparency(img);
        const hasAlpha = isKnownTransparent || detectedAlpha;

        const natW = img.naturalWidth || img.width;
        const natH = img.naturalHeight || img.height;
        const maxW = Math.min(natW, canvasConfig.width * 0.85);
        const ratio = natW > maxW ? maxW / natW : 1;
        const finalW = Math.round(natW * ratio);
        const finalH = Math.round(natH * ratio);
        const posX = Math.max(20, Math.round((canvasConfig.width - finalW) / 2));
        const posY = Math.max(20, Math.round((canvasConfig.height - finalH) / 2));

        const newEl: CanvasElement = {
          id: uuidv4(),
          type: 'image',
          content: { 
            src, 
            originalSrc: src, 
            unprocessedSrc: rawUnprocessedSrc || src,
            naturalWidth: natW, 
            naturalHeight: natH,
            isTransparent: hasAlpha,
            bgRemovalTolerance: 35,
            bgRemovalHalo: 2,
            bgRemovalSmooth: true
          },
          style: { 
            maskId: null, 
            frameId: null, 
            objectFit: 'cover', 
            cropX: 0, 
            cropY: 0, 
            cropScale: 1, 
            filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 } 
          },
          transform: { x: posX, y: posY, width: finalW, height: finalH, rotation: 0, scaleX: 1, scaleY: 1 },
          zIndex: store.document.pages[0].elements.length,
          visible: true,
          locked: false
        };

        store.addElement(newEl);
        store.selectElements([newEl.id]);
        saveElementToLibrary(newEl, 'Imágenes Pegadas (Ctrl+V)');
        store.triggerLibraryUpdate();
      };

      const loadSvgClipboardFile = (f: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const rawSvgText = event.target?.result as string;
          const initialColor = '#2D3748';
          const prepared = prepareSvgElementContent(rawSvgText, initialColor);
          const img = new Image();
          img.onload = () => {
            const maxW = Math.min(img.width || 200, canvasConfig.width * 0.85);
            const ratio = (img.width || 200) > maxW ? maxW / (img.width || 200) : 1;
            const finalW = Math.round((img.width || 200) * ratio);
            const finalH = Math.round((img.height || 200) * ratio);
            const posX = Math.max(20, Math.round((canvasConfig.width - finalW) / 2));
            const posY = Math.max(20, Math.round((canvasConfig.height - finalH) / 2));

            const newEl: CanvasElement = {
              id: uuidv4(),
              type: 'image',
              content: {
                src: prepared.src,
                originalSrc: prepared.originalSrc,
                isSvg: true,
                rawSvgText: prepared.rawSvgText,
                svgText: prepared.svgText,
                naturalWidth: img.width || 200,
                naturalHeight: img.height || 200,
                isTransparent: true
              },
              style: {
                maskId: null,
                frameId: null,
                objectFit: 'cover',
                cropX: 0,
                cropY: 0,
                cropScale: 1,
                fill: initialColor,
                filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 }
              },
              transform: { x: posX, y: posY, width: finalW, height: finalH, rotation: 0, scaleX: 1, scaleY: 1 },
              zIndex: store.document.pages[0].elements.length,
              visible: true,
              locked: false
            };
            store.addElement(newEl);
            store.selectElements([newEl.id]);
            saveElementToLibrary(newEl, 'Vectores SVG Pegados');
            store.triggerLibraryUpdate();
          };
          img.src = prepared.src;
        };
        reader.readAsText(f);
      };

      const loadRasterClipboardCandidates = (files: File[]) => {
        resolveClipboardRasterImage(files).then((resolved) => {
          if (resolved) {
            createImageElement(resolved.src, resolved.img, resolved.hasAlpha, resolved.rawSrc);
          }
        }).catch(() => {});
      };

      // 1. If htmlImgSrc contains an original transparent image URL (from web/Figma),
      // prioritize it ONLY when it successfully loads with transparency or no local raster file exists
      if (htmlImgSrc) {
        e.preventDefault();
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (candidateFiles.length > 0 && !detectHasTransparency(img)) {
            resolveClipboardRasterImage(candidateFiles).then((resolved) => {
              if (resolved && resolved.hasAlpha) {
                createImageElement(resolved.src, resolved.img, true, resolved.rawSrc);
              } else {
                createImageElement(htmlImgSrc!, img, true);
              }
            }).catch(() => createImageElement(htmlImgSrc!, img, true));
            return;
          }
          createImageElement(htmlImgSrc!, img, true);
        };
        img.onerror = () => {
          if (svgFile) {
            loadSvgClipboardFile(svgFile);
          } else if (candidateFiles.length > 0) {
            loadRasterClipboardCandidates(candidateFiles);
          }
        };
        img.src = htmlImgSrc;
        return;
      }

      // 2. Otherwise load file(s) from clipboardData / Async Clipboard preserving alpha channel
      if (svgFile) {
        e.preventDefault();
        loadSvgClipboardFile(svgFile);
        return;
      }

      if (candidateFiles.length > 0) {
        e.preventDefault();
        loadRasterClipboardCandidates(candidateFiles);
        return;
      }

      // 2. Check for SVG vector code in HTML or plain text (e.g. from Figma, Illustrator, or browser)
      if (htmlText) {
        const svgMatch = htmlText.match(/<svg[\s\S]*?<\/svg>/i);
        if (svgMatch) {
          e.preventDefault();
          const initialColor = '#2D3748';
          const prepared = prepareSvgElementContent(svgMatch[0], initialColor);
          const img = new Image();
          img.onload = () => {
            const finalW = Math.min(img.width || 300, canvasConfig.width * 0.85);
            const ratio = (img.width || 300) > finalW ? finalW / (img.width || 300) : 1;
            const displayW = Math.round((img.width || 300) * ratio);
            const displayH = Math.round((img.height || 300) * ratio);
            const posX = Math.max(20, Math.round((canvasConfig.width - displayW) / 2));
            const posY = Math.max(20, Math.round((canvasConfig.height - displayH) / 2));

            const newEl: CanvasElement = {
              id: uuidv4(),
              type: 'image',
              content: {
                src: prepared.src,
                originalSrc: prepared.originalSrc,
                isSvg: true,
                rawSvgText: prepared.rawSvgText,
                svgText: prepared.svgText,
                naturalWidth: img.width || 300,
                naturalHeight: img.height || 300,
                isTransparent: true
              },
              style: {
                maskId: null,
                frameId: null,
                objectFit: 'cover',
                cropX: 0,
                cropY: 0,
                cropScale: 1,
                fill: initialColor,
                filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 }
              },
              transform: { x: posX, y: posY, width: displayW, height: displayH, rotation: 0, scaleX: 1, scaleY: 1 },
              zIndex: store.document.pages[0].elements.length,
              visible: true,
              locked: false
            };
            store.addElement(newEl);
            store.selectElements([newEl.id]);
            saveElementToLibrary(newEl, 'Vectores SVG Pegados');
            store.triggerLibraryUpdate();
          };
          img.src = prepared.src;
          return;
        }
      }

      // 3. Plain text fallback (could be raw SVG, image DataURL, internal elements JSON, or regular text)
      const text = clipboardData.getData('text');
      if (text) {
        const trimmed = text.trim();
        if (trimmed.startsWith('<svg') && trimmed.endsWith('</svg>')) {
          e.preventDefault();
          const initialColor = '#2D3748';
          const prepared = prepareSvgElementContent(trimmed, initialColor);
          const img = new Image();
          img.onload = () => {
            const displayW = Math.min(img.width || 300, canvasConfig.width * 0.85);
            const ratio = (img.width || 300) > displayW ? displayW / (img.width || 300) : 1;
            const w = Math.round((img.width || 300) * ratio);
            const h = Math.round((img.height || 300) * ratio);
            const newEl: CanvasElement = {
              id: uuidv4(),
              type: 'image',
              content: {
                src: prepared.src,
                originalSrc: prepared.originalSrc,
                isSvg: true,
                rawSvgText: prepared.rawSvgText,
                svgText: prepared.svgText,
                naturalWidth: img.width || 300,
                naturalHeight: img.height || 300,
                isTransparent: true
              },
              style: {
                maskId: null,
                frameId: null,
                objectFit: 'cover',
                cropX: 0,
                cropY: 0,
                cropScale: 1,
                fill: initialColor,
                filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 }
              },
              transform: { x: Math.max(20, (canvasConfig.width - w) / 2), y: Math.max(20, (canvasConfig.height - h) / 2), width: w, height: h, rotation: 0, scaleX: 1, scaleY: 1 },
              zIndex: store.document.pages[0].elements.length,
              visible: true,
              locked: false
            };
            store.addElement(newEl);
            store.selectElements([newEl.id]);
            saveElementToLibrary(newEl, 'Vectores SVG Pegados');
            store.triggerLibraryUpdate();
          };
          img.src = prepared.src;
          return;
        }

        if (trimmed.startsWith('data:image/')) {
          e.preventDefault();
          const img = new Image();
          img.onload = () => {
            const maxW = Math.min(img.width, canvasConfig.width * 0.85);
            const ratio = img.width > maxW ? maxW / img.width : 1;
            const finalW = Math.round(img.width * ratio);
            const finalH = Math.round(img.height * ratio);
            const isTransparentUrl =
              trimmed.startsWith('data:image/png') ||
              trimmed.startsWith('data:image/webp') ||
              trimmed.startsWith('data:image/svg') ||
              detectHasTransparency(img);
            const newEl: CanvasElement = {
              id: uuidv4(),
              type: 'image',
              content: { src: trimmed, originalSrc: trimmed, naturalWidth: img.width, naturalHeight: img.height, isTransparent: isTransparentUrl },
              style: { maskId: null, frameId: null, objectFit: 'cover', cropX: 0, cropY: 0, cropScale: 1, filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 } },
              transform: { x: Math.max(20, (canvasConfig.width - finalW) / 2), y: Math.max(20, (canvasConfig.height - finalH) / 2), width: finalW, height: finalH, rotation: 0, scaleX: 1, scaleY: 1 },
              zIndex: store.document.pages[0].elements.length,
              visible: true,
              locked: false
            };
            store.addElement(newEl);
            store.selectElements([newEl.id]);
            saveElementToLibrary(newEl, 'Imágenes Pegadas (Ctrl+V)');
            store.triggerLibraryUpdate();
          };
          img.src = trimmed;
          return;
        }

        try {
          const parsed = JSON.parse(text);
          if (parsed.wc_internal && parsed.elements) {
            e.preventDefault();
            const newIds: string[] = [];
            parsed.elements.forEach((el: any) => {
              const { id, ...elWithoutId } = el;
              const newId = uuidv4();
              newIds.push(newId);
              const newEl: CanvasElement = { 
                ...elWithoutId, 
                id: newId,
                transform: { ...el.transform, x: el.transform.x + 20, y: el.transform.y + 20 } 
              };
              store.addElement(newEl);
              saveElementToLibrary(newEl, 'Objetos Pegados (Ctrl+V)');
            });
            store.selectElements(newIds);
            store.triggerLibraryUpdate();
            return;
          }
        } catch(err) {
          e.preventDefault();
          const newEl: CanvasElement = {
            id: uuidv4(),
            type: 'text',
            content: { text: text },
            style: { fontFamily: 'Playfair Display', fontSize: 24, color: '#000000', align: 'left' },
            transform: { x: 50, y: 50, width: 300, height: 100, rotation: 0, scaleX: 1, scaleY: 1 },
            zIndex: store.document.pages[0].elements.length,
            visible: true,
            locked: false
          };
          store.addElement(newEl);
          store.selectElements([newEl.id]);
          saveElementToLibrary(newEl, 'Textos Pegados (Ctrl+V)');
          store.triggerLibraryUpdate();
          return;
        }
      }
      
      // Fallback to sessionStorage if system clipboard read failed but paste event fired
      const clip = sessionStorage.getItem('wc_clipboard');
      if (clip) {
        try {
          const parsed = JSON.parse(clip);
          if (parsed.wc_internal && parsed.elements) {
            e.preventDefault();
            const newIds: string[] = [];
            parsed.elements.forEach((el: any) => {
              const { id, ...elWithoutId } = el;
              const newId = uuidv4();
              newIds.push(newId);
              const newEl: CanvasElement = { 
                ...elWithoutId, 
                id: newId,
                transform: { ...el.transform, x: el.transform.x + 20, y: el.transform.y + 20 } 
              };
              store.addElement(newEl);
              saveElementToLibrary(newEl, 'Objetos Pegados (Ctrl+V)');
            });
            store.selectElements(newIds);
            store.triggerLibraryUpdate();
          }
        } catch(err) {}
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [editingTextId]);


  useEffect(() => {
    (window as any).__WC_KONVA_STAGE__ = stageRef.current;
    if (trRef.current && stageRef.current) {
      if (selectedElementIds.length > 0 && !editingTextId) {
        const nodes = selectedElementIds.map(id => stageRef.current.findOne(`#${id}`)).filter(Boolean);
        trRef.current.nodes(nodes);
        trRef.current.getLayer().batchDraw();
      } else {
        trRef.current.nodes([]);
        trRef.current.getLayer()?.batchDraw();
      }
    }
  }, [selectedElementIds, elements, editingTextId]);

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    stageRef.current?.setPointersPositions(e);
    const pointerPosition = stageRef.current?.getPointerPosition();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const isSvgFile = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
      if (isSvgFile) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const rawSvg = ev.target?.result as string;
          const initialColor = '#2D3748';
          const prepared = prepareSvgElementContent(rawSvg, initialColor);
          const img = new Image();
          img.onload = () => {
            const canvasPointerX = pointerPosition ? (pointerPosition.x - stageX) / scale : 50;
            const canvasPointerY = pointerPosition ? (pointerPosition.y - stageY) / scale : 50;
            const maxW = Math.min(img.width || 180, canvasConfig.width * 0.8);
            const ratio = (img.width || 180) > maxW ? maxW / (img.width || 180) : 1;
            const finalW = Math.round((img.width || 180) * ratio);
            const finalH = Math.round((img.height || 180) * ratio);

            const newEl: CanvasElement = {
              id: uuidv4(),
              type: 'image',
              content: {
                src: prepared.src,
                originalSrc: prepared.originalSrc,
                isSvg: true,
                rawSvgText: prepared.rawSvgText,
                svgText: prepared.svgText,
                naturalWidth: img.width || 180,
                naturalHeight: img.height || 180,
                isTransparent: true
              },
              style: {
                maskId: null,
                frameId: null,
                objectFit: 'cover',
                cropX: 0,
                cropY: 0,
                cropScale: 1,
                fill: initialColor,
                filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 }
              },
              transform: { x: canvasPointerX, y: canvasPointerY, width: finalW, height: finalH, rotation: 0, scaleX: 1, scaleY: 1 },
              zIndex: elements.length,
              visible: true,
              locked: false
            };
            useEditorStore.getState().addElement(newEl);
            selectElements([newEl.id]);
            saveElementToLibrary(newEl, 'Vectores SVG');
            useEditorStore.getState().triggerLibraryUpdate();
          };
          img.src = prepared.src;
        };
        reader.readAsText(file);
        return;
      }

      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const src = ev.target?.result as string;
          const img = new Image();
          img.onload = () => {
             const canvasPointerX = pointerPosition ? (pointerPosition.x - stageX) / scale : 50;
             const canvasPointerY = pointerPosition ? (pointerPosition.y - stageY) / scale : 50;

             // Check if dropped directly onto an image-frame container
             const targetFrame = elements.slice().reverse().find(el => 
               el.type === 'image-frame' &&
               canvasPointerX >= el.transform.x &&
               canvasPointerX <= el.transform.x + el.transform.width &&
               canvasPointerY >= el.transform.y &&
               canvasPointerY <= el.transform.y + el.transform.height
             );

             if (targetFrame) {
               updateElement(targetFrame.id, {
                 content: {
                   ...targetFrame.content,
                   imageSrc: src,
                   naturalWidth: img.width,
                   naturalHeight: img.height
                 }
               });
               selectElements([targetFrame.id]);
               saveElementToLibrary({
                 ...targetFrame,
                 content: { ...targetFrame.content, imageSrc: src }
               }, 'Marcos de Imagen');
               useEditorStore.getState().triggerLibraryUpdate();
             } else {
               const maxW = Math.min(img.width, canvasConfig.width * 0.8);
               const ratio = img.width > maxW ? maxW / img.width : 1;
               const finalW = Math.round(img.width * ratio);
               const finalH = Math.round(img.height * ratio);

               const isPngOrWebp = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png') || file.type === 'image/webp' || file.name.toLowerCase().endsWith('.webp');
               const hasAlpha = isPngOrWebp || detectHasTransparency(img);
               const newEl: CanvasElement = {
                  id: uuidv4(),
                  type: 'image',
                  content: { 
                    src, 
                    originalSrc: src, 
                    unprocessedSrc: src, 
                    naturalWidth: img.width, 
                    naturalHeight: img.height,
                    isTransparent: hasAlpha,
                    bgRemovalTolerance: 35,
                    bgRemovalHalo: 2,
                    bgRemovalSmooth: true
                  },
                  style: { maskId: null, frameId: null, objectFit: 'cover', cropX: 0, cropY: 0, cropScale: 1, filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, sepia: 0 } },
                  transform: { x: canvasPointerX, y: canvasPointerY, width: finalW, height: finalH, rotation: 0, scaleX: 1, scaleY: 1 },
                  zIndex: elements.length,
                  visible: true,
                  locked: false
               };
               useEditorStore.getState().addElement(newEl);
               selectElements([newEl.id]);
               saveElementToLibrary(newEl, 'Imágenes');
               useEditorStore.getState().triggerLibraryUpdate();
             }
          };
          img.src = src;
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const safeStageW = stageSize.width > 40 ? stageSize.width : (typeof window !== 'undefined' ? Math.max(window.innerWidth, 800) : 1000);
  const safeStageH = stageSize.height > 40 ? stageSize.height : (typeof window !== 'undefined' ? Math.max(window.innerHeight, 600) : 800);
  const safeCanvasW = Math.max(10, canvasConfig.width || 720);
  const safeCanvasH = Math.max(10, canvasConfig.height || 980);

  const baseScale = Math.max(
    0.1,
    Math.min(
      (safeStageW - 40) / safeCanvasW,
      (safeStageH - 40) / safeCanvasH
    )
  );
  const rawScale = baseScale * (zoom > 0 ? zoom : 1);
  const scale = (!isNaN(rawScale) && rawScale > 0) ? Math.max(0.05, rawScale) : 1;
  
  const padding = 100;
  const contentWidth = canvasConfig.width * scale + padding;
  const contentHeight = canvasConfig.height * scale + padding;

  const actualStageWidth = Math.max(stageSize.width, contentWidth);
  const actualStageHeight = Math.max(stageSize.height, contentHeight);
  
  const stageX = (actualStageWidth - canvasConfig.width * scale) / 2;
  const stageY = (actualStageHeight - canvasConfig.height * scale) / 2;

  useLayoutEffect(() => {
    const pending = pendingZoomScrollRef.current;
    const container = containerRef.current;
    if (pending && container) {
      pendingZoomScrollRef.current = null;
      container.scrollLeft = pending.left;
      container.scrollTop = pending.top;
    }
  }, [zoom, actualStageWidth, actualStageHeight]);

  useEffect(() => {
    const textarea = inlineTextareaRef.current;
    if (!textarea || !editingTextId) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.max(24, textarea.scrollHeight)}px`;
  }, [editingTextId, editingTextValue, scale]);

  const memoAlignmentIndex = useMemo(() => {
    if (!magnetEnabled) return null;
    const excluded = new Set(selectedElementIds);
    return buildAlignmentIndex(elements, canvasConfig.width, canvasConfig.height, excluded);
  }, [magnetEnabled, elements, canvasConfig.width, canvasConfig.height, selectedElementIds]);

  // Smart Alignment Snapping calculation backed by spatial bucket index
  const calculateSnapping = (el: CanvasElement, pos: { x: number; y: number }) => {
    const currentW = Math.min(el.transform.width || 100, canvasConfig.width);
    const currentH = Math.min(el.transform.height || 100, canvasConfig.height);

    // Convert stage position to canvas coordinate space
    const curX = (pos.x - stageX) / scale;
    const curY = (pos.y - stageY) / scale;

    if (!magnetEnabled) {
      if (activeGuidelinesKeyRef.current !== '') {
        activeGuidelinesKeyRef.current = '';
        setGuidelines([]);
      }
      if (el.type === 'falling-petals') {
        const clampedX = Math.max(0, Math.min(curX, Math.max(0, canvasConfig.width - currentW)));
        const clampedY = Math.max(0, Math.min(curY, Math.max(0, canvasConfig.height - currentH)));
        return {
          x: stageX + clampedX * scale,
          y: stageY + clampedY * scale,
        };
      }
      return pos;
    }

    const rx = Math.round(pos.x * 2);
    const ry = Math.round(pos.y * 2);
    const lastCached = lastSnapCacheRef.current;
    if (lastCached && lastCached.elId === el.id && lastCached.rx === rx && lastCached.ry === ry) {
      return lastCached.result;
    }

    const index =
      activeSnapIndexRef.current ||
      memoAlignmentIndex ||
      buildAlignmentIndex(elements, canvasConfig.width, canvasConfig.height, new Set([el.id]));

    const snapRes = queryAlignmentSnap(index, curX, curY, currentW, currentH, 6);

    if (snapRes.guideKey !== activeGuidelinesKeyRef.current) {
      activeGuidelinesKeyRef.current = snapRes.guideKey;
      setGuidelines(snapRes.guidelines);
    }

    const finalCanvasX = el.type === 'falling-petals'
      ? Math.max(0, Math.min(snapRes.snappedCanvasX, Math.max(0, canvasConfig.width - currentW)))
      : snapRes.snappedCanvasX;
    const finalCanvasY = el.type === 'falling-petals'
      ? Math.max(0, Math.min(snapRes.snappedCanvasY, Math.max(0, canvasConfig.height - currentH)))
      : snapRes.snappedCanvasY;

    const result = {
      x: stageX + finalCanvasX * scale,
      y: stageY + finalCanvasY * scale
    };
    lastSnapCacheRef.current = { elId: el.id, rx, ry, result };
    return result;
  };

  const handleDragMove = (e: any) => {
    // Guidelines are maintained in calculateSnapping via dragBoundFunc
  };

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const currentZoom = useEditorStore.getState().zoom;

    // Zoom in on scroll up (deltaY < 0), zoom out on scroll down
    let newZoom = e.evt.deltaY > 0 ? currentZoom / scaleBy : currentZoom * scaleBy;
    newZoom = Math.max(0.1, Math.min(newZoom, 5));
    if (Math.abs(newZoom - currentZoom) < 0.0001) return;

    const container = containerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      const vpX = e.evt.clientX - rect.left;
      const vpY = e.evt.clientY - rect.top;

      // Canvas coordinate under the mouse pointer before zoom
      const pointerCanvasX = (container.scrollLeft + vpX - stageX) / scale;
      const pointerCanvasY = (container.scrollTop + vpY - stageY) / scale;

      // Projected stage geometry at newZoom
      const rawNewScale = baseScale * newZoom;
      const newScale = !isNaN(rawNewScale) && rawNewScale > 0 ? Math.max(0.05, rawNewScale) : 1;
      const newContentW = canvasConfig.width * newScale + padding;
      const newContentH = canvasConfig.height * newScale + padding;
      const newActualW = Math.max(stageSize.width, newContentW);
      const newActualH = Math.max(stageSize.height, newContentH);
      const newStageX = (newActualW - canvasConfig.width * newScale) / 2;
      const newStageY = (newActualH - canvasConfig.height * newScale) / 2;

      pendingZoomScrollRef.current = {
        left: Math.max(0, newStageX + pointerCanvasX * newScale - vpX),
        top: Math.max(0, newStageY + pointerCanvasY * newScale - vpY)
      };
    }

    useEditorStore.getState().setZoom(newZoom);
  };

  const handleDragEnd = (e: any) => {
    activeGuidelinesKeyRef.current = '';
    activeSnapIndexRef.current = null;
    lastSnapCacheRef.current = null;
    setGuidelines([]);
    const id = e.target.id();
    updateElement(id, {
      transform: {
        ...elements.find(el => el.id === id)?.transform,
        x: e.target.x(),
        y: e.target.y()
      }
    });
  };

  // Marquee multi-selection with mouse drag
  const handleStageMouseDown = (e: any) => {
    const isBg = e.target === e.target.getStage() || e.target.name() === 'canvas-bg';
    if (isBg) {
      const stage = stageRef.current;
      if (!stage) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;

      selectionStartRef.current = { x: pos.x, y: pos.y };
      pendingSelectedIdsRef.current = [];
      setIsSelecting(true);
      setSelectionBox(null);

      if (!e.evt.shiftKey) {
        selectElements([]);
      }
      setEditingTextId(null);
    }
  };

  const handleStageMouseMove = (e: any) => {
    if (!isSelecting || !selectionStartRef.current) return;
    const stage = stageRef.current;
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    const start = selectionStartRef.current;
    const box = {
      x: Math.min(start.x, pos.x),
      y: Math.min(start.y, pos.y),
      width: Math.abs(pos.x - start.x),
      height: Math.abs(pos.y - start.y)
    };
    setSelectionBox(box);

    if (box.width > 4 || box.height > 4) {
      const matchedIds: string[] = [];

      elements.forEach(el => {
        if (el.locked || el.visible === false) return;

        const elStageX = stageX + el.transform.x * scale;
        const elStageY = stageY + el.transform.y * scale;
        const elStageW = el.transform.width * scale;
        const elStageH = el.transform.height * scale;

        const intersects = !(
          elStageX + elStageW < box.x ||
          elStageX > box.x + box.width ||
          elStageY + elStageH < box.y ||
          elStageY > box.y + box.height
        );

        if (intersects) {
          if (el.parentGroup) {
            elements.filter(s => s.parentGroup === el.parentGroup).forEach(s => {
              if (!matchedIds.includes(s.id)) matchedIds.push(s.id);
            });
          } else {
            if (!matchedIds.includes(el.id)) matchedIds.push(el.id);
          }
        }
      });

      pendingSelectedIdsRef.current = matchedIds;
    }
  };

  const handleStageMouseUp = () => {
    if (isSelecting) {
      if (pendingSelectedIdsRef.current && pendingSelectedIdsRef.current.length > 0) {
        selectElements(pendingSelectedIdsRef.current);
      }
      pendingSelectedIdsRef.current = [];
      setIsSelecting(false);
      selectionStartRef.current = null;
      setSelectionBox(null);
    }
  };

  return (
    <div 
      className="flex-1 flex items-start justify-start overflow-auto relative transition-colors duration-200 wc-studio-desk"
      style={{
        backgroundColor:
          canvasConfig.webBackgroundColor &&
          canvasConfig.webBackgroundColor.toUpperCase() !== '#EBEBEB'
            ? canvasConfig.webBackgroundColor
            : '#E9EEF4'
      }}
      ref={containerRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <Stage
        width={actualStageWidth}
        height={actualStageHeight}
        ref={stageRef}
        onWheel={handleWheel}
        onMouseDown={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onMouseUp={handleStageMouseUp}
        onTouchStart={handleStageMouseDown}
        onTouchMove={handleStageMouseMove}
        onTouchEnd={handleStageMouseUp}
        onClick={(e) => {
          if (e.target === e.target.getStage() || e.target.name() === 'canvas-bg') {
            if (!e.evt.shiftKey) {
              selectElements([]);
            }
            setEditingTextId(null);
          }
        }}
      >
        {/* LAYER 1: Static Background & Reference Grid */}
        <Layer>
          {/* Canvas Drop Shadow Layer (if active) */}
          {canvasConfig.shadowEnabled !== false && (canvasConfig.shadowIntensity === undefined || canvasConfig.shadowIntensity > 0) && canvasConfig.shadowPreset !== 'none' && (
            <Rect
              x={stageX}
              y={stageY}
              width={canvasConfig.width * scale}
              height={canvasConfig.height * scale}
              fill={canvasConfig.backgroundColor || '#ffffff'}
              cornerRadius={Math.max(0, (canvasConfig.borderRadius ?? 0) * scale)}
              shadowEnabled={true}
              shadowColor={hexOrRgbToRgba(canvasConfig.shadowColor || '#000000', canvasConfig.shadowOpacity ?? 0.06)}
              shadowBlur={(canvasConfig.shadowIntensity ?? 16) * scale}
              shadowOffset={{
                x: (canvasConfig.shadowOffsetX ?? 6) * scale,
                y: (canvasConfig.shadowOffsetY ?? 6) * scale
              }}
              shadowForStrokeEnabled={false}
              perfectDrawEnabled={false}
              listening={false}
            />
          )}

          {/* Canvas Web Viewport with Outer Glow / Resplandor */}
          <Rect
            name="canvas-bg"
            x={stageX}
            y={stageY}
            width={canvasConfig.width * scale}
            height={canvasConfig.height * scale}
            fill={canvasConfig.backgroundColor || '#ffffff'}
            stroke={canvasConfig.borderColor || "rgba(0, 0, 0, 0.08)"}
            strokeWidth={canvasConfig.borderWidth ?? 1}
            cornerRadius={Math.max(0, (canvasConfig.borderRadius ?? 0) * scale)}
            shadowEnabled={canvasConfig.glowEnabled !== false && (canvasConfig.glowIntensity === undefined || canvasConfig.glowIntensity > 0) && canvasConfig.shadowPreset !== 'none'}
            shadowColor={hexOrRgbToRgba(canvasConfig.glowColor || '#FFFFFF', canvasConfig.glowOpacity ?? 0.7)}
            shadowBlur={(canvasConfig.glowIntensity ?? 16) * scale}
            shadowOffset={{
              x: (canvasConfig.glowOffsetX ?? -6) * scale,
              y: (canvasConfig.glowOffsetY ?? -6) * scale
            }}
            shadowForStrokeEnabled={false}
            perfectDrawEnabled={false}
          />

          {/* Canvas Visual Reference Grid (Non-exported) */}
          {gridEnabled && (
            <Group x={stageX} y={stageY} scaleX={scale} scaleY={scale} listening={false}>
              <KonvaShape
                name="canvas-reference-grid"
                listening={false}
                perfectDrawEnabled={false}
                sceneFunc={(context) => {
                  const step = 20;
                  const majorStep = 100;
                  const w = canvasConfig.width;
                  const h = canvasConfig.height;

                  // Minor grid lines (every 20px)
                  context.beginPath();
                  context.strokeStyle = 'rgba(100, 116, 139, 0.15)';
                  context.lineWidth = 1 / scale;

                  for (let x = step; x < w; x += step) {
                    if (x % majorStep !== 0) {
                      context.moveTo(x, 0);
                      context.lineTo(x, h);
                    }
                  }
                  for (let y = step; y < h; y += step) {
                    if (y % majorStep !== 0) {
                      context.moveTo(0, y);
                      context.lineTo(w, y);
                    }
                  }
                  context.stroke();

                  // Major grid lines (every 100px)
                  context.beginPath();
                  context.strokeStyle = 'rgba(71, 85, 105, 0.32)';
                  context.lineWidth = 1.2 / scale;

                  for (let x = majorStep; x < w; x += majorStep) {
                    context.moveTo(x, 0);
                    context.lineTo(x, h);
                  }
                  for (let y = majorStep; y < h; y += majorStep) {
                    context.moveTo(0, y);
                    context.lineTo(w, y);
                  }
                  context.stroke();

                  // Vertical center axis line
                  const centerX = w / 2;
                  context.save();
                  context.beginPath();
                  context.strokeStyle = 'rgba(106, 37, 52, 0.58)';
                  context.lineWidth = 1.5 / scale;
                  context.setLineDash([6 / scale, 4 / scale]);
                  context.moveTo(centerX, 0);
                  context.lineTo(centerX, h);
                  context.stroke();
                  context.restore();
                }}
              />
            </Group>
          )}
        </Layer>

        {/* LAYER 2: Design Elements */}
        <Layer>
          <Group x={stageX} y={stageY} scaleX={scale} scaleY={scale}>
            {elements.filter(el => el && typeof el === 'object' && el.id).map((el) => {
                const transform = el.transform || { x: 0, y: 0, width: 100, height: 40, rotation: 0 };
                const safeW = typeof transform.width === 'number' && !isNaN(transform.width) && transform.width > 0 ? transform.width : 100;
                const safeH = typeof transform.height === 'number' && !isNaN(transform.height) && transform.height > 0 ? transform.height : 40;
                const safeX = typeof transform.x === 'number' && !isNaN(transform.x) ? transform.x : 0;
                const safeY = typeof transform.y === 'number' && !isNaN(transform.y) ? transform.y : 0;
                const safeRot = typeof transform.rotation === 'number' && !isNaN(transform.rotation) ? transform.rotation : 0;
                const rawOpacity = el.style?.opacity;
                const safeOpacity = (typeof rawOpacity === 'number' && !isNaN(rawOpacity)) ? Math.max(0, Math.min(1, rawOpacity)) : 1;

                const commonProps = {
                    id: el.id,
                    name: "wc-element",
                    opacity: safeOpacity,
                    x: safeX,
                    y: safeY,
                    width: safeW,
                    height: el.type === 'text' ? undefined : safeH,
                    rotation: safeRot,
                    scaleX: 1,
                    scaleY: 1,
                    draggable: !el.locked,
                    dragBoundFunc: (pos: any) => calculateSnapping(el, pos),
                    onClick: (e: any) => {
                        e.cancelBubble = true;
                        const isShift = e.evt.shiftKey;
                        let targetIds = [el.id];
                        if (el.parentGroup) {
                            targetIds = elements.filter(s => s.parentGroup === el.parentGroup).map(s => s.id);
                        }
                        if (isShift) {
                            const isSelected = targetIds.every(id => selectedElementIds.includes(id));
                            if (isSelected) {
                                selectElements(selectedElementIds.filter(id => !targetIds.includes(id)));
                            } else {
                                selectElements(Array.from(new Set([...selectedElementIds, ...targetIds])));
                            }
                        } else {
                            selectElements(targetIds);
                        }
                    },
                    onDblClick: (e: any) => {
                        e.cancelBubble = true;
                        if (el.type === 'text') {
                            startEditingText(el);
                        }
                    },
                    onTap: (e: any) => {
                        e.cancelBubble = true;
                        let targetIds = [el.id];
                        if (el.parentGroup) {
                            targetIds = elements.filter(s => s.parentGroup === el.parentGroup).map(s => s.id);
                        }
                        selectElements(targetIds);
                    },
                    onDragStart: (e: any) => {
                        const id = el.id;
                        const idsToMove = selectedElementIds.includes(id) ? selectedElementIds : [id];
                        if (magnetEnabled) {
                            activeSnapIndexRef.current = buildAlignmentIndex(
                                elements,
                                canvasConfig.width,
                                canvasConfig.height,
                                new Set(idsToMove)
                            );
                        }
                        lastSnapCacheRef.current = null;
                        const posMap: Record<string, { x: number; y: number }> = {};
                        idsToMove.forEach(mid => {
                            const node = stageRef.current?.findOne(`#${mid}`);
                            if (node) {
                                posMap[mid] = { x: node.x(), y: node.y() };
                            } else {
                                const mel = elements.find(item => item.id === mid);
                                if (mel) posMap[mid] = { x: mel.transform.x, y: mel.transform.y };
                            }
                        });
                        dragStartPositionsRef.current = posMap;
                    },
                    onDragMove: (e: any) => {
                        handleDragMove(e);
                        const id = el.id;
                        const startPos = dragStartPositionsRef.current[id];
                        if (!startPos) return;

                        const dx = e.target.x() - startPos.x;
                        const dy = e.target.y() - startPos.y;

                        Object.keys(dragStartPositionsRef.current).forEach(otherId => {
                            if (otherId === id) return;
                            const otherNode = stageRef.current?.findOne(`#${otherId}`);
                            const otherStart = dragStartPositionsRef.current[otherId];
                            if (otherNode && otherStart) {
                                otherNode.x(otherStart.x + dx);
                                otherNode.y(otherStart.y + dy);
                            }
                        });
                        trRef.current?.getLayer()?.batchDraw();
                    },
                    onDragEnd: (e: any) => {
                        activeGuidelinesKeyRef.current = '';
                        activeSnapIndexRef.current = null;
                        lastSnapCacheRef.current = null;
                        setGuidelines([]);
                        const id = el.id;
                        const startPos = dragStartPositionsRef.current[id];
                        const idsToUpdate = Object.keys(dragStartPositionsRef.current);

                        if (idsToUpdate.length > 1 && startPos) {
                            const dx = e.target.x() - startPos.x;
                            const dy = e.target.y() - startPos.y;

                            idsToUpdate.forEach(targetId => {
                                const targetStart = dragStartPositionsRef.current[targetId];
                                if (targetStart) {
                                    const mel = elements.find(item => item.id === targetId);
                                    updateElement(targetId, {
                                        transform: {
                                            ...mel?.transform,
                                            x: targetStart.x + dx,
                                            y: targetStart.y + dy
                                        }
                                    }, { coalesceKey: 'multi-drag' });
                                }
                            });
                        } else {
                            // Check if dragged image was dropped onto an image-frame container!
                            const draggedEl = elements.find(item => item.id === id);
                            if (draggedEl && draggedEl.type === 'image') {
                                const targetX = e.target.x();
                                const targetY = e.target.y();
                                const centerX = targetX + draggedEl.transform.width / 2;
                                const centerY = targetY + draggedEl.transform.height / 2;

                                const targetFrame = elements.slice().reverse().find(f => 
                                    f.id !== id &&
                                    f.type === 'image-frame' &&
                                    centerX >= f.transform.x &&
                                    centerX <= f.transform.x + f.transform.width &&
                                    centerY >= f.transform.y &&
                                    centerY <= f.transform.y + f.transform.height
                                );

                                if (targetFrame) {
                                    const imageSrc = draggedEl.content.src || draggedEl.content.originalSrc;
                                    updateElement(targetFrame.id, {
                                        content: {
                                            ...targetFrame.content,
                                            imageSrc: imageSrc,
                                            naturalWidth: draggedEl.content.naturalWidth,
                                            naturalHeight: draggedEl.content.naturalHeight
                                        }
                                    });
                                    deleteElements([draggedEl.id]);
                                    selectElements([targetFrame.id]);
                                    saveElementToLibrary({
                                        ...targetFrame,
                                        content: { ...targetFrame.content, imageSrc: imageSrc }
                                    }, 'Marcos de Imagen');
                                    useEditorStore.getState().triggerLibraryUpdate();
                                    dragStartPositionsRef.current = {};
                                    return;
                                }
                            }

                            handleDragEnd(e);
                        }
                        dragStartPositionsRef.current = {};
                    },
                    onTransform: (e: any) => {
                        const node = e.target;
                        const activeAnchor = trRef.current?.getActiveAnchor() || null;
                        if (activeAnchor) {
                            lastActiveAnchorRef.current = activeAnchor;
                        }
                        const sx = Math.abs(node.scaleX());
                        const sy = Math.abs(node.scaleY());
                        if (node.scaleX() < 0) node.scaleX(1);
                        if (node.scaleY() < 0) node.scaleY(1);
                        if (el.type === 'text') {
                            const isSideAnchor = activeAnchor === 'middle-left' || activeAnchor === 'middle-right';
                            if (isSideAnchor) {
                                node.setAttrs({
                                    width: Math.max(20, node.width() * sx),
                                    scaleX: 1,
                                    scaleY: 1
                                });
                            }
                        } else if (el.type === 'svg-shape' && el.style?.variant === 'line') {
                            const isVertical = el.style?.orientation === 'vertical';
                            if (isVertical) {
                                node.setAttrs({
                                    height: Math.max(10, node.height() * sy),
                                    scaleX: 1,
                                    scaleY: 1
                                });
                            } else {
                                node.setAttrs({
                                    width: Math.max(10, node.width() * sx),
                                    scaleX: 1,
                                    scaleY: 1
                                });
                            }
                        } else if (el.type === 'falling-petals') {
                            const clamped = clampFallingPetalsTransform(
                                {
                                    ...el.transform,
                                    x: Math.round(node.x()),
                                    y: Math.round(node.y()),
                                    width: Math.round((node.width() || el.transform.width) * sx),
                                    height: Math.round((node.height() || el.transform.height) * sy),
                                    rotation: 0,
                                },
                                canvasConfig.width,
                                canvasConfig.height
                            );
                            node.setAttrs({
                                x: clamped.x,
                                y: clamped.y,
                                width: clamped.width,
                                height: clamped.height,
                                rotation: 0,
                                scaleX: 1,
                                scaleY: 1,
                            });
                        }
                    }
                };

                if (el.type === 'svg-shape') {
                  const style = el.style || {};
                  const isDef = style.isDefaultStyle && docTheme;
                  const getCol = (defVal: any, propVal: any) => isDef ? defVal : propVal;
                  
                  const variant = style.variant || 'rectangle';
                  const isLine = variant === 'line';
                  const isCircle = variant === 'circle';
                  const isOval = variant === 'oval' || variant === 'ovalo';

                  // For Line: No fill
                  let fill = isLine ? 'transparent' : getCol(docTheme?.palette.primary, style.fill || '#cccccc');
                  if (isLine) fill = 'transparent';

                  // Stroke width and color defaults
                  let strokeWidth = typeof style.strokeWidth === 'number' ? style.strokeWidth : 0;
                  let stroke = style.stroke;

                  if (isLine) {
                    if (style.strokeWidth === undefined || style.strokeWidth <= 0) strokeWidth = 2;
                    if (!stroke || stroke === 'transparent') {
                      stroke = style.fill && style.fill !== 'transparent' ? style.fill : '#2D3748';
                    }
                  } else if (isCircle || isOval) {
                    if (style.strokeWidth === undefined && style.stroke === undefined) {
                      strokeWidth = 2;
                      stroke = '#2D3748';
                    }
                  } else {
                    if (stroke && stroke !== 'transparent' && style.strokeWidth === undefined) {
                      strokeWidth = 1;
                    }
                  }

                  if (stroke === 'transparent') {
                    strokeWidth = 0;
                  }

                  const w = Math.max(10, Math.abs(el.transform.width));
                  const h = Math.max(10, Math.abs(el.transform.height));
                  const cornerRadius = Math.max(0, Math.min(style.borderRadius || 0, w / 2, h / 2));
                  
                  const isGradient = style.gradientEnabled && !isLine;
                  const gradientProps = getGradientProps(style, w, h);

                  let innerShape;
                  if (isLine) {
                    const isVertical = style.orientation === 'vertical';
                    let lineDash: number[] | undefined;
                    if (style.lineStyle === 'dashed') {
                      lineDash = [Math.max(6, strokeWidth * 3), Math.max(4, strokeWidth * 2)];
                    } else if (style.lineStyle === 'dotted') {
                      lineDash = [1, Math.max(4, strokeWidth * 2)];
                    }
                    const cap = (style.lineCap as any) || (style.lineStyle === 'dotted' ? 'round' : 'round');
                    const points = isVertical ? [w / 2, 0, w / 2, h] : [0, h / 2, w, h / 2];

                    innerShape = (
                      <Line 
                        points={points} 
                        stroke={stroke} 
                        strokeWidth={strokeWidth} 
                        dash={lineDash}
                        lineCap={cap}
                        hitStrokeWidth={Math.max(28, strokeWidth + 20)}
                      />
                    );
                  } else if (isCircle) {
                    innerShape = (
                      <Circle 
                        x={w/2} 
                        y={h/2} 
                        radius={Math.max(1, Math.min(w, h)/2)} 
                        fill={fill !== 'transparent' ? fill : undefined}
                        stroke={stroke !== 'transparent' ? stroke : undefined}
                        strokeWidth={strokeWidth}
                        {...(isGradient ? gradientProps : {})}
                      />
                    );
                  } else if (isOval) {
                    innerShape = (
                      <Ellipse 
                        x={w/2} 
                        y={h/2} 
                        radiusX={Math.max(1, w/2)}
                        radiusY={Math.max(1, h/2)}
                        fill={fill !== 'transparent' ? fill : undefined}
                        stroke={stroke !== 'transparent' ? stroke : undefined}
                        strokeWidth={strokeWidth}
                        {...(isGradient ? gradientProps : {})}
                      />
                    );
                  } else if (variant === 'triangle') {
                    innerShape = (
                      <RegularPolygon 
                        x={w/2} 
                        y={h/2} 
                        sides={3} 
                        radius={Math.max(1, Math.min(w, h)/2)} 
                        fill={fill !== 'transparent' ? fill : undefined}
                        stroke={stroke !== 'transparent' ? stroke : undefined}
                        strokeWidth={strokeWidth}
                        {...(isGradient ? gradientProps : {})}
                      />
                    );
                  } else if (variant === 'pentagon') {
                    innerShape = (
                      <RegularPolygon 
                        x={w/2} 
                        y={h/2} 
                        sides={5} 
                        radius={Math.max(1, Math.min(w, h)/2)} 
                        fill={fill !== 'transparent' ? fill : undefined}
                        stroke={stroke !== 'transparent' ? stroke : undefined}
                        strokeWidth={strokeWidth}
                        {...(isGradient ? gradientProps : {})}
                      />
                    );
                  } else {
                    innerShape = (
                      <Rect 
                        width={w} 
                        height={h} 
                        cornerRadius={cornerRadius} 
                        fill={fill !== 'transparent' ? fill : undefined}
                        stroke={stroke !== 'transparent' ? stroke : undefined}
                        strokeWidth={strokeWidth}
                        {...(isGradient ? gradientProps : {})}
                      />
                    );
                  }
                  
                  return (
                    <Group key={el.id} {...commonProps}>
                      {innerShape}
                    </Group>
                  );
                }

                if (el.type === 'audio-player') {
                  const style = el.style || {};
                  const content = el.content || {};
                  const w = el.transform.width || 250;
                  const h = el.transform.height || 60;

                  const showBg = style.showBackground !== false;
                  const bgColor = style.backgroundColor || style.fill || '#EBEBEB';
                  const containerOpacity = (typeof style.containerOpacity === 'number' ? style.containerOpacity : (typeof style.opacity === 'number' ? style.opacity * 100 : 100)) / 100;
                  const playBtnColor = style.playButtonColor || style.accentColor || '#3B82F6';
                  const playIconColor = style.playIconColor || '#FFFFFF';
                  const iconColor = style.iconColor || style.color || style.titleColor || '#2D3748';
                  const titleText = content.title ?? 'Música de Fondo';
                  const borderRadius = style.borderRadius !== undefined ? style.borderRadius : 24;

                  const userButtonScale = typeof style.buttonSizeScale === 'number' ? style.buttonSizeScale : 1;
                  const btnRadius = Math.max(12, Math.min(Math.round(h * 0.45), Math.round(((h - 12) / 2) * userButtonScale)));
                  const btnX = 10 + btnRadius;
                  const btnY = h / 2;

                  const showTitle = style.showTitle !== false;
                  const titleColor = style.titleColor || iconColor;
                  const titleFontFamily = style.titleFontFamily || style.fontFamily || 'Montserrat, sans-serif';
                  const titleFontSize = style.titleFontSize || Math.max(10, Math.min(18, Math.round(h * 0.22)));

                  return (
                    <Group key={el.id} {...commonProps}>
                      {showBg && (
                        <Rect
                          width={w}
                          height={h}
                          cornerRadius={borderRadius}
                          fill={bgColor}
                          opacity={containerOpacity}
                          shadowColor="#000000"
                          shadowBlur={8}
                          shadowOpacity={0.12}
                          shadowOffsetY={3}
                        />
                      )}
                      {/* Play Button Circle (Proportional) */}
                      <Circle
                        x={btnX}
                        y={btnY}
                        radius={btnRadius}
                        fill={playBtnColor}
                      />
                      {/* Play Triangle Centered in Button */}
                      <RegularPolygon
                        x={btnX + btnRadius * 0.1}
                        y={btnY}
                        sides={3}
                        radius={btnRadius * 0.45}
                        fill={playIconColor}
                        rotation={90}
                      />
                      {/* Title Text */}
                      {showTitle && (
                        <KonvaText
                          x={btnX + btnRadius + 10}
                          y={Math.max(4, h / 2 - titleFontSize)}
                          text={titleText}
                          fontSize={titleFontSize}
                          fontStyle="bold"
                          fontFamily={titleFontFamily}
                          fill={titleColor}
                          width={Math.max(40, w - (btnX + btnRadius + 80))}
                          ellipsis={true}
                          wrap="none"
                        />
                      )}
                      {/* Equalizer Bars Preview */}
                      {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                        <Rect
                          key={idx}
                          x={btnX + btnRadius + 10 + idx * 5}
                          y={h / 2 + 3}
                          width={3}
                          height={[5, 10, 7, 12, 8, 11, 6][idx]}
                          fill={playBtnColor}
                          cornerRadius={1.5}
                          opacity={0.8}
                        />
                      ))}
                    </Group>
                  );
                }

                if (el.type === 'text') {
                    const style = el.style || {};
                    if (editingTextId === el.id) {
                      return (
                        <KonvaText
                            key={el.id}
                            {...commonProps}
                            opacity={0}
                            listening={false}
                            wrap="word"
                            text={editingTextValue}
                            width={el.transform.width}
                            fontSize={style.fontSize || 24}
                            fontFamily={style.fontFamily || 'Arial'}
                            fontStyle={`${style.fontStyle === 'italic' ? 'italic ' : ''}${style.fontWeight === 'bold' || style.fontWeight === 700 ? 'bold' : ''}`.trim() || 'normal'}
                            fill={style.fill || style.color || '#000000'}
                            align={style.align || 'left'}
                            letterSpacing={style.letterSpacing || 0}
                            lineHeight={style.lineHeight || 1.2}
                        />
                      );
                    }

                    let transformedText = el.content.text || '';
                    if (el.dataBinding && eventData) {
                      if (el.dataBinding.field === 'coupleNames' && eventData.coupleNames && eventData.coupleNames.length >= 2) {
                        transformedText = el.dataBinding.format
                          ? el.dataBinding.format.replace('{{0}}', eventData.coupleNames[0]).replace('{{1}}', eventData.coupleNames[1])
                          : `${eventData.coupleNames[0]} & ${eventData.coupleNames[1]}`;
                      } else if (el.dataBinding.field === 'eventDate' && eventData.eventDate) {
                        transformedText = formatSpanishDateLong(eventData.eventDate);
                      } else if (el.dataBinding.field === 'venueName') {
                        transformedText = eventData.venueName || eventData.receptionVenue?.name || '';
                      } else if (el.dataBinding.field === 'romanticQuote' && eventData.romanticQuote) {
                        transformedText = `"${eventData.romanticQuote}"`;
                      }
                    }

                    // Auto-substitute literal "Lugar" or venueName dataBinding with the configured reception salon/hacienda
                    const venueDisplayName = (eventData?.receptionVenue?.name?.trim() && eventData.receptionVenue.name.trim().toLowerCase() !== 'lugar')
                      ? eventData.receptionVenue.name.trim()
                      : ((eventData?.venueName && eventData.venueName.trim().toLowerCase() !== 'lugar')
                        ? eventData.venueName.trim()
                        : (eventData?.receptionVenue?.name?.trim() || ''));
                    if ((el.dataBinding?.field === 'venueName' || transformedText.trim().toLowerCase() === 'lugar') && venueDisplayName) {
                      transformedText = venueDisplayName;
                    }
                    if (style.textTransform === 'uppercase') transformedText = transformedText.toUpperCase();
                    else if (style.textTransform === 'lowercase') transformedText = transformedText.toLowerCase();
                    else if (style.textTransform === 'capitalize') transformedText = transformedText.replace(/\b\w/g, l => l.toUpperCase());
                    
                    const shadowProps = style.shadow?.enabled ? {
                        shadowColor: style.shadow.color || 'rgba(0,0,0,0.5)',
                        shadowBlur: style.shadow.blur || 5,
                        shadowOffsetX: style.shadow.offsetX || 2,
                        shadowOffsetY: style.shadow.offsetY || 2,
                        shadowOpacity: 1
                    } : {};

                    return (
                        <KonvaText
                            key={el.id}
                            ref={(node: any) => {
                              if (node) {
                                if (node.attrs.height !== undefined && node.attrs.height !== 'auto') {
                                  node.setAttr('height', undefined);
                                }
                                const measuredH = Math.round(node.height());
                                if (measuredH > 0 && Math.abs(measuredH - (el.transform.height || 0)) > 6) {
                                  setTimeout(() => {
                                    const cur = useEditorStore.getState().document?.pages?.[0]?.elements?.find(item => item.id === el.id);
                                    if (cur && Math.abs(measuredH - (cur.transform.height || 0)) > 6) {
                                      useEditorStore.getState().updateElement(
                                        el.id,
                                        { transform: { ...cur.transform, height: measuredH } },
                                        { recordHistory: false }
                                      );
                                    }
                                  }, 50);
                                }
                              }
                            }}
                            {...commonProps}
                            wrap="word"
                            text={transformedText}
                            width={el.transform.width}
                            fontSize={style.fontSize || 24}
                            fontFamily={style.fontFamily || 'Arial'}
                            fontStyle={`${style.fontStyle === 'italic' ? 'italic ' : ''}${style.fontWeight === 'bold' || style.fontWeight === 700 ? 'bold' : ''}`.trim() || 'normal'}
                            fill={!style.gradientEnabled ? (style.fill || style.color || '#000000') : undefined}
                            align={style.align || 'left'}
                            letterSpacing={style.letterSpacing || 0}
                            lineHeight={style.lineHeight || 1.2}
                            {...shadowProps}
                            {...getGradientProps(style, el.transform.width, style.fontSize || 24)}
                            onDblClick={(e: any) => {
                              e.cancelBubble = true;
                              startEditingText(el);
                            }}
                            onDblTap={(e: any) => {
                              e.cancelBubble = true;
                              startEditingText(el);
                            }}
                        />
                    );
                }

                if (el.type === 'image') {
                    return (
                        <Group key={el.id} {...commonProps}>
                            <URLImage image={el.content} width={el.transform.width} height={el.transform.height} />
                        </Group>
                    );
                }

                if (el.type === 'image-frame') {
                    const w = Math.max(0, el.transform.width);
                    const h = Math.max(0, el.transform.height);
                    const shapeVariant = el.content?.shapeVariant || 'rectangle';
                    const cornerRadius = Math.max(0, el.style?.cornerRadius ?? 24);
                    const stroke = el.style?.stroke || '#CBD5E1';
                    const strokeWidth = Math.max(0, el.style?.strokeWidth ?? 1);
                    const imageSrc = el.content?.imageSrc;

                    const clipFunc = (ctx: any) => {
                        if (shapeVariant === 'circle') {
                            const r = Math.max(0, Math.min(w, h) / 2);
                            ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2, false);
                        } else if (shapeVariant === 'oval') {
                            if (ctx.ellipse) {
                                ctx.ellipse(w / 2, h / 2, Math.max(0, w / 2), Math.max(0, h / 2), 0, 0, Math.PI * 2);
                            } else {
                                ctx.arc(w / 2, h / 2, Math.max(0, Math.min(w, h) / 2), 0, Math.PI * 2, false);
                            }
                        } else if (shapeVariant === 'arch') {
                            const r = Math.max(0, w / 2);
                            ctx.beginPath();
                            ctx.moveTo(0, h);
                            ctx.lineTo(0, r);
                            ctx.arc(r, r, r, Math.PI, 0, false);
                            ctx.lineTo(w, h);
                            ctx.closePath();
                        } else if (shapeVariant === 'heart') {
                            const topCurveHeight = h * 0.3;
                            ctx.beginPath();
                            ctx.moveTo(w / 2, h / 5);
                            ctx.bezierCurveTo(w / 2, 0, 0, 0, 0, topCurveHeight);
                            ctx.bezierCurveTo(0, (h + topCurveHeight) / 2, w / 2, (h + topCurveHeight) / 2, w / 2, h);
                            ctx.bezierCurveTo(w / 2, (h + topCurveHeight) / 2, w, (h + topCurveHeight) / 2, w, topCurveHeight);
                            ctx.bezierCurveTo(w, 0, w / 2, 0, w / 2, h / 5);
                            ctx.closePath();
                        } else {
                            const r = Math.max(0, Math.min(cornerRadius, w / 2, h / 2));
                            if (r <= 0) {
                                ctx.rect(0, 0, w, h);
                            } else {
                                ctx.beginPath();
                                ctx.moveTo(r, 0);
                                ctx.lineTo(w - r, 0);
                                ctx.quadraticCurveTo(w, 0, w, r);
                                ctx.lineTo(w, h - r);
                                ctx.quadraticCurveTo(w, h, w - r, h);
                                ctx.lineTo(r, h);
                                ctx.quadraticCurveTo(0, h, 0, h - r);
                                ctx.lineTo(0, r);
                                ctx.quadraticCurveTo(0, 0, r, 0);
                                ctx.closePath();
                            }
                        }
                    };

                    return (
                        <Group 
                            key={el.id} 
                            {...commonProps}
                            onDblClick={() => {
                                activeFrameTargetIdRef.current = el.id;
                                frameFileInputRef.current?.click();
                            }}
                            onDblTap={() => {
                                activeFrameTargetIdRef.current = el.id;
                                frameFileInputRef.current?.click();
                            }}
                        >
                            {/* Clipped content */}
                            <Group clipFunc={clipFunc}>
                                <Rect 
                                    x={0} 
                                    y={0} 
                                    width={w} 
                                    height={h} 
                                    fill={el.style?.fill || '#F8FAFC'} 
                                />
                                {imageSrc ? (
                                    <URLImage image={{ src: imageSrc }} width={w} height={h} />
                                ) : (
                                    <Group listening={false}>
                                        <KonvaText 
                                            x={10} 
                                            y={Math.max(10, h / 2 - 22)} 
                                            width={w - 20} 
                                            align="center" 
                                            text="🖼️ Doble clic para foto" 
                                            fontSize={Math.max(12, Math.min(16, w / 16))} 
                                            fontFamily="sans-serif"
                                            fill="#94A3B8" 
                                        />
                                        <KonvaText 
                                            x={10} 
                                            y={Math.max(34, h / 2 + 6)} 
                                            width={w - 20} 
                                            align="center" 
                                            text="(o arrastra una imagen)" 
                                            fontSize={Math.max(10, Math.min(12, w / 22))} 
                                            fontFamily="sans-serif"
                                            fill="#CBD5E1" 
                                        />
                                    </Group>
                                )}
                            </Group>

                            {/* Crisp shape border outline */}
                            {shapeVariant === 'circle' ? (
                                <Circle 
                                    x={w / 2} 
                                    y={h / 2} 
                                    radius={Math.min(w, h) / 2} 
                                    stroke={stroke} 
                                    strokeWidth={strokeWidth} 
                                    fill="transparent" 
                                    listening={false} 
                                />
                            ) : shapeVariant === 'oval' ? (
                                <Ellipse 
                                    x={w / 2} 
                                    y={h / 2} 
                                    radiusX={w / 2} 
                                    radiusY={h / 2} 
                                    stroke={stroke} 
                                    strokeWidth={strokeWidth} 
                                    fill="transparent" 
                                    listening={false} 
                                />
                            ) : shapeVariant === 'heart' ? (
                                <KonvaShape
                                    sceneFunc={(context, shape) => {
                                        const topCurveHeight = h * 0.3;
                                        context.beginPath();
                                        context.moveTo(w / 2, h / 5);
                                        context.bezierCurveTo(w / 2, 0, 0, 0, 0, topCurveHeight);
                                        context.bezierCurveTo(0, (h + topCurveHeight) / 2, w / 2, (h + topCurveHeight) / 2, w / 2, h);
                                        context.bezierCurveTo(w / 2, (h + topCurveHeight) / 2, w, (h + topCurveHeight) / 2, w, topCurveHeight);
                                        context.bezierCurveTo(w, 0, w / 2, 0, w / 2, h / 5);
                                        context.closePath();
                                        context.fillStrokeShape(shape);
                                    }}
                                    stroke={stroke}
                                    strokeWidth={strokeWidth}
                                    fill="transparent"
                                    listening={false}
                                />
                            ) : (
                                <Rect 
                                    x={0} 
                                    y={0} 
                                    width={w} 
                                    height={h} 
                                    cornerRadius={shapeVariant === 'arch' ? [Math.max(0, Math.min(w / 2, h / 2)), Math.max(0, Math.min(w / 2, h / 2)), 0, 0] : Math.max(0, Math.min(cornerRadius, w / 2, h / 2))} 
                                    stroke={stroke} 
                                    strokeWidth={strokeWidth} 
                                    fill="transparent" 
                                    listening={false} 
                                />
                            )}
                        </Group>
                    );
                }
                
                if (el.type === 'countdown-widget') {
                    return (
                        <CanvasCountdown key={el.id} el={el} commonProps={commonProps} theme={docTheme} />
                    );
                }
                
                if (el.type === 'interactive-button') {
                    return (
                        <CanvasInteractiveButton key={el.id} el={el} commonProps={commonProps} theme={docTheme} />
                    );
                }

                if (el.type === 'event-ceremony-card' || el.type === 'event-reception-card') {
                    return (
                        <CanvasEventCard key={el.id} el={el} commonProps={commonProps} theme={docTheme} />
                    );
                }

                if (el.type === 'dress-code-card') {
                    return (
                        <CanvasDressCode key={el.id} el={el} commonProps={commonProps} theme={docTheme} />
                    );
                }

                if (el.type === 'wishes-wall-card') {
                    return (
                        <CanvasWishesWall key={el.id} el={el} commonProps={commonProps} theme={docTheme} />
                    );
                }

                if (el.type === 'couple-quote-contacts-card') {
                    return (
                        <CanvasCoupleContacts key={el.id} el={el} commonProps={commonProps} theme={docTheme} />
                    );
                }

                if (el.type === 'falling-petals') {
                    if (el.visible === false) return null;
                    const clampedArea = clampFallingPetalsTransform(
                        { ...el.transform, x: safeX, y: safeY, width: safeW, height: safeH, rotation: 0, scaleX: 1, scaleY: 1 },
                        canvasConfig.width,
                        canvasConfig.height
                    );
                    const isAreaSelected = selectedElementIds.includes(el.id);
                    const badgeW = Math.min(clampedArea.width, 220);
                    const badgeH = 24;

                    return (
                        <Group
                            key={el.id}
                            {...commonProps}
                            x={clampedArea.x}
                            y={clampedArea.y}
                            width={clampedArea.width}
                            height={clampedArea.height}
                            rotation={0}
                        >
                            {/* Interactive hit region for selecting/moving/resizing the rectangular animation area */}
                            <Rect
                                x={0}
                                y={0}
                                width={clampedArea.width}
                                height={clampedArea.height}
                                fill="rgba(255, 183, 197, 0.002)"
                            />
                            {/* Visual rectangle controls ONLY appear in the editor when the element is selected */}
                            {isAreaSelected && (
                                <Group listening={false}>
                                    <Rect
                                        x={0}
                                        y={0}
                                        width={clampedArea.width}
                                        height={clampedArea.height}
                                        fill="rgba(244, 143, 177, 0.07)"
                                        stroke="#EC4899"
                                        strokeWidth={1.8 / scale}
                                        dash={[8 / scale, 5 / scale]}
                                        listening={false}
                                    />
                                    <Rect
                                        x={8}
                                        y={8}
                                        width={badgeW}
                                        height={badgeH}
                                        cornerRadius={6}
                                        fill="rgba(236, 72, 153, 0.88)"
                                        listening={false}
                                    />
                                    <KonvaText
                                        x={14}
                                        y={14}
                                        width={badgeW - 12}
                                        text={`🌸 Área Pétalos (${clampedArea.width}×${clampedArea.height}px)`}
                                        fontSize={11}
                                        fontStyle="bold"
                                        fontFamily="sans-serif"
                                        fill="#FFFFFF"
                                        listening={false}
                                    />
                                </Group>
                            )}
                        </Group>
                    );
                }

                return null;
            })}
          </Group>
        </Layer>

        {/* LAYER 3: Selection Transformer, Guidelines & Marquee Overlay */}
        <Layer>
          <Group x={stageX} y={stageY} scaleX={scale} scaleY={scale} listening={false}>
            {/* Alignment Guidelines */}
            {guidelines.map((g, i) => {
                const isCenter = g.isCanvasCenter;
                const isSnapped = g.isSnapped !== false;
                const strokeColor = isCenter ? (isSnapped ? "#E11D48" : "rgba(225, 29, 72, 0.45)") : "#EC4899";
                const strokeWidth = (isCenter ? (isSnapped ? 2.5 : 1.5) : 1.5) / scale;
                const dashPattern = isCenter ? (isSnapped ? [6 / scale, 3 / scale] : [4 / scale, 4 / scale]) : [4 / scale, 4 / scale];

                return (
                  <Line 
                    key={`guide-${i}`} 
                    name="guideline" 
                    points={g.points} 
                    stroke={strokeColor} 
                    strokeWidth={strokeWidth} 
                    dash={dashPattern} 
                    listening={false}
                    perfectDrawEnabled={false}
                  />
                );
            })}
          </Group>
          {(() => {
            const selectedEl = selectedElementIds.length === 1 ? elements.find(e => e.id === selectedElementIds[0]) : null;
            const isSelectedLine = selectedEl?.type === 'svg-shape' && selectedEl?.style?.variant === 'line';
            const isSelectedLineVertical = selectedEl?.style?.orientation === 'vertical';
            const isSelectedText = selectedEl?.type === 'text';
            const isSelectedImage = selectedEl?.type === 'image' || selectedEl?.type === 'image-frame';
            const isSelectedFallingPetals = selectedEl?.type === 'falling-petals';

            return (
              <Transformer 
                ref={trRef} 
                flipEnabled={false} 
                rotateEnabled={!isSelectedFallingPetals}
                keepRatio={isSelectedImage}
                enabledAnchors={
                  isSelectedLine
                    ? (isSelectedLineVertical ? ['top-center', 'bottom-center'] : ['middle-left', 'middle-right'])
                    : isSelectedText
                      ? ['middle-left', 'middle-right', 'top-left', 'top-right', 'bottom-left', 'bottom-right']
                      : isSelectedImage
                        ? ['top-left', 'top-right', 'bottom-left', 'bottom-right']
                        : undefined
                }
                boundBoxFunc={(oldBox, newBox) => { 
                  if (isSelectedLine) {
                    if (isSelectedLineVertical && newBox.height < 10) return oldBox;
                    if (!isSelectedLineVertical && newBox.width < 10) return oldBox;
                    return newBox;
                  }
                  if (isSelectedFallingPetals) {
                    const minStageX = stageX;
                    const minStageY = stageY;
                    const maxStageX = stageX + canvasConfig.width * scale;
                    const maxStageY = stageY + canvasConfig.height * scale;
                    const minW = Math.min(40 * scale, canvasConfig.width * scale);
                    const minH = Math.min(40 * scale, canvasConfig.height * scale);

                    let bx = Math.max(minStageX, newBox.x);
                    let by = Math.max(minStageY, newBox.y);
                    let bw = newBox.width - (bx - newBox.x);
                    let bh = newBox.height - (by - newBox.y);

                    if (bx + bw > maxStageX) bw = maxStageX - bx;
                    if (by + bh > maxStageY) bh = maxStageY - by;

                    if (bw < minW || bh < minH) return oldBox;
                    return { ...newBox, x: bx, y: by, width: bw, height: bh, rotation: 0 };
                  }
                  if (newBox.width < 10 || newBox.height < 10) return oldBox; 
                  return newBox; 
                }} 
                onTransformEnd={() => {
                  const stage = stageRef.current;
                  if (!stage) return;
                  const nodes = trRef.current ? trRef.current.nodes() : [];
                  const targetNodes = nodes.length > 0 ? nodes : selectedElementIds.map(id => stage.findOne(`#${id}`)).filter(Boolean);
                  const anchorUsed = lastActiveAnchorRef.current;
                  lastActiveAnchorRef.current = null;

                  targetNodes.forEach((node: any) => {
                    const id = node.id();
                    const sx = Math.abs(node.scaleX()) || 1;
                    const sy = Math.abs(node.scaleY()) || 1;
                    const el = elements.find(item => item.id === id);
                    if (el) {
                      const isLine = el.type === 'svg-shape' && el.style?.variant === 'line';
                      const isVertical = isLine && el.style?.orientation === 'vertical';
                      const isText = el.type === 'text';

                      if (isText) {
                        const isCorner = anchorUsed === 'top-left' || anchorUsed === 'top-right' || anchorUsed === 'bottom-left' || anchorUsed === 'bottom-right';
                        const currentFontSize = el.style?.fontSize || 24;
                        const scaleFactor = (sx !== 1) ? sx : sy;
                        
                        let newFontSize = currentFontSize;
                        let newW = Math.max(20, Math.round(node.width() * sx));

                        if (isCorner && Math.abs(scaleFactor - 1) > 0.02) {
                          newFontSize = Math.max(8, Math.min(200, Math.round(currentFontSize * scaleFactor)));
                        }

                        // Reset node scale and clear fixed height
                        node.scaleX(1);
                        node.scaleY(1);
                        node.width(newW);
                        node.setAttr('height', undefined);

                        if (isCorner && newFontSize !== currentFontSize) {
                          node.fontSize(newFontSize);
                        }

                        // Measure actual auto height of all lines of text
                        const autoH = Math.max(20, Math.round(node.height()));

                        updateElement(id, {
                          transform: {
                            ...el.transform,
                            x: Math.round(node.x()),
                            y: Math.round(node.y()),
                            width: newW,
                            height: autoH,
                            rotation: Math.round(node.rotation()),
                            scaleX: 1,
                            scaleY: 1
                          },
                          style: {
                            ...el.style,
                            fontSize: newFontSize
                          }
                        });
                      } else {
                        // Images, shapes, containers, buttons, cards, etc.
                        let newW, newH;

                        const isImageType = el.type === 'image' || el.type === 'image-frame';

                        if (isImageType) {
                          // Use the explicit transform dimensions from state as the base
                          const baseW = el.transform.width || 100;
                          const baseH = el.transform.height || 100;
                          
                          // Force uniform scaling even if transformer allowed distortion
                          const scale = Math.max(sx, sy);
                          
                          newW = Math.max(10, Math.round(baseW * scale));
                          newH = Math.max(10, Math.round(baseH * scale));

                          // Determine natural ratio for auto-correction
                          const natW = el.content?.naturalWidth || el.content?.width;
                          const natH = el.content?.naturalHeight || el.content?.height;
                          
                          if (natW && natH) {
                            const natRatio = natW / natH;
                            const curRatio = newW / newH;
                            // If the ratio deviates significantly or if this is a standard image, snap to natural
                            if (el.type === 'image' || Math.abs(curRatio - natRatio) > 0.05) {
                               newH = Math.round(newW / natRatio);
                            }
                          }
                        } else if (el.type === 'countdown-widget') {
                          const scaleFactor = (sx !== 1) ? sx : sy;
                          const currentNumSize = el.style?.numberSize || 24;
                          const currentLabelSize = el.style?.labelSize || 10;
                          const currentTitleSize = el.style?.titleFontSize || 14;

                          const newNumSize = Math.max(8, Math.min(200, Math.round(currentNumSize * scaleFactor)));
                          const newLabelSize = Math.max(6, Math.min(100, Math.round(currentLabelSize * scaleFactor)));
                          const newTitleSize = Math.max(6, Math.min(120, Math.round(currentTitleSize * scaleFactor)));

                          newW = Math.max(80, Math.round((el.transform.width || 120) * sx));
                          newH = Math.max(40, Math.round((el.transform.height || 50) * sy));

                          node.scaleX(1);
                          node.scaleY(1);
                          node.width(newW);
                          node.height(newH);

                          updateElement(id, {
                            transform: {
                              ...el.transform,
                              x: Math.round(node.x()),
                              y: Math.round(node.y()),
                              width: newW,
                              height: newH,
                              rotation: Math.round(node.rotation()),
                              scaleX: 1,
                              scaleY: 1
                            },
                            style: {
                              ...el.style,
                              numberSize: newNumSize,
                              labelSize: newLabelSize,
                              titleFontSize: newTitleSize
                            }
                          });
                          return;
                        } else {
                          newW = Math.max(10, Math.round((el.transform.width || 100) * sx));
                          newH = Math.max(10, Math.round((el.transform.height || 100) * sy));
                        }

                        node.scaleX(1);
                        node.scaleY(1);
                        node.width(newW);
                        node.height(newH);

                        updateElement(id, {
                          transform: {
                            ...el.transform,
                            x: Math.round(node.x()),
                            y: Math.round(node.y()),
                            width: newW,
                            height: newH,
                            rotation: Math.round(node.rotation()),
                            scaleX: 1,
                            scaleY: 1
                          }
                        });
                      }
                    } else {
                      node.scaleX(1);
                      node.scaleY(1);
                    }
                  });
                  trRef.current?.getLayer()?.batchDraw();
                }}
              />
            );
          })()}

          {/* Marquee Selection Rectangle */}
          {selectionBox && (
            <Rect
              x={selectionBox.x}
              y={selectionBox.y}
              width={selectionBox.width}
              height={selectionBox.height}
              fill="rgba(59, 130, 246, 0.15)"
              stroke="#3B82F6"
              strokeWidth={1}
              dash={[4, 3]}
              listening={false}
            />
          )}
        </Layer>
      </Stage>

      {/* Isolated Particle Rendering Layer for "Pétalos cayendo" superimposed over the canvas without blocking pointer events */}
      {elements.some(el => el.type === 'falling-petals' && el.visible !== false) && (
        <div
          data-editor-falling-petals-layer="true"
          style={{
            position: 'absolute',
            left: `${stageX}px`,
            top: `${stageY}px`,
            width: `${canvasConfig.width}px`,
            height: `${canvasConfig.height}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            pointerEvents: 'none',
            overflow: 'hidden',
            zIndex: 20,
          }}
        >
          {elements
            .filter(el => el.type === 'falling-petals' && el.visible !== false)
            .map((el) => {
              const clamped = clampFallingPetalsTransform(
                el.transform,
                canvasConfig.width,
                canvasConfig.height
              );
              const rawOp = el.style?.opacity;
              const safeOp = typeof rawOp === 'number' && !isNaN(rawOp) ? Math.max(0, Math.min(1, rawOp)) : 1;
              return (
                <div
                  key={`editor-petals-${el.id}`}
                  style={{
                    position: 'absolute',
                    left: `${clamped.x}px`,
                    top: `${clamped.y}px`,
                    width: `${clamped.width}px`,
                    height: `${clamped.height}px`,
                    overflow: 'hidden',
                    clipPath: 'inset(0px)',
                    WebkitClipPath: 'inset(0px)',
                    pointerEvents: 'none',
                    opacity: safeOp,
                  }}
                >
                  <DOMFallingPetals
                    element={el}
                    width={clamped.width}
                    height={clamped.height}
                  />
                </div>
              );
            })}
        </div>
      )}

      <input
        type="file"
        ref={frameFileInputRef}
        className="hidden"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          const targetId = activeFrameTargetIdRef.current;
          if (file && targetId) {
            const currentEvtId = eventData?.eventId || 'default';
            processAndOptimizeImage(file, 1200, 0.85).then(({ dataUrl }) => {
              const img = new window.Image();
              img.onload = () => {
                const targetEl = elements.find(el => el.id === targetId);
                updateElement(targetId, {
                  content: {
                    ...targetEl?.content,
                    imageSrc: dataUrl,
                    naturalWidth: img.width,
                    naturalHeight: img.height
                  }
                });
                if (targetEl) {
                  saveElementToLibrary({
                    ...targetEl,
                    content: {
                      ...targetEl.content,
                      imageSrc: dataUrl
                    }
                  }, 'Formas con Foto');
                  useEditorStore.getState().triggerLibraryUpdate();
                }

                // Background upload to Firebase Storage for multi-device persistence
                uploadImageToCloudStorage(file, `weddingcraft_images/${currentEvtId}`).then(({ url, isCloudStorage }) => {
                  if (isCloudStorage && url) {
                    const latestEl = useEditorStore.getState().document.pages[0].elements.find(el => el.id === targetId);
                    updateElement(targetId, {
                      content: {
                        ...latestEl?.content,
                        imageSrc: url
                      }
                    });
                  }
                }).catch(err => console.warn('Background storage upload error:', err));
              };
              img.src = dataUrl;
            }).catch(err => console.error('Error optimizing frame image:', err));
          }
          e.target.value = '';
        }}
      />

      {editingTextId && (() => {
        const el = elements.find(e => e.id === editingTextId);
        if (!el || el.type !== 'text') return null;
        const transform = el.transform;
        const style = el.style || {};
        const inputX = stageX + transform.x * scale;
        const inputY = stageY + transform.y * scale;
        const inputW = Math.max(60, transform.width * scale);
        const inputMinH = Math.max(24, (transform.height || 40) * scale);

        const commitInlineEdit = () => {
          const updatedText = editingTextValue;
          const initialResolved = getResolvedText(el);
          setEditingTextId(null);
          if (updatedText !== initialResolved) {
            updateElement(el.id, {
              content: { ...el.content, text: updatedText },
              ...(el.dataBinding ? { dataBinding: undefined } : {})
            });
          }
        };

        return (
          <textarea
            ref={inlineTextareaRef}
            autoFocus
            value={editingTextValue}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onFocus={(e) => {
              const len = e.currentTarget.value.length;
              e.currentTarget.setSelectionRange(len, len);
            }}
            onChange={(e) => setEditingTextValue(e.target.value)}
            onBlur={commitInlineEdit}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                commitInlineEdit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setEditingTextId(null);
              }
            }}
            className="wc-inline-text-editor absolute z-50 resize-none outline-none overflow-hidden"
            style={{
              left: `${inputX}px`,
              top: `${inputY}px`,
              width: `${inputW}px`,
              minHeight: `${inputMinH}px`,
              fontSize: `${Math.max(10, (style.fontSize || 24) * scale)}px`,
              fontFamily: style.fontFamily || 'Arial',
              fontWeight: style.fontWeight || 'normal',
              fontStyle: style.fontStyle || 'normal',
              letterSpacing: `${(style.letterSpacing || 0) * scale}px`,
              lineHeight: style.lineHeight || 1.2,
              textTransform: style.textTransform || 'none',
              color: style.fill || style.color || '#000000',
              textAlign: style.align || 'left',
              transform: transform.rotation ? `rotate(${transform.rotation}deg)` : undefined,
              transformOrigin: 'top left'
            }}
          />
        );
      })()}

      {/* Mini Barra Flotante Contextual aislada para no re-renderizar el Stage al hacer scroll */}
      <FloatingSelectionBar
        containerRef={containerRef}
        elements={elements}
        selectedElementIds={selectedElementIds}
        stageX={stageX}
        stageY={stageY}
        scale={scale}
        stageSize={stageSize}
        editingTextId={editingTextId}
        startEditingText={startEditingText}
        duplicateElements={duplicateElements}
        updateElement={updateElement}
        deleteElements={deleteElements}
        onOpenProperties={onOpenProperties}
      />
    </div>
  );
};
