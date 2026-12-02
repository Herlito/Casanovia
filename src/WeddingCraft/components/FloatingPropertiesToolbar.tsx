import React from 'react';
import { useEditorStore } from '../store/useEditorStore';
import {
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  Copy,
  Lock,
  Unlock,
  Wand2,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  Group as GroupIcon,
  Ungroup
} from 'lucide-react';
import { FontPicker } from './FontPicker';
import { recolorSvg, extractSvgTextFromSrc } from '../lib/svgUtils';

interface FloatingPropertiesToolbarProps {
  onOpenProperties?: () => void;
  onOpenAnimations?: () => void;
}

export const FloatingPropertiesToolbar: React.FC<FloatingPropertiesToolbarProps> = ({
  onOpenProperties,
  onOpenAnimations
}) => {
  const selectedElementIds = useEditorStore((s) => s.selectedElementIds);
  const elements = useEditorStore((s) => s.document.pages[0]?.elements || []);
  const canvasConfig = useEditorStore((s) => s.document.canvas) || {
    width: 720,
    height: 980,
    backgroundColor: '#EBEBEB',
    webBackgroundColor: '#EBEBEB'
  };
  const updateElement = useEditorStore((s) => s.updateElement);
  const updateCanvas = useEditorStore((s) => s.updateCanvas);
  const deleteElements = useEditorStore((s) => s.deleteElements);
  const duplicateElements = useEditorStore((s) => s.duplicateElements);
  const groupElements = useEditorStore((s) => s.groupElements);
  const ungroupElements = useEditorStore((s) => s.ungroupElements);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);

  // Estado sin selección: barra rápida de contexto del lienzo (sin cubrir el área de diseño)
  if (selectedElementIds.length === 0) {
    return (
      <div className="hidden md:flex items-center justify-between gap-3 px-4 py-1.5 bg-white border-b border-slate-200 shrink-0 min-h-[46px] overflow-x-auto wc-thin-scroll select-none">
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
            Lienzo
          </span>

          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            {[
              { label: 'Móvil 375', width: 375 },
              { label: 'Web 720', width: 720 },
              { label: 'Amplia 900', width: 900 }
            ].map((preset) => (
              <button
                key={preset.width}
                type="button"
                onClick={() => updateCanvas({ width: preset.width })}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  canvasConfig.width === preset.width
                    ? 'bg-white text-[#6A2534] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 font-medium tabular-nums">
            {canvasConfig.width} × {canvasConfig.height} px
          </span>

          <div className="w-px h-5 bg-slate-200 mx-0.5" />

          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer whitespace-nowrap" title="Color de fondo de la invitación">
            <span>Fondo:</span>
            <input
              type="color"
              value={(canvasConfig.backgroundColor || '#EBEBEB').startsWith('#') ? (canvasConfig.backgroundColor || '#EBEBEB') : '#EBEBEB'}
              onChange={(e) => updateCanvas({ backgroundColor: e.target.value }, { coalesceKey: 'canvas-bg-color' })}
              className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
            />
          </label>

          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer whitespace-nowrap" title="Fondo exterior de Web Invitados">
            <span>Web:</span>
            <input
              type="color"
              value={(canvasConfig.webBackgroundColor || '#EBEBEB').startsWith('#') ? (canvasConfig.webBackgroundColor || '#EBEBEB') : '#EBEBEB'}
              onChange={(e) => updateCanvas({ webBackgroundColor: e.target.value }, { coalesceKey: 'canvas-web-bg' })}
              className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => onOpenProperties?.()}
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#6A2534]" />
          <span>Propiedades del lienzo</span>
        </button>
      </div>
    );
  }

  const selectedElement = elements.find((el) => el.id === selectedElementIds[0]);
  if (!selectedElement) return null;

  const isMulti = selectedElementIds.length > 1;
  const selectedList = elements.filter((el) => selectedElementIds.includes(el.id));
  const hasAnyGrouped = selectedList.some((el) => el.parentGroup);

  const handleUpdateStyle = (key: string, val: any, coalesce = false) => {
    const latestElements = useEditorStore.getState().document?.pages?.[0]?.elements || elements;
    selectedElementIds.forEach((id) => {
      const el = latestElements.find((e) => e.id === id);
      if (!el) return;
      const opts = coalesce ? { coalesceKey: `ftb-${id}-${key}` } : undefined;
      if (key === 'fontSize' && el.type === 'text' && typeof val === 'number' && val > 0) {
        const oldSize = el.style?.fontSize || 24;
        const ratio = val / oldSize;
        const newH = Math.max(20, Math.round((el.transform.height || 40) * ratio));
        updateElement(id, {
          style: {
            ...el.style,
            [key]: val
          },
          transform: {
            ...el.transform,
            height: newH
          }
        }, opts);
      } else {
        updateElement(id, {
          style: {
            ...el.style,
            [key]: val
          }
        }, opts);
      }
    });
  };

  const handleUpdateTextColor = (color: string) => {
    const latestElements = useEditorStore.getState().document?.pages?.[0]?.elements || elements;
    selectedElementIds.forEach((id) => {
      const el = latestElements.find((e) => e.id === id);
      if (!el) return;
      updateElement(id, {
        style: {
          ...el.style,
          fill: color,
          color
        }
      }, { coalesceKey: `ftb-${id}-textcolor` });
    });
  };

  const handleSvgColorChange = (color: string) => {
    const latestElements = useEditorStore.getState().document?.pages?.[0]?.elements || elements;
    selectedElementIds.forEach((id) => {
      const el = latestElements.find((e) => e.id === id);
      if (!el) return;
      const currentContent = el.content || {};
      const rawSvg =
        currentContent.rawSvgText ||
        currentContent.svgText ||
        extractSvgTextFromSrc(currentContent.src) ||
        '';
      if (!rawSvg) {
        updateElement(id, { style: { ...el.style, fill: color } }, { coalesceKey: `ftb-${id}-svgfill` });
        return;
      }
      const { svgText: newSvg, dataUrl: newSrc } = recolorSvg(rawSvg, color);
      updateElement(id, {
        style: { ...el.style, fill: color },
        content: {
          ...currentContent,
          isSvg: true,
          rawSvgText: currentContent.rawSvgText || rawSvg,
          svgText: newSvg,
          src: newSrc,
          originalSrc: currentContent.originalSrc || newSrc
        }
      }, { coalesceKey: `ftb-${id}-svgfill` });
    });
  };

  const isText = selectedElement.type === 'text';
  const isButton = selectedElement.type === 'interactive-button';
  const isCountdown = selectedElement.type === 'countdown-widget';
  const isAudio = selectedElement.type === 'audio-player';
  const isImage = selectedElement.type === 'image';
  const isFrame = selectedElement.type === 'image-frame';
  const isShape = selectedElement.type === 'svg-shape';
  const isFallingPetals = selectedElement.type === 'falling-petals';
  const isEventCard =
    selectedElement.type === 'event-ceremony-card' ||
    selectedElement.type === 'event-reception-card' ||
    selectedElement.type === 'dress-code-card' ||
    selectedElement.type === 'wishes-wall-card' ||
    selectedElement.type === 'couple-quote-contacts-card';

  const getTypeLabel = () => {
    if (isMulti) return `${selectedElementIds.length} seleccionados`;
    if (isText) return 'Texto';
    if (isButton) return 'Botón';
    if (isCountdown) return 'Cuenta regresiva';
    if (isAudio) return 'Audio';
    if (isFallingPetals) return 'Pétalos cayendo';
    if (isFrame) return 'Contenedor';
    if (isShape) return selectedElement.style?.variant === 'line' ? 'Línea' : 'Forma';
    if (isImage) return selectedElement.content?.isSvg ? 'Objeto SVG' : 'Imagen';
    if (isEventCard) return 'Tarjeta evento';
    return 'Elemento';
  };

  const textDisplayColor =
    selectedElement.style?.fill || selectedElement.style?.color || '#2D3748';

  return (
    <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-1.5 bg-white border-b border-slate-200 shrink-0 min-h-[46px] overflow-x-auto wc-thin-scroll select-none text-slate-800">
      <div className="flex items-center gap-2 shrink-0">
        {/* Element Type Label */}
        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F5EFF1] text-[#6A2534] shrink-0 whitespace-nowrap">
          {getTypeLabel()}
        </span>

        <div className="w-px h-5 bg-slate-200 shrink-0" />

        {/* Multi-selection actions */}
        {isMulti && (
          <>
            <button
              type="button"
              onClick={() => groupElements(selectedElementIds)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <GroupIcon className="w-3.5 h-3.5 text-blue-600" />
              <span>Agrupar</span>
            </button>
            {hasAnyGrouped && (
              <button
                type="button"
                onClick={() => ungroupElements(selectedElementIds)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Ungroup className="w-3.5 h-3.5 text-amber-600" />
                <span>Desagrupar</span>
              </button>
            )}
          </>
        )}

        {/* Text / Button Typography Controls (Single selection) */}
        {!isMulti && (isText || isButton) && (
          <>
            <div className="w-36 shrink-0">
              <FontPicker
                value={selectedElement.style?.fontFamily || ''}
                onChange={(font) => handleUpdateStyle('fontFamily', font)}
                onCaseChange={(c) => handleUpdateStyle('textTransform', c)}
                currentCase={selectedElement.style?.textTransform || 'none'}
              />
            </div>

            <div className="flex items-center gap-1 shrink-0" title="Tamaño de fuente">
              <input
                type="number"
                min={8}
                max={140}
                value={selectedElement.style?.fontSize || 16}
                onChange={(e) => handleUpdateStyle('fontSize', Number(e.target.value))}
                className="w-12 h-7 text-xs px-1.5 text-center border border-slate-200 bg-slate-50 rounded-md font-semibold text-slate-800 outline-none focus:border-[#6A2534]/50 tabular-nums"
              />
            </div>

            <label className="shrink-0 flex items-center cursor-pointer" title="Color de texto">
              <input
                type="color"
                value={
                  isText
                    ? textDisplayColor
                    : selectedElement.style?.color || '#FFFFFF'
                }
                onChange={(e) =>
                  isText
                    ? handleUpdateTextColor(e.target.value)
                    : handleUpdateStyle('color', e.target.value)
                }
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>

            {/* Bold */}
            <button
              type="button"
              onClick={() => {
                const currentWeight = selectedElement.style?.fontWeight;
                const nextWeight =
                  currentWeight === 'bold' || currentWeight === 700 ? 'normal' : 'bold';
                handleUpdateStyle('fontWeight', nextWeight);
              }}
              className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                selectedElement.style?.fontWeight === 'bold' ||
                selectedElement.style?.fontWeight === 700
                  ? 'bg-[#F5EFF1] border-[#6A2534]/40 text-[#6A2534]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
              title="Negrita"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>

            {/* Italic */}
            <button
              type="button"
              onClick={() => {
                const currentStyle = selectedElement.style?.fontStyle;
                const nextStyle = currentStyle === 'italic' ? 'normal' : 'italic';
                handleUpdateStyle('fontStyle', nextStyle);
              }}
              className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                selectedElement.style?.fontStyle === 'italic'
                  ? 'bg-[#F5EFF1] border-[#6A2534]/40 text-[#6A2534]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
              title="Cursiva"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>

            {/* Align */}
            <div className="flex items-center gap-0.5 shrink-0 bg-slate-100 p-0.5 rounded-md border border-slate-200">
              {(['left', 'center', 'right'] as const).map((align) => (
                <button
                  key={align}
                  type="button"
                  onClick={() => handleUpdateStyle('align', align)}
                  className={`p-1 rounded transition-colors cursor-pointer ${
                    selectedElement.style?.align === align
                      ? 'bg-white text-[#6A2534] shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                  title={`Alinear (${align})`}
                >
                  {align === 'left' && <AlignLeft className="w-3.5 h-3.5" />}
                  {align === 'center' && <AlignCenter className="w-3.5 h-3.5" />}
                  {align === 'right' && <AlignRight className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>

            {isText && (
              <>
                <div className="flex items-center gap-1 shrink-0" title="Espaciado entre letras (px)">
                  <span className="text-[11px] text-slate-500 font-medium">Esp:</span>
                  <input
                    type="number"
                    min={-2}
                    max={20}
                    step={0.5}
                    value={selectedElement.style?.letterSpacing ?? 0}
                    onChange={(e) =>
                      handleUpdateStyle('letterSpacing', parseFloat(e.target.value) || 0)
                    }
                    className="w-11 h-7 text-xs px-1 text-center border border-slate-200 bg-slate-50 rounded-md font-semibold text-slate-800 outline-none tabular-nums"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const enabled = !selectedElement.style?.shadow?.enabled;
                    handleUpdateStyle('shadow', {
                      ...selectedElement.style?.shadow,
                      enabled,
                      color: selectedElement.style?.shadow?.color || 'rgba(0,0,0,0.45)',
                      blur: selectedElement.style?.shadow?.blur ?? 5,
                      offsetX: selectedElement.style?.shadow?.offsetX ?? 2,
                      offsetY: selectedElement.style?.shadow?.offsetY ?? 2
                    });
                  }}
                  className={`px-2 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedElement.style?.shadow?.enabled
                      ? 'bg-[#F5EFF1] border-[#6A2534]/40 text-[#6A2534]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                  title="Activar o desactivar sombra de texto"
                >
                  Sombra
                </button>
              </>
            )}

            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* Button Background Color & Radius */}
        {!isMulti && isButton && (
          <>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium whitespace-nowrap" title="Color de fondo del botón">
              <span>Fondo:</span>
              <input
                type="color"
                value={selectedElement.style?.backgroundColor || '#2D3748'}
                onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* Line Shape Controls */}
        {!isMulti && isShape && selectedElement.style?.variant === 'line' && (
          <>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Color de línea">
              <span>Línea:</span>
              <input
                type="color"
                value={selectedElement.style?.stroke || '#2D3748'}
                onChange={(e) => handleUpdateStyle('stroke', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <div className="flex items-center gap-1 shrink-0" title="Grosor de línea">
              <span className="text-xs text-slate-600 font-medium">Grosor:</span>
              <input
                type="number"
                min={1}
                max={50}
                value={selectedElement.style?.strokeWidth ?? 2}
                onChange={(e) => handleUpdateStyle('strokeWidth', parseInt(e.target.value, 10) || 1)}
                className="w-12 h-7 text-xs px-1 text-center border border-slate-200 bg-slate-50 rounded-md font-semibold text-slate-800 outline-none tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const isVert = selectedElement.style?.orientation === 'vertical';
                handleUpdateStyle('orientation', isVert ? 'horizontal' : 'vertical');
                updateElement(selectedElement.id, {
                  transform: {
                    ...selectedElement.transform,
                    width: isVert ? Math.max(selectedElement.transform.height, 120) : 24,
                    height: isVert ? 24 : Math.max(selectedElement.transform.width, 120)
                  }
                });
              }}
              className="px-2 py-1 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 rounded-md text-slate-700 cursor-pointer whitespace-nowrap"
              title="Alternar orientación horizontal/vertical"
            >
              {selectedElement.style?.orientation === 'vertical' ? '↕ Vertical' : '↔ Horizontal'}
            </button>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* Shape / Container Fill & Border */}
        {!isMulti && ((isShape && selectedElement.style?.variant !== 'line') || isFrame) && (
          <>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Color de relleno">
              <span>Relleno:</span>
              <input
                type="color"
                value={selectedElement.style?.fill || '#cbd5e1'}
                onChange={(e) => handleUpdateStyle('fill', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Color de borde">
              <span>Borde:</span>
              <input
                type="color"
                value={selectedElement.style?.stroke || '#94a3b8'}
                onChange={(e) => handleUpdateStyle('stroke', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* Photo quick mask indicator / selector */}
        {!isMulti && isImage && !selectedElement.content?.isSvg && (
          <>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs text-slate-500 font-medium">Máscara:</span>
              <select
                value={selectedElement.style?.maskId || 'none'}
                onChange={(e) =>
                  handleUpdateStyle('maskId', e.target.value === 'none' ? null : e.target.value)
                }
                className="h-7 text-xs px-2 border border-slate-200 bg-slate-50 rounded-md font-medium text-slate-700 outline-none cursor-pointer"
              >
                <option value="none">Ninguna</option>
                <option value="circle">Círculo</option>
                <option value="oval">Óvalo</option>
                <option value="arch">Arco</option>
                <option value="rounded">Redondeado</option>
                <option value="heart">Corazón</option>
              </select>
            </div>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* SVG Vector Quick Fill */}
        {!isMulti && isImage && selectedElement.content?.isSvg && (
          <>
            <label className="shrink-0 flex items-center cursor-pointer gap-1.5 text-xs text-slate-600 font-medium" title="Color de relleno del vector SVG">
              <span>Color SVG:</span>
              <input
                type="color"
                value={selectedElement.style?.fill || '#2D3748'}
                onChange={(e) => handleSvgColorChange(e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* Countdown quick colors */}
        {!isMulti && isCountdown && (
          <>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Color de números">
              <span>Números:</span>
              <input
                type="color"
                value={selectedElement.style?.numberColor || '#2D3748'}
                onChange={(e) => handleUpdateStyle('numberColor', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Fondo tarjetas">
              <span>Fondo:</span>
              <input
                type="color"
                value={selectedElement.style?.backgroundColor || '#FFFFFF'}
                onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* Audio quick colors */}
        {!isMulti && isAudio && (
          <>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Color de fondo del reproductor">
              <span>Fondo:</span>
              <input
                type="color"
                value={selectedElement.style?.backgroundColor || '#EBEBEB'}
                onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Color de texto e iconos">
              <span>Iconos:</span>
              <input
                type="color"
                value={selectedElement.style?.color || '#2D3748'}
                onChange={(e) => handleUpdateStyle('color', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* Event Cards quick colors */}
        {!isMulti && isEventCard && (
          <>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Color de fondo de tarjeta">
              <span>Tarjeta:</span>
              <input
                type="color"
                value={selectedElement.style?.backgroundColor || '#FAF8F5'}
                onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <label className="shrink-0 flex items-center cursor-pointer gap-1 text-xs text-slate-600 font-medium" title="Color de acento">
              <span>Acento:</span>
              <input
                type="color"
                value={selectedElement.style?.accentColor || '#B08D57'}
                onChange={(e) => handleUpdateStyle('accentColor', e.target.value)}
                className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-transparent p-0"
              />
            </label>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
          </>
        )}

        {/* Opacity Control */}
        <div className="flex items-center gap-1.5 shrink-0" title="Opacidad">
          <span className="text-xs text-slate-500 font-medium">Opacidad:</span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={selectedElement.style?.opacity ?? 1}
            onChange={(e) => handleUpdateStyle('opacity', parseFloat(e.target.value), true)}
            className="w-16 h-1.5 accent-[#6A2534] cursor-pointer"
          />
          <span className="text-[11px] font-semibold text-slate-600 w-8 tabular-nums">
            {Math.round((selectedElement.style?.opacity ?? 1) * 100)}%
          </span>
        </div>

        {/* Layer Order quick step */}
        {!isMulti && (
          <>
            <div className="w-px h-5 bg-slate-200 shrink-0" />
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => bringForward(selectedElement.id)}
                className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 cursor-pointer"
                title="Subir capa"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => sendBackward(selectedElement.id)}
                className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 cursor-pointer"
                title="Bajar capa"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Right actions: Animar, Más opciones, Lock, Duplicate, Delete */}
      <div className="flex items-center gap-1.5 shrink-0">
        {!isFallingPetals && (
          <button
            type="button"
            onClick={() => onOpenAnimations?.()}
            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            title="Configurar animación"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#6A2534]" />
            <span>Animar</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onOpenProperties?.()}
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          title="Abrir inspector completo de propiedades"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-600" />
          <span>Más opciones</span>
        </button>

        <div className="w-px h-5 bg-slate-200 shrink-0 mx-0.5" />

        <button
          type="button"
          onClick={() => {
            selectedElementIds.forEach((id) => {
              const el = elements.find((e) => e.id === id);
              if (el) updateElement(id, { locked: !el.locked });
            });
          }}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
            selectedElement.locked
              ? 'bg-amber-50 border-amber-200 text-amber-700'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
          title={selectedElement.locked ? 'Desbloquear' : 'Bloquear'}
        >
          {selectedElement.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => duplicateElements(selectedElementIds)}
          className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          title="Duplicar elemento(s)"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => deleteElements(selectedElementIds)}
          className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
          title="Eliminar elemento(s)"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
