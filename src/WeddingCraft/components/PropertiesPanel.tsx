import React, { useRef } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { Settings2, Link as LinkIcon, AlignLeft, AlignCenter, AlignRight, AlignJustify, Bold, Italic, Group as GroupIcon, Copy, Trash2, Image as ImageIcon, Layers, Upload, X, Ungroup, Sparkles, Square, Circle, Heart, Church, PartyPopper, Shirt, MessageSquare, Plus, Palette, Type, MapPin, Clock, Navigation, Globe, RotateCcw, Check, Quote, Sun, Sliders, Eye, EyeOff, Box, Music, Volume2, Play, Pause, Flower2, Wind } from 'lucide-react';
import { FontPicker } from './FontPicker';
import { CANVAS_SHADOW_PRESETS } from '../lib/canvasShadowUtils';
import { formatSpanishDateLong } from '../../lib/dateUtils';
import { recolorSvg, recolorSvgAdvanced, extractSvgTextFromSrc } from '../lib/svgUtils';
import { uploadAudioToHost } from '../../lib/selfHostedApi';
import { normalizeToCanonicalSlug } from '../../lib/slugUtils';
import { resolveReceptionMapsUrl } from '../lib/canvasElementUtils';
import {
  PETAL_PALETTES,
  DEFAULT_FALLING_PETALS_CONFIG,
  normalizeFallingPetalsConfig,
  clampFallingPetalsTransform,
  PetalPaletteType,
  PetalShapeType,
  PetalWindDirection
} from '../lib/fallingPetalsEngine';



const GradientEditor = ({ style, onChange }: any) => {
  return (
    <div className="mt-3 p-3 bg-white/50 rounded-xl border border-[#D9CEBF] space-y-3">
      <div className="flex items-center space-x-2">
        <input 
          type="checkbox" 
          checked={style.gradientEnabled || false} 
          onChange={(e) => onChange('gradientEnabled', e.target.checked)}
          className="rounded border-gray-300 text-[#2D3748]"
        />
        <label className="text-[10px] font-semibold text-gray-700 uppercase">Usar Degradado</label>
      </div>
      {style.gradientEnabled && (
        <>
          <div className="flex items-center space-x-2">
            <select 
              className="text-xs p-1.5 border border-[#D9CEBF] rounded bg-white w-full"
              value={style.gradientType || 'linear'}
              onChange={(e) => onChange('gradientType', e.target.value)}
            >
              <option value="linear">Lineal</option>
              <option value="radial">Radial</option>
            </select>
          </div>
          <div className="flex items-center space-x-2 mt-2">
            <div className="flex-1 text-[10px] text-gray-500 font-semibold uppercase">Color 1</div>
            <input type="color" value={(style.gradientColors || ['#ff0000', '#0000ff'])[0]} onChange={(e) => {
               const newC = [...(style.gradientColors || ['#ff0000', '#0000ff'])];
               newC[0] = e.target.value;
               onChange('gradientColors', newC);
            }} className="w-8 h-8 rounded border-0 p-0 cursor-pointer" />
            <div className="flex-1 text-[10px] text-gray-500 font-semibold uppercase text-right">Color 2</div>
            <input type="color" value={(style.gradientColors || ['#ff0000', '#0000ff'])[1]} onChange={(e) => {
               const newC = [...(style.gradientColors || ['#ff0000', '#0000ff'])];
               newC[1] = e.target.value;
               onChange('gradientColors', newC);
            }} className="w-8 h-8 rounded border-0 p-0 cursor-pointer" />
          </div>
        </>
      )}
    </div>
  );
};

export const PropertiesPanel: React.FC = () => {
  const selectedElementIds = useEditorStore((s) => s.selectedElementIds);
  const currentElements = useEditorStore((s) => s.document?.pages?.[0]?.elements || []);
  const canvasDocConfig = useEditorStore((s) => s.document?.canvas);
  const themePalette = useEditorStore((s) => s.document?.theme?.palette);
  const parentEventId = useEditorStore((s) => s.document?.parentEventId);
  const eventData = useEditorStore((s) => s.eventData);
  const updateElement = useEditorStore((s) => s.updateElement);
  const updateCanvas = useEditorStore((s) => s.updateCanvas);
  const groupElements = useEditorStore((s) => s.groupElements);
  const ungroupElements = useEditorStore((s) => s.ungroupElements);
  const duplicateElements = useEditorStore((s) => s.duplicateElements);
  const deleteElements = useEditorStore((s) => s.deleteElements);

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  if (selectedElementIds.length > 1) {
    const selectedList = currentElements.filter(e => selectedElementIds.includes(e.id));
    const hasAnyGrouped = selectedList.some(e => e.parentGroup);

    return (
      <div className="flex flex-col h-full wc-properties overflow-y-auto">
        <div className="p-3 border-b border-gray-200/50 bg-[#EBEBEB]/50 backdrop-blur-md sticky top-0 z-10">
          <h3 className="text-[11px] font-semibold text-gray-800 flex items-center space-x-1.5 uppercase tracking-wide">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>Selección Múltiple</span>
          </h3>
        </div>
        <div className="p-4 space-y-4">
          <div className="p-3 bg-blue-50/80 rounded-2xl border border-blue-200/60 shadow-sm">
            <p className="text-xs font-bold text-blue-900">
              {selectedElementIds.length} elementos seleccionados
            </p>
            <p className="text-[10px] text-blue-700 mt-1">
              Puedes moverlos juntos, agruparlos o duplicarlos con un clic o con atajos de teclado.
            </p>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => groupElements(selectedElementIds)}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-2xl bg-white border border-gray-200 text-gray-800 hover:bg-gray-50 active:bg-gray-100 font-medium text-xs shadow-sm transition-all"
            >
              <GroupIcon className="w-4 h-4 text-blue-600" />
              <span>Agrupar Elementos (Ctrl+G)</span>
            </button>

            {hasAnyGrouped && (
              <button
                onClick={() => ungroupElements(selectedElementIds)}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-2xl bg-white border border-gray-200 text-gray-800 hover:bg-gray-50 active:bg-gray-100 font-medium text-xs shadow-sm transition-all"
              >
                <Ungroup className="w-4 h-4 text-amber-600" />
                <span>Desagrupar (Ctrl+Shift+G)</span>
              </button>
            )}

            <button
              onClick={() => duplicateElements(selectedElementIds)}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-2xl bg-white border border-gray-200 text-gray-800 hover:bg-gray-50 active:bg-gray-100 font-medium text-xs shadow-sm transition-all"
            >
              <Copy className="w-4 h-4 text-emerald-600" />
              <span>Duplicar Selección (Ctrl+D)</span>
            </button>

            <button
              onClick={() => deleteElements(selectedElementIds)}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 font-medium text-xs shadow-sm transition-all"
            >
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>Eliminar Selección (Supr)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const selectedElement = selectedElementIds.length === 1 
    ? currentElements.find(e => e.id === selectedElementIds[0])
    : null;

  if (!selectedElement) {
    const canvasConfig = canvasDocConfig || {
      width: 720,
      height: 980,
      backgroundColor: '#EBEBEB',
      borderColor: 'rgba(0, 0, 0, 0.08)',
      borderWidth: 1,
      borderRadius: 0,
      shadowPreset: 'soft'
    };
    return (
      <div className="flex flex-col h-full wc-properties overflow-y-auto">
        <div className="p-3 border-b border-gray-200/50 bg-[#EBEBEB]/50 backdrop-blur-md sticky top-0 z-10">
          <h3 className="text-[11px] font-semibold text-gray-800 flex items-center space-x-1.5 uppercase tracking-wide">
            <Settings2 className="w-4 h-4 text-gray-800" />
            <span>Propiedades del Lienzo</span>
          </h3>
        </div>
        <div className="p-4 space-y-4">
          <p className="text-xs text-[#8C8276] mb-4">Selecciona un elemento para editarlo, o configura el lienzo web:</p>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Ancho (px)</label>
              <div className="flex space-x-1">
                <button 
                  type="button" 
                  onClick={() => updateCanvas({ width: 375 })}
                  className={`px-1.5 py-0.5 text-[9px] rounded font-medium transition-colors ${canvasConfig.width === 375 ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                >
                  Móvil
                </button>
                <button 
                  type="button" 
                  onClick={() => updateCanvas({ width: 720 })}
                  className={`px-1.5 py-0.5 text-[9px] rounded font-medium transition-colors ${canvasConfig.width === 720 ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                >
                  Web (720)
                </button>
                <button 
                  type="button" 
                  onClick={() => updateCanvas({ width: 900 })}
                  className={`px-1.5 py-0.5 text-[9px] rounded font-medium transition-colors ${canvasConfig.width === 900 ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                >
                  Amplia
                </button>
              </div>
            </div>
            <input 
              type="number"
              className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition-all"
              value={canvasConfig.width || 0}
              onChange={(e) => {
                 updateCanvas({ width: parseInt(e.target.value) || 375 });
              }}
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Alto (px)</label>
              <div className="flex space-x-1">
                <button
                  type="button"
                  onClick={() => updateCanvas({ height: Math.max(400, (canvasConfig.height || 812) - 100) })}
                  className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
                  title="Restar 100px"
                >
                  -100
                </button>
                <button
                  type="button"
                  onClick={() => updateCanvas({ height: Math.min(6000, (canvasConfig.height || 812) + 100) })}
                  className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
                  title="Sumar 100px"
                >
                  +100
                </button>
              </div>
            </div>
            <input 
              type="number"
              step="50"
              min="400"
              max="6000"
              className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition-all"
              value={canvasConfig.height || ''}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '') return;
                const num = parseInt(val, 10);
                if (!isNaN(num) && num > 0) {
                  updateCanvas({ height: num });
                }
              }}
            />
            {/* Quick Presets */}
            <div className="grid grid-cols-4 gap-1 mt-1.5">
              {[
                { label: '812', val: 812, title: 'Estándar (812px)' },
                { label: '1200', val: 1200, title: 'Medio (1200px)' },
                { label: '1800', val: 1800, title: 'Largo (1800px)' },
                { label: '2400', val: 2400, title: 'Completo (2400px)' }
              ].map(preset => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => updateCanvas({ height: preset.val })}
                  className={`py-1 px-1 rounded text-[10px] text-center font-medium transition-all ${
                    canvasConfig.height === preset.val
                      ? 'bg-[#2D3748] text-white shadow-xs'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                  title={preset.title}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          {/* Fondo del Canva (Lienzo Invitación) */}
          <div className="space-y-2 p-3 rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff]">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-1.5">
                <Palette className="w-3.5 h-3.5 text-amber-600" />
                <span>Fondo del Canva (Lienzo)</span>
              </label>
              <span className="text-[10px] font-bold text-gray-500 font-mono uppercase">
                {canvasConfig.backgroundColor || '#ffffff'}
              </span>
            </div>
            <p className="text-[10px] text-gray-500 leading-tight">
              Color del lienzo o tarjeta principal de la invitación.
            </p>

            <div className="flex items-center space-x-2">
              <input 
                type="color"
                className="w-10 h-10 p-0.5 border-0 rounded-xl bg-transparent cursor-pointer shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff]"
                value={canvasConfig.backgroundColor?.startsWith('#') ? canvasConfig.backgroundColor : '#ffffff'}
                onChange={(e) => updateCanvas({ backgroundColor: e.target.value }, { coalesceKey: 'pp-canvas-bg' })}
              />
              <input
                type="text"
                className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] border-0 text-gray-800 outline-none"
                value={canvasConfig.backgroundColor || '#ffffff'}
                placeholder="#ffffff"
                onChange={(e) => updateCanvas({ backgroundColor: e.target.value })}
              />
            </div>

            {/* Presets Canva */}
            <div className="pt-1">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Tonos Recomendados:</span>
              <div className="grid grid-cols-6 gap-1.5">
                {[
                  { name: 'Blanco', color: '#FFFFFF' },
                  { name: 'Marfil', color: '#FAF8F5' },
                  { name: 'Crema', color: '#F5EFEB' },
                  { name: 'Nude', color: '#EFE8E1' },
                  { name: 'Neumórfico', color: '#EBEBEB' },
                  { name: 'Salvia', color: '#F0F4F1' },
                  { name: 'Rosa Suave', color: '#FFF1F2' },
                  { name: 'Arena', color: '#F4ECE1' },
                  { name: 'Champagne', color: '#F9F4EC' },
                  { name: 'Cielo', color: '#F0F7FF' },
                  { name: 'Perla', color: '#E2E8F0' },
                  { name: 'Noche', color: '#18181B' }
                ].map(p => (
                  <button
                    key={p.color}
                    type="button"
                    onClick={() => updateCanvas({ backgroundColor: p.color })}
                    className={`h-7 rounded-lg border flex items-center justify-center transition-all ${
                      (canvasConfig.backgroundColor || '#ffffff').toLowerCase() === p.color.toLowerCase()
                        ? 'ring-2 ring-amber-500 scale-105 shadow-sm'
                        : 'border-black/10 hover:scale-105'
                    }`}
                    style={{ backgroundColor: p.color }}
                    title={`${p.name} (${p.color})`}
                  >
                    {(canvasConfig.backgroundColor || '#ffffff').toLowerCase() === p.color.toLowerCase() && (
                      <Check className={`w-3.5 h-3.5 ${p.color === '#18181B' ? 'text-white' : 'text-amber-600'}`} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-1 flex items-center space-x-2">
              <button
                type="button"
                onClick={() => updateCanvas({ backgroundColor: 'transparent' })}
                className="text-[11px] py-1 px-2.5 rounded-lg bg-white/70 hover:bg-white text-gray-700 font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                Lienzo Transparente
              </button>
              <button
                type="button"
                onClick={() => updateCanvas({ backgroundColor: '#FFFFFF' })}
                className="text-[11px] py-1 px-2.5 rounded-lg bg-white/70 hover:bg-white text-gray-700 font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                Blanco Puro
              </button>
            </div>
          </div>

          {/* Background de "Web Invitados" */}
          <div className="space-y-2 p-3 rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff]">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-1.5">
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                <span>Background "Web Invitados"</span>
              </label>
              <span className="text-[10px] font-bold text-blue-600 font-mono uppercase">
                {canvasConfig.webBackgroundColor || '#EBEBEB'}
              </span>
            </div>
            <p className="text-[10px] text-gray-500 leading-tight">
              Color de fondo que verán los invitados en toda la página web pública.
            </p>

            <div className="flex items-center space-x-2">
              <input 
                type="color"
                className="w-10 h-10 p-0.5 border-0 rounded-xl bg-transparent cursor-pointer shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff]"
                value={(canvasConfig.webBackgroundColor || '#EBEBEB').startsWith('#') ? (canvasConfig.webBackgroundColor || '#EBEBEB') : '#EBEBEB'}
                onChange={(e) => updateCanvas({ webBackgroundColor: e.target.value }, { coalesceKey: 'pp-canvas-webbg' })}
              />
              <input
                type="text"
                className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] border-0 text-gray-800 outline-none"
                value={canvasConfig.webBackgroundColor || '#EBEBEB'}
                placeholder="#EBEBEB"
                onChange={(e) => updateCanvas({ webBackgroundColor: e.target.value })}
              />
            </div>

            {/* Presets Web Invitados */}
            <div className="pt-1">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Tonos Recomendados:</span>
              <div className="grid grid-cols-6 gap-1.5">
                {[
                  { name: 'Neumórfico Base', color: '#EBEBEB' },
                  { name: 'Blanco Editorial', color: '#FFFFFF' },
                  { name: 'Marfil Cálido', color: '#FAF8F5' },
                  { name: 'Crema Nupcial', color: '#F5EFEB' },
                  { name: 'Arena Suave', color: '#EFE6DC' },
                  { name: 'Salvia Pálido', color: '#EDF2EE' },
                  { name: 'Champagne', color: '#F9F4EC' },
                  { name: 'Gris Perla', color: '#F1F5F9' },
                  { name: 'Rosa Cuarzo', color: '#FDF2F4' },
                  { name: 'Lila Claro', color: '#F5F3FF' },
                  { name: 'Carbón', color: '#18181B' },
                  { name: 'Medianoche', color: '#0F172A' }
                ].map(p => (
                  <button
                    key={p.color}
                    type="button"
                    onClick={() => updateCanvas({ webBackgroundColor: p.color })}
                    className={`h-7 rounded-lg border flex items-center justify-center transition-all ${
                      (canvasConfig.webBackgroundColor || '#EBEBEB').toLowerCase() === p.color.toLowerCase()
                        ? 'ring-2 ring-blue-500 scale-105 shadow-sm'
                        : 'border-black/10 hover:scale-105'
                    }`}
                    style={{ backgroundColor: p.color }}
                    title={`${p.name} (${p.color})`}
                  >
                    {(canvasConfig.webBackgroundColor || '#EBEBEB').toLowerCase() === p.color.toLowerCase() && (
                      <Check className={`w-3.5 h-3.5 ${['#18181B', '#0F172A'].includes(p.color) ? 'text-white' : 'text-blue-600'}`} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-1 flex items-center space-x-2">
              <button
                type="button"
                onClick={() => updateCanvas({ webBackgroundColor: canvasConfig.backgroundColor || '#ffffff' })}
                className="flex-1 text-[11px] py-1.5 px-2 rounded-xl bg-white/80 hover:bg-white text-gray-700 font-semibold shadow-2xs transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                title="Aplica el mismo color del canva a toda la página de invitados"
              >
                <Copy className="w-3 h-3 text-gray-500" />
                <span>Igualar al Canva</span>
              </button>
              <button
                type="button"
                onClick={() => updateCanvas({ webBackgroundColor: '#EBEBEB' })}
                className="text-[11px] py-1.5 px-2.5 rounded-xl bg-white/80 hover:bg-white text-gray-700 font-semibold shadow-2xs transition-colors cursor-pointer"
                title="Restablecer al color neumórfico original"
              >
                Restablecer (#EBEBEB)
              </button>
            </div>
          </div>

          {/* Brillo, Resplandor y Sombras del Canva */}
          <div className="space-y-3 p-3 rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff]">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Brillo & Resplandor del Canva</span>
              </label>
              
              {/* Toggle General de Brillo */}
              <button
                type="button"
                onClick={() => {
                  const currentGlow = canvasConfig.glowEnabled !== false;
                  updateCanvas({ 
                    glowEnabled: !currentGlow,
                    shadowPreset: !currentGlow ? 'custom' : (canvasConfig.shadowEnabled === false ? 'none' : 'subtle-shadow')
                  });
                }}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                  canvasConfig.glowEnabled !== false
                    ? 'bg-amber-500 text-white shadow-[2px_2px_4px_#d97706]'
                    : 'bg-[#EBEBEB] text-gray-500 shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff]'
                }`}
              >
                {canvasConfig.glowEnabled !== false ? (
                  <>
                    <Eye className="w-3 h-3" />
                    <span>Activo</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3 h-3" />
                    <span>Sin Brillo</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-[10px] text-gray-500 leading-tight">
              Controla el brillo (halo/aura luminosa) o sombra exterior que rodea el canva en la Web de Invitados.
            </p>

            {/* Presets Rápidos de Brillo */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Estilos Predefinidos:</span>
              <div className="grid grid-cols-2 gap-1.5">
                {CANVAS_SHADOW_PRESETS.map((preset) => {
                  const isCurrentPreset = 
                    preset.id === 'none'
                      ? canvasConfig.glowEnabled === false && canvasConfig.shadowEnabled === false
                      : canvasConfig.shadowPreset === preset.id;

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateCanvas(preset.config)}
                      className={`text-left p-2 rounded-xl transition-all cursor-pointer text-xs flex flex-col justify-between ${
                        isCurrentPreset
                          ? 'bg-[#EBEBEB] text-amber-900 font-bold ring-2 ring-amber-500 shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff]'
                          : 'bg-[#EBEBEB] text-gray-700 shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] hover:shadow-[4px_4px_8px_#c8c8c8,-4px_-4px_8px_#ffffff]'
                      }`}
                      title={preset.description}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[11px] font-bold truncate">{preset.name}</span>
                        {isCurrentPreset && <Check className="w-3 h-3 text-amber-600 shrink-0" />}
                      </div>
                      <span className="text-[9px] text-gray-500 line-clamp-1 mt-0.5">{preset.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Configuración Detallada del Brillo (Si está habilitado) */}
            {canvasConfig.glowEnabled !== false && (
              <div className="space-y-3 pt-2 border-t border-gray-200/80">
                {/* Color del Brillo */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase">Color del Brillo:</span>
                    <span className="text-[10px] font-mono font-bold text-amber-600 uppercase">
                      {canvasConfig.glowColor || '#FFFFFF'}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input 
                      type="color"
                      className="w-8 h-8 p-0.5 border-0 rounded-xl bg-transparent cursor-pointer shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff]"
                      value={(canvasConfig.glowColor || '#FFFFFF').startsWith('#') ? (canvasConfig.glowColor || '#FFFFFF') : '#FFFFFF'}
                      onChange={(e) => updateCanvas({ glowColor: e.target.value, shadowPreset: 'custom' }, { coalesceKey: 'pp-canvas-glow-color' })}
                    />
                    <input
                      type="text"
                      className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] border-0 text-gray-800 outline-none"
                      value={canvasConfig.glowColor || '#FFFFFF'}
                      placeholder="#FFFFFF"
                      onChange={(e) => updateCanvas({ glowColor: e.target.value, shadowPreset: 'custom' })}
                    />
                  </div>

                  {/* Tonos rápidos de brillo */}
                  <div className="flex items-center space-x-1.5 pt-1 overflow-x-auto pb-1">
                    {[
                      { name: 'Blanco Puro', color: '#FFFFFF' },
                      { name: 'Oro / Dorado', color: '#D4AF37' },
                      { name: 'Rosa Pastel', color: '#F472B6' },
                      { name: 'Azul Nube', color: '#60A5FA' },
                      { name: 'Verde Salvia', color: '#8A9A86' },
                      { name: 'Ámbar Cálido', color: '#F59E0B' },
                      { name: 'Lila Mágico', color: '#C084FC' }
                    ].map(c => (
                      <button
                        key={c.color}
                        type="button"
                        onClick={() => updateCanvas({ glowColor: c.color, shadowPreset: 'custom' })}
                        className={`w-6 h-6 rounded-full border border-black/10 flex items-center justify-center transition-transform cursor-pointer ${
                          (canvasConfig.glowColor || '#FFFFFF').toLowerCase() === c.color.toLowerCase()
                            ? 'ring-2 ring-amber-500 scale-110 shadow-sm'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.color }}
                        title={c.name}
                      >
                        {(canvasConfig.glowColor || '#FFFFFF').toLowerCase() === c.color.toLowerCase() && (
                          <Check className={`w-3 h-3 ${c.color === '#FFFFFF' ? 'text-black' : 'text-white'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Intensidad / Desenfoque del Brillo */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase">Intensidad / Difuminado:</span>
                    <span className="text-[10px] font-mono font-bold text-gray-700">
                      {canvasConfig.glowIntensity ?? 16}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="2"
                    value={canvasConfig.glowIntensity ?? 16}
                    onChange={(e) => updateCanvas({ glowIntensity: Number(e.target.value), shadowPreset: 'custom' }, { coalesceKey: 'pp-canvas-glow-intensity' })}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-gray-400">
                    <span>0px (Nítido/Sin halo)</span>
                    <span>24px (Medio)</span>
                    <span>50px (Aura amplia)</span>
                  </div>
                </div>

                {/* Opacidad del Brillo */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase">Opacidad del Brillo:</span>
                    <span className="text-[10px] font-mono font-bold text-gray-700">
                      {Math.round((canvasConfig.glowOpacity ?? 0.7) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={canvasConfig.glowOpacity ?? 0.7}
                    onChange={(e) => updateCanvas({ glowOpacity: Number(e.target.value), shadowPreset: 'custom' }, { coalesceKey: 'pp-canvas-glow-opacity' })}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Dirección / Alineación del Brillo */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-600 uppercase block">Posición del Resplandor:</span>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => updateCanvas({ glowOffsetX: -6, glowOffsetY: -6, shadowPreset: 'custom' })}
                      className={`text-[10px] py-1 px-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                        (canvasConfig.glowOffsetX ?? -6) === -6 && (canvasConfig.glowOffsetY ?? -6) === -6
                          ? 'bg-amber-500 text-white'
                          : 'bg-white/70 text-gray-700 hover:bg-white'
                      }`}
                    >
                      Sup-Izq
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCanvas({ glowOffsetX: 0, glowOffsetY: 0, shadowPreset: 'custom' })}
                      className={`text-[10px] py-1 px-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                        (canvasConfig.glowOffsetX ?? -6) === 0 && (canvasConfig.glowOffsetY ?? -6) === 0
                          ? 'bg-amber-500 text-white'
                          : 'bg-white/70 text-gray-700 hover:bg-white'
                      }`}
                    >
                      Centrado (Halo)
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCanvas({ glowOffsetX: 6, glowOffsetY: 6, shadowPreset: 'custom' })}
                      className={`text-[10px] py-1 px-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                        (canvasConfig.glowOffsetX ?? -6) === 6 && (canvasConfig.glowOffsetY ?? -6) === 6
                          ? 'bg-amber-500 text-white'
                          : 'bg-white/70 text-gray-700 hover:bg-white'
                      }`}
                    >
                      Inf-Der
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Sombra de Profundidad Inferior */}
            <div className="space-y-2 pt-2 border-t border-gray-200/80">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-700 uppercase">Sombra Inferior (Drop Shadow)</span>
                <button
                  type="button"
                  onClick={() => {
                    const currentShadow = canvasConfig.shadowEnabled !== false;
                    updateCanvas({ 
                      shadowEnabled: !currentShadow,
                      shadowPreset: 'custom'
                    });
                  }}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                    canvasConfig.shadowEnabled !== false
                      ? 'bg-gray-800 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {canvasConfig.shadowEnabled !== false ? 'Activada' : 'Desactivada'}
                </button>
              </div>

              {canvasConfig.shadowEnabled !== false && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold text-gray-500">Opacidad Sombra:</span>
                    <span className="text-[9px] font-mono font-bold text-gray-700">
                      {Math.round((canvasConfig.shadowOpacity ?? 0.06) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="0.4"
                    step="0.02"
                    value={canvasConfig.shadowOpacity ?? 0.06}
                    onChange={(e) => updateCanvas({ shadowOpacity: Number(e.target.value), shadowPreset: 'custom' }, { coalesceKey: 'pp-canvas-shadow-opacity' })}
                    className="w-full accent-gray-700 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Esquinas y Bordes del Canva */}
            <div className="space-y-2 pt-2 border-t border-gray-200/80">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-700 uppercase">Redondeo de Esquinas:</span>
                <span className="text-[10px] font-mono font-bold text-gray-700">
                  {canvasConfig.borderRadius ?? 0}px
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="48"
                step="2"
                value={canvasConfig.borderRadius ?? 0}
                onChange={(e) => updateCanvas({ borderRadius: Number(e.target.value) }, { coalesceKey: 'pp-canvas-radius' })}
                className="w-full accent-gray-700 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-gray-400">
                <span>0px (Recto)</span>
                <span>24px (Redondeado)</span>
                <span>48px (Píldora)</span>
              </div>
            </div>

            {/* Botón rápido para quitar todo (Plano) */}
            <div className="pt-2 flex items-center space-x-2">
              <button
                type="button"
                onClick={() => updateCanvas({
                  glowEnabled: false,
                  shadowEnabled: false,
                  shadowPreset: 'none'
                })}
                className="flex-1 text-[11px] py-1.5 px-2 rounded-xl bg-white/80 hover:bg-white text-rose-700 font-bold shadow-2xs transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                title="Desactiva totalmente el brillo y las sombras alrededor del canva"
              >
                <EyeOff className="w-3 h-3 text-rose-600" />
                <span>Quitar Todo el Brillo y Sombras</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }


  const COALESCE_STYLE_KEYS = new Set([
    'color', 'fill', 'stroke', 'opacity', 'letterSpacing', 'lineHeight',
    'borderRadius', 'strokeWidth', 'titleFontSize', 'numberSize', 'labelSize',
    'titleGap', 'labelGap', 'gap', 'containerOpacity', 'backgroundColor',
    'numberColor', 'labelColor', 'titleColor', 'containerBackgroundColor',
    'accentColor', 'borderColor', 'filters', 'fontSize', 'shadow',
    'cropX', 'cropY', 'cropScale', 'gradientColors'
  ]);

  const handleUpdateStyle = (key: string, value: any) => {
    // Get latest state to avoid closure staleness on multiple sync calls
    const state = useEditorStore.getState();
    const el = state.document?.pages?.[0]?.elements?.find(e => e.id === selectedElement.id);
    if (!el) return;
    const opts = COALESCE_STYLE_KEYS.has(key)
      ? { coalesceKey: `pp-${selectedElement.id}-${key}` }
      : undefined;
    if (key === 'fontSize' && el.type === 'text' && typeof value === 'number' && value > 0) {
      const oldSize = el.style?.fontSize || 24;
      const ratio = value / oldSize;
      const newH = Math.max(20, Math.round((el.transform.height || 40) * ratio));
      updateElement(selectedElement.id, { 
        style: { ...el.style, [key]: value },
        transform: { ...el.transform, height: newH }
      }, opts);
    } else {
      updateElement(selectedElement.id, { 
        style: { ...el.style, [key]: value } 
      }, opts);
    }
  };

  const handleUpdateContent = (textOrObj: string | any) => {
    if (typeof textOrObj === 'string') {
        updateElement(selectedElement.id, { 
          content: { ...selectedElement.content, text: textOrObj, isCustomText: true },
          dataBinding: undefined
        });
    } else {
        updateElement(selectedElement.id, { 
          content: { ...textOrObj, isCustomText: true } 
        });
    }
  };

  const handleUpdateContentKey = (key: string, value: any) => {
    const state = useEditorStore.getState();
    const el = state.document?.pages?.[0]?.elements?.find(e => e.id === selectedElement.id);
    if (!el) return;
    updateElement(selectedElement.id, { 
      content: { ...(el.content || {}), [key]: value } 
    });
  };

  const handleSvgAdvancedUpdate = (options: { fill?: string; stroke?: string; strokeWidth?: number; opacity?: number }) => {
    const state = useEditorStore.getState();
    const el = state.document?.pages?.[0]?.elements?.find(e => e.id === selectedElement.id);
    if (!el) return;

    const currentContent = el.content || {};
    const currentStyle = el.style || {};

    const newFill = options.fill !== undefined ? options.fill : (currentStyle.fill || '#2D3748');
    const newStroke = options.stroke !== undefined ? options.stroke : (currentStyle.stroke || 'transparent');
    const newStrokeWidth = options.strokeWidth !== undefined ? options.strokeWidth : (currentStyle.strokeWidth ?? 0);
    const newOpacity = options.opacity !== undefined ? options.opacity : (currentStyle.opacity ?? 1);

    const rawSvg = currentContent.rawSvgText || currentContent.svgText || extractSvgTextFromSrc(currentContent.src) || '';

    if (rawSvg) {
      const { svgText: newSvg, dataUrl: newSrc } = recolorSvgAdvanced(rawSvg, {
        fill: newFill,
        stroke: newStroke,
        strokeWidth: newStrokeWidth
      });

      updateElement(selectedElement.id, {
        style: {
          ...currentStyle,
          fill: newFill,
          stroke: newStroke,
          strokeWidth: newStrokeWidth,
          opacity: newOpacity
        },
        content: {
          ...currentContent,
          isSvg: true,
          rawSvgText: currentContent.rawSvgText || rawSvg,
          svgText: newSvg,
          src: newSrc,
          originalSrc: currentContent.originalSrc || newSrc
        }
      }, { coalesceKey: `pp-svg-${selectedElement.id}` });
    } else {
      updateElement(selectedElement.id, {
        style: {
          ...currentStyle,
          fill: newFill,
          stroke: newStroke,
          strokeWidth: newStrokeWidth,
          opacity: newOpacity
        }
      }, { coalesceKey: `pp-svg-${selectedElement.id}` });
    }
  };

  const handleSvgColorChange = (color: string) => handleSvgAdvancedUpdate({ fill: color });


  const handleUpdateTransform = (key: keyof import('../types').CanvasElement['transform'], value: number) => {
    const state = useEditorStore.getState();
    const el = state.document?.pages?.[0]?.elements?.find(e => e.id === selectedElement.id);
    if (!el) return;
    
    // For images, maintain aspect ratio when changing width or height
    if (el.type === 'image' && el.content?.naturalWidth && el.content?.naturalHeight) {
      const aspectRatio = el.content.naturalWidth / el.content.naturalHeight;
      const newTransform = { ...el.transform };
      
      if (key === 'width') {
        newTransform.width = value;
        newTransform.height = Math.round(value / aspectRatio);
      } else if (key === 'height') {
        newTransform.height = value;
        newTransform.width = Math.round(value * aspectRatio);
      } else {
        newTransform[key] = value;
      }
      
      updateElement(selectedElement.id, {
        transform: newTransform
      });
    } else if (el.type === 'falling-petals') {
      const cw = state.document?.canvas?.width || 720;
      const ch = state.document?.canvas?.height || 980;
      const rawNext = { ...el.transform, [key]: value, rotation: 0 };
      updateElement(selectedElement.id, {
        transform: clampFallingPetalsTransform(rawNext, cw, ch)
      });
    } else {
      updateElement(selectedElement.id, { 
        transform: { ...el.transform, [key]: value } 
      });
    }
  };

  return (
    <div className="flex flex-col h-full wc-properties overflow-y-auto">
      <div className="p-3 border-b border-gray-200/50 bg-[#EBEBEB]/50 backdrop-blur-md sticky top-0 z-10">
        <h3 className="text-[11px] font-semibold text-gray-800 flex items-center space-x-1.5 uppercase tracking-wide">
          <Settings2 className="w-4 h-4 text-gray-800" />
          <span>Propiedades del Objeto</span>
        </h3>
      </div>

      <div className="p-3 space-y-4">
        {/* Universal Transform & Posición */}
        <div className="p-2.5 bg-white/70 rounded-2xl border border-gray-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center space-x-1">
              <Box className="w-3 h-3 text-gray-600" />
              <span>Posición & Tamaño</span>
            </span>
            <span className="text-[9px] text-gray-400 font-mono">
              X:{Math.round(selectedElement.transform.x)} Y:{Math.round(selectedElement.transform.y)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Posición X</label>
              <input
                type="number"
                value={Math.round(selectedElement.transform.x)}
                onChange={(e) => handleUpdateTransform('x', parseFloat(e.target.value) || 0)}
                className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Posición Y</label>
              <input
                type="number"
                value={Math.round(selectedElement.transform.y)}
                onChange={(e) => handleUpdateTransform('y', parseFloat(e.target.value) || 0)}
                className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
              />
            </div>
          </div>

          {selectedElement.type === 'svg-shape' && selectedElement.style?.variant === 'line' ? (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Longitud (px)</label>
                <input
                  type="number"
                  min="10"
                  max="3000"
                  value={Math.round(selectedElement.style?.orientation === 'vertical' ? selectedElement.transform.height : selectedElement.transform.width)}
                  onChange={(e) => {
                    const newLen = Math.max(10, parseFloat(e.target.value) || 10);
                    if (selectedElement.style?.orientation === 'vertical') {
                      handleUpdateTransform('height', newLen);
                    } else {
                      handleUpdateTransform('width', newLen);
                    }
                  }}
                  className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Giro (º)</label>
                <input
                  type="number"
                  value={Math.round(selectedElement.transform.rotation || 0)}
                  onChange={(e) => handleUpdateTransform('rotation', parseFloat(e.target.value) || 0)}
                  className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                />
              </div>
            </div>
          ) : selectedElement.type === 'falling-petals' ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Ancho Área (px)</label>
                  <input
                    type="number"
                    min="40"
                    max={canvasDocConfig?.width || 720}
                    value={Math.round(selectedElement.transform.width)}
                    onChange={(e) => handleUpdateTransform('width', Math.max(40, parseFloat(e.target.value) || 40))}
                    className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Alto Área (px)</label>
                  <input
                    type="number"
                    min="40"
                    max={canvasDocConfig?.height || 980}
                    value={Math.round(selectedElement.transform.height)}
                    onChange={(e) => handleUpdateTransform('height', Math.max(40, parseFloat(e.target.value) || 40))}
                    className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                  />
                </div>
              </div>
              <div className="pt-1 border-t border-gray-200/60">
                <span className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Ajustes Rápidos del Área Rectangular (Límite: {canvasDocConfig?.width || 720}×{canvasDocConfig?.height || 980}px)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const cw = canvasDocConfig?.width || 720;
                      const ch = canvasDocConfig?.height || 980;
                      updateElement(selectedElement.id, {
                        transform: clampFallingPetalsTransform(
                          { ...selectedElement.transform, x: 0, y: 0, width: cw, height: ch, rotation: 0 },
                          cw,
                          ch
                        )
                      });
                    }}
                    className="py-1.5 px-2 text-[10px] font-semibold rounded-lg bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] hover:bg-white text-gray-800 transition-all cursor-pointer"
                  >
                    Todo el Lienzo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cw = canvasDocConfig?.width || 720;
                      const ch = canvasDocConfig?.height || 980;
                      updateElement(selectedElement.id, {
                        transform: clampFallingPetalsTransform(
                          { ...selectedElement.transform, x: 0, y: 0, width: cw, height: Math.round(ch / 2), rotation: 0 },
                          cw,
                          ch
                        )
                      });
                    }}
                    className="py-1.5 px-2 text-[10px] font-semibold rounded-lg bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] hover:bg-white text-gray-800 transition-all cursor-pointer"
                  >
                    Mitad Superior
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cw = canvasDocConfig?.width || 720;
                      const ch = canvasDocConfig?.height || 980;
                      const h = Math.min(450, ch);
                      updateElement(selectedElement.id, {
                        transform: clampFallingPetalsTransform(
                          { ...selectedElement.transform, x: 0, y: 0, width: cw, height: h, rotation: 0 },
                          cw,
                          ch
                        )
                      });
                    }}
                    className="py-1.5 px-2 text-[10px] font-semibold rounded-lg bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] hover:bg-white text-gray-800 transition-all cursor-pointer"
                  >
                    Portada (450px)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cw = canvasDocConfig?.width || 720;
                      const ch = canvasDocConfig?.height || 980;
                      const w = Math.round(cw * 0.8);
                      const h = Math.round(ch * 0.5);
                      updateElement(selectedElement.id, {
                        transform: clampFallingPetalsTransform(
                          {
                            ...selectedElement.transform,
                            x: Math.round((cw - w) / 2),
                            y: Math.round((ch - h) / 2),
                            width: w,
                            height: h,
                            rotation: 0
                          },
                          cw,
                          ch
                        )
                      });
                    }}
                    className="py-1.5 px-2 text-[10px] font-semibold rounded-lg bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] hover:bg-white text-gray-800 transition-all cursor-pointer"
                  >
                    Recuadro Central
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Ancho (W)</label>
                <input
                  type="number"
                  min="10"
                  value={Math.round(selectedElement.transform.width)}
                  onChange={(e) => handleUpdateTransform('width', Math.max(10, parseFloat(e.target.value) || 10))}
                  className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Alto (H)</label>
                <input
                  type="number"
                  min="10"
                  value={Math.round(selectedElement.transform.height)}
                  onChange={(e) => handleUpdateTransform('height', Math.max(10, parseFloat(e.target.value) || 10))}
                  className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Giro (º)</label>
                <input
                  type="number"
                  value={Math.round(selectedElement.transform.rotation || 0)}
                  onChange={(e) => handleUpdateTransform('rotation', parseFloat(e.target.value) || 0)}
                  className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                />
              </div>
            </div>
          )}
        </div>

        {selectedElement.dataBinding && (
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200/60 shadow-sm space-y-2">
            <div className="flex items-start justify-between space-x-2">
              <div className="flex items-start space-x-2">
                <LinkIcon className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-blue-900">Vinculado a Datos</p>
                  <p className="text-[10px] text-blue-700 mt-0.5">
                    Campo: <span className="font-semibold">
                      {selectedElement.dataBinding.field === 'coupleNames' ? 'Nombre del Evento' :
                       selectedElement.dataBinding.field === 'eventDate' ? 'Fecha de la Boda' :
                       selectedElement.dataBinding.field === 'venueName' ? 'Lugar (Salón / Hacienda - Recepción)' :
                       selectedElement.dataBinding.field === 'romanticQuote' ? 'Frase Romántica' :
                       selectedElement.dataBinding.field === 'headerTag' ? 'Etiqueta de Encabezado' :
                       selectedElement.dataBinding.field === 'footerGreeting' ? 'Despedida / Saludo' :
                       selectedElement.dataBinding.field}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateElement(selectedElement.id, { dataBinding: undefined })}
                className="text-[10px] font-semibold text-blue-700 hover:text-blue-900 underline shrink-0 transition-colors"
                title="Desvincular del evento para escribir texto personalizado"
              >
                Desvincular
              </button>
            </div>
            <p className="text-[10px] text-blue-600/80 italic">
              Sincronizado automáticamente con los datos principales de Casanovia.
            </p>
          </div>
        )}

        {selectedElement.type === 'text' && !selectedElement.dataBinding && (
          <div>
            <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Texto</label>
            <textarea 
              className="w-full text-xs p-2 border border-[#D9CEBF] rounded-lg bg-[#FAF8F5] resize-none text-gray-900"
              rows={3}
              value={selectedElement.content.text || ''}
              onChange={(e) => handleUpdateContent(e.target.value)}
            />
            <div className="mt-1.5 flex items-center justify-between bg-gray-50 p-1.5 rounded-lg border border-gray-200">
              <span className="text-[10px] text-gray-500 font-medium">Vincular a dato:</span>
              <select
                className="text-[10px] py-0.5 px-1.5 border border-gray-300 rounded bg-white text-gray-800 outline-none"
                value=""
                onChange={(e) => {
                  const field = e.target.value;
                  if (!field) return;
                  const liveVenue = (eventData?.venueName && eventData.venueName.trim().toLowerCase() !== 'lugar')
                    ? eventData.venueName.trim()
                    : (eventData?.receptionVenue?.name?.trim() || 'Lugar');
                  let newText = selectedElement.content.text;
                  if (field === 'venueName') newText = liveVenue;
                  else if (field === 'coupleNames' && eventData?.coupleNames) newText = `${eventData.coupleNames[0]} & ${eventData.coupleNames[1]}`;
                  else if (field === 'eventDate' && eventData?.eventDate) newText = formatSpanishDateLong(eventData.eventDate);
                  else if (field === 'romanticQuote' && eventData?.romanticQuote) newText = `"${eventData.romanticQuote}"`;
                  updateElement(selectedElement.id, {
                    dataBinding: { field: field as any },
                    content: { ...selectedElement.content, text: newText }
                  });
                }}
              >
                <option value="">Seleccionar campo...</option>
                <option value="venueName">Nombre Salón / Hacienda (Recepción)</option>
                <option value="coupleNames">Nombre del Evento</option>
                <option value="eventDate">Fecha de la Boda</option>
                <option value="romanticQuote">Frase Romántica</option>
              </select>
            </div>
          </div>
        )}

        {!['event-ceremony-card', 'event-reception-card', 'dress-code-card', 'wishes-wall-card', 'countdown-widget', 'interactive-button', 'image', 'image-frame', 'audio-player'].includes(selectedElement.type) && (
          <div>
            <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Color</label>
            <div className="flex items-center space-x-2 mb-2">
              <input 
                type="color" 
                className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                value={selectedElement.style.fill || '#000000'}
                onChange={(e) => {
                  handleUpdateStyle('fill', e.target.value);
                  handleUpdateStyle('isDefaultStyle', false);
                }}
              />
              <input 
                type="text" 
                className="flex-1 text-xs p-1.5 border border-[#D9CEBF] rounded uppercase font-mono text-gray-900"
                value={selectedElement.style.fill || '#000000'}
                onChange={(e) => {
                  handleUpdateStyle('fill', e.target.value);
                  handleUpdateStyle('isDefaultStyle', false);
                }}
              />
            </div>
            <div className="flex space-x-1">
               {[
                 { id: 'primary', color: themePalette?.primary || '#6A2534' },
                 { id: 'secondary', color: themePalette?.secondary || '#D4AF37' },
                 { id: 'text', color: themePalette?.text || '#2D3748' },
                 { id: 'muted', color: themePalette?.muted || '#718096' },
                 { id: 'accent', color: themePalette?.accent || '#C5A880' }
               ].map(swatch => (
                 <button 
                   key={swatch.id}
                   className="w-6 h-6 rounded border border-gray-200"
                   style={{ backgroundColor: swatch.color }}
                   title={swatch.id}
                   onClick={() => handleUpdateStyle('fill', swatch.color)}
                 />
               ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* CARD PROPS: Event Details, Dress Code, Wishes Wall        */}
        {/* ========================================================= */}
        {['event-ceremony-card', 'event-reception-card', 'dress-code-card', 'wishes-wall-card', 'couple-quote-contacts-card'].includes(selectedElement.type) && (() => {
          const isCeremony = selectedElement.type === 'event-ceremony-card';
          const isReception = selectedElement.type === 'event-reception-card';
          const isDressCode = selectedElement.type === 'dress-code-card';
          const isWishesWall = selectedElement.type === 'wishes-wall-card';
          const isCoupleQuoteContacts = selectedElement.type === 'couple-quote-contacts-card';
          const content = selectedElement.content || {};
          const style = selectedElement.style || {};
          const align = (style.align || style.textAlign || 'left') as 'left' | 'center' | 'right';

          return (
            <div className="space-y-4">
              {/* SECTION 1: CONTENIDO DE LA FICHA */}
              <div className="p-3 bg-white/70 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
                <div className="flex items-center space-x-1.5 border-b border-gray-200/60 pb-2">
                  {isCeremony && <Church className="w-4 h-4 text-emerald-700" />}
                  {isReception && <PartyPopper className="w-4 h-4 text-amber-700" />}
                  {isDressCode && <Shirt className="w-4 h-4 text-indigo-700" />}
                  {isWishesWall && <MessageSquare className="w-4 h-4 text-rose-700" />}
                  {isCoupleQuoteContacts && <Quote className="w-4 h-4 text-amber-600" />}
                  <span className="text-[11px] font-bold text-gray-800 uppercase tracking-wider">
                    {isCeremony ? 'Contenido Ceremonia' :
                     isReception ? 'Contenido Recepción' :
                     isDressCode ? 'Contenido Vestimenta' :
                     isWishesWall ? 'Contenido Muro Deseos' : 'Frase, Nombres & Contactos'}
                  </span>
                </div>

                {/* Event Ceremony & Reception Card Fields */}
                {(isCeremony || isReception) && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Etiqueta / Distintivo
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.badge ?? (isCeremony ? '⛪ Ceremonia Religiosa' : '🥂 Recepción & Fiesta')}
                        onChange={(e) => handleUpdateContentKey('badge', e.target.value)}
                        placeholder="Ej. Ceremonia Religiosa"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Lugar / Templo / Salón
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.venueName ?? (isCeremony ? 'Parroquia Nuestra Señora' : 'Hacienda Villa del Sol')}
                        onChange={(e) => handleUpdateContentKey('venueName', e.target.value)}
                        placeholder="Ej. Parroquia San José"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Horario / Hora
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.time ?? (isCeremony ? '17:00 hrs (Puntual)' : '19:30 hrs')}
                        onChange={(e) => handleUpdateContentKey('time', e.target.value)}
                        placeholder="Ej. 17:00 hrs (Puntual)"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Dirección Completa
                      </label>
                      <textarea 
                        rows={2}
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none resize-none"
                        value={content.address ?? 'Av. Principal #123, Zona Colonial'}
                        onChange={(e) => handleUpdateContentKey('address', e.target.value)}
                        placeholder="Ej. Av. Principal #123, Centro Histórico"
                      />
                    </div>

                    <div className="pt-2 border-t border-gray-100 space-y-2">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Enlaces de Navegación</p>
                      <div>
                        <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">Enlace Google Maps</label>
                        <input 
                          type="text"
                          className="w-full text-[11px] p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white outline-none"
                          value={content.googleMapsUrl || ''}
                          onChange={(e) => handleUpdateContentKey('googleMapsUrl', e.target.value)}
                          placeholder="https://maps.google.com/?q=..."
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">Enlace Waze</label>
                        <input 
                          type="text"
                          className="w-full text-[11px] p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white outline-none"
                          value={content.wazeUrl || ''}
                          onChange={(e) => handleUpdateContentKey('wazeUrl', e.target.value)}
                          placeholder="https://waze.com/ul?q=..."
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Dress Code Card Fields */}
                {isDressCode && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Etiqueta / Distintivo
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.badge ?? '👔 Código de Vestimenta'}
                        onChange={(e) => handleUpdateContentKey('badge', e.target.value)}
                        placeholder="Ej. Código de Vestimenta"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Estilo / Título (Código)
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.styleName ?? 'Formal Rigurosa'}
                        onChange={(e) => handleUpdateContentKey('styleName', e.target.value)}
                        placeholder="Ej. Formal Rigurosa / Black Tie"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Indicaciones y Descripción
                      </label>
                      <textarea 
                        rows={3}
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none resize-none"
                        value={content.description ?? 'Damas: Vestido largo de gala en tonos tierra o pastel. Caballeros: Traje oscuro o smoking formal.'}
                        onChange={(e) => handleUpdateContentKey('description', e.target.value)}
                        placeholder="Indicaciones para damas y caballeros..."
                      />
                    </div>

                    {/* Color Palette List */}
                    <div className="pt-2 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                          Paleta Sugerida
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const curColors = content.suggestedColors || [
                              { name: 'Esmeralda', hex: '#2A4736' },
                              { name: 'Salvia', hex: '#8A9A86' },
                              { name: 'Champán', hex: '#D4AF37' },
                              { name: 'Arena', hex: '#C5A880' },
                            ];
                            handleUpdateContentKey('suggestedColors', [
                              ...curColors,
                              { name: 'Color ' + (curColors.length + 1), hex: '#C5A880' }
                            ]);
                          }}
                          className="inline-flex items-center space-x-1 text-[10px] text-blue-700 font-semibold hover:text-blue-900"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Agregar Color</span>
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        {(content.suggestedColors || [
                          { name: 'Esmeralda', hex: '#2A4736' },
                          { name: 'Salvia', hex: '#8A9A86' },
                          { name: 'Champán', hex: '#D4AF37' },
                          { name: 'Arena', hex: '#C5A880' },
                        ]).map((col: { name: string; hex: string }, idx: number) => (
                          <div key={idx} className="flex items-center space-x-2 bg-gray-50 p-1.5 rounded-lg border border-gray-200/80">
                            <input 
                              type="color" 
                              className="w-6 h-6 rounded cursor-pointer border-0 p-0 shrink-0"
                              value={col.hex}
                              onChange={(e) => {
                                const cur = [...(content.suggestedColors || [
                                  { name: 'Esmeralda', hex: '#2A4736' },
                                  { name: 'Salvia', hex: '#8A9A86' },
                                  { name: 'Champán', hex: '#D4AF37' },
                                  { name: 'Arena', hex: '#C5A880' },
                                ])];
                                cur[idx] = { ...cur[idx], hex: e.target.value };
                                handleUpdateContentKey('suggestedColors', cur);
                              }}
                            />
                            <input 
                              type="text"
                              className="flex-1 text-[11px] p-1 text-gray-900 border border-gray-200 rounded bg-white"
                              value={col.name}
                              placeholder="Nombre color"
                              onChange={(e) => {
                                const cur = [...(content.suggestedColors || [
                                  { name: 'Esmeralda', hex: '#2A4736' },
                                  { name: 'Salvia', hex: '#8A9A86' },
                                  { name: 'Champán', hex: '#D4AF37' },
                                  { name: 'Arena', hex: '#C5A880' },
                                ])];
                                cur[idx] = { ...cur[idx], name: e.target.value };
                                handleUpdateContentKey('suggestedColors', cur);
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const cur = [...(content.suggestedColors || [
                                  { name: 'Esmeralda', hex: '#2A4736' },
                                  { name: 'Salvia', hex: '#8A9A86' },
                                  { name: 'Champán', hex: '#D4AF37' },
                                  { name: 'Arena', hex: '#C5A880' },
                                ])];
                                cur.splice(idx, 1);
                                handleUpdateContentKey('suggestedColors', cur);
                              }}
                              className="p-1 text-gray-400 hover:text-rose-600 rounded"
                              title="Eliminar color"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Wishes Wall Card Fields */}
                {isWishesWall && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Etiqueta / Distintivo
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.badge ?? '💌 Muro de los Deseos'}
                        onChange={(e) => handleUpdateContentKey('badge', e.target.value)}
                        placeholder="Ej. Muro de los Deseos"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Título Principal
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.title ?? 'Muro de los Deseos'}
                        onChange={(e) => handleUpdateContentKey('title', e.target.value)}
                        placeholder="Ej. Muro de los Deseos"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Subtítulo / Instrucción
                      </label>
                      <textarea 
                        rows={2}
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none resize-none"
                        value={content.subtitle ?? 'Deseos y bendiciones de nuestros invitados'}
                        onChange={(e) => handleUpdateContentKey('subtitle', e.target.value)}
                        placeholder="Mensaje de invitación a dejar deseos..."
                      />
                    </div>

                    {/* Wishes sample items */}
                    <div className="pt-2 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                          Deseos de Ejemplo
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const curWishes = content.wishes?.length > 0 ? content.wishes : [
                              { author: 'Familia Ramírez', message: '¡Que su hogar siempre rebose de alegría, paz y amor incondicional!' },
                              { author: 'Carlos y Sofía', message: '¡Felicitaciones en esta nueva etapa! Los queremos un montón.' }
                            ];
                            handleUpdateContentKey('wishes', [
                              ...curWishes,
                              { author: 'Invitado', message: '¡Muchas felicidades y bendiciones!' }
                            ]);
                          }}
                          className="inline-flex items-center space-x-1 text-[10px] text-blue-700 font-semibold hover:text-blue-900"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Agregar Deseo</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {(content.wishes?.length > 0 ? content.wishes : [
                          { author: 'Familia Ramírez', message: '¡Que su hogar siempre rebose de alegría, paz y amor incondicional!' },
                          { author: 'Carlos y Sofía', message: '¡Felicitaciones en esta nueva etapa! Los queremos un montón.' }
                        ]).map((w: { author: string; message: string }, idx: number) => (
                          <div key={idx} className="bg-gray-50 p-2 rounded-lg border border-gray-200/80 space-y-1 relative">
                            <div className="flex items-center justify-between">
                              <input 
                                type="text"
                                className="text-[11px] p-1 font-bold text-gray-900 border border-gray-200 rounded bg-white w-2/3"
                                value={w.author}
                                placeholder="Autor"
                                onChange={(e) => {
                                  const cur = [...(content.wishes || [
                                    { author: 'Familia Ramírez', message: '¡Que su hogar siempre rebose de alegría, paz y amor incondicional!' },
                                    { author: 'Carlos y Sofía', message: '¡Felicitaciones en esta nueva etapa! Los queremos un montón.' }
                                  ])];
                                  cur[idx] = { ...cur[idx], author: e.target.value };
                                  handleUpdateContentKey('wishes', cur);
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const cur = [...(content.wishes || [
                                    { author: 'Familia Ramírez', message: '¡Que su hogar siempre rebose de alegría, paz y amor incondicional!' },
                                    { author: 'Carlos y Sofía', message: '¡Felicitaciones en esta nueva etapa! Los queremos un montón.' }
                                  ])];
                                  cur.splice(idx, 1);
                                  handleUpdateContentKey('wishes', cur);
                                }}
                                className="p-1 text-gray-400 hover:text-rose-600 rounded"
                                title="Eliminar deseo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea 
                              rows={2}
                              className="w-full text-[11px] p-1 text-gray-700 border border-gray-200 rounded bg-white resize-none"
                              value={w.message}
                              placeholder="Mensaje de felicitación..."
                              onChange={(e) => {
                                const cur = [...(content.wishes || [
                                  { author: 'Familia Ramírez', message: '¡Que su hogar siempre rebose de alegría, paz y amor incondicional!' },
                                  { author: 'Carlos y Sofía', message: '¡Felicitaciones en esta nueva etapa! Los queremos un montón.' }
                                ])];
                                cur[idx] = { ...cur[idx], message: e.target.value };
                                handleUpdateContentKey('wishes', cur);
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Couple Quote & Contacts Card Fields */}
                {isCoupleQuoteContacts && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Etiqueta / Distintivo
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.badge ?? '💍 Frase, Nombres & Contactos'}
                        onChange={(e) => handleUpdateContentKey('badge', e.target.value)}
                        placeholder="Ej. Nuestra Boda"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Nombres de los Novios
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none font-serif"
                        value={content.coupleNames ?? 'Romina & Herly'}
                        onChange={(e) => handleUpdateContentKey('coupleNames', e.target.value)}
                        placeholder="Ej. Romina & Herly"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Frase / Cita de Amor
                      </label>
                      <textarea 
                        rows={3}
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none italic resize-none"
                        value={content.quote ?? 'El amor no se mira, se siente, y aún más cuando se comparte con quienes amamos. ¡Gracias por acompañarnos!'}
                        onChange={(e) => handleUpdateContentKey('quote', e.target.value)}
                        placeholder="Frase o cita romántica..."
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Fecha o Subtítulo
                      </label>
                      <input 
                        type="text"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none"
                        value={content.weddingDate ?? '15 de Noviembre de 2026'}
                        onChange={(e) => handleUpdateContentKey('weddingDate', e.target.value)}
                        placeholder="Ej. 15 de Noviembre de 2026"
                      />
                    </div>

                    <div className="pt-2 border-t border-gray-100 space-y-2">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Datos de Contacto</p>
                      <div>
                        <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">Título Sección Contacto</label>
                        <input 
                          type="text"
                          className="w-full text-[11px] p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white outline-none"
                          value={content.contactTitle ?? 'Confirmación & Contactos'}
                          onChange={(e) => handleUpdateContentKey('contactTitle', e.target.value)}
                          placeholder="Ej. Confirmación & Contactos"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">Teléfono / WhatsApp</label>
                        <input 
                          type="text"
                          className="w-full text-[11px] p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white outline-none"
                          value={content.contactPhone ?? '+54 9 11 1234-5678'}
                          onChange={(e) => handleUpdateContentKey('contactPhone', e.target.value)}
                          placeholder="Ej. +54 9 11 1234-5678"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">Correo Electrónico</label>
                        <input 
                          type="email"
                          className="w-full text-[11px] p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white outline-none"
                          value={content.contactEmail ?? 'contacto@nuestraboda.com'}
                          onChange={(e) => handleUpdateContentKey('contactEmail', e.target.value)}
                          placeholder="Ej. contacto@nuestraboda.com"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">Nota o Aclaración</label>
                        <input 
                          type="text"
                          className="w-full text-[11px] p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white outline-none"
                          value={content.contactNote ?? 'Por favor confirma tu asistencia lo antes posible.'}
                          onChange={(e) => handleUpdateContentKey('contactNote', e.target.value)}
                          placeholder="Ej. Por favor confirma tu asistencia..."
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 2: TIPOGRAFÍA, TAMAÑOS Y ALINEADO */}
              <div className="p-3 bg-white/70 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
                <div className="flex items-center space-x-1.5 border-b border-gray-200/60 pb-2">
                  <Type className="w-4 h-4 text-gray-700" />
                  <span className="text-[11px] font-bold text-gray-800 uppercase tracking-wider">
                    Tipografía y Textos
                  </span>
                </div>

                {/* Title Font */}
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Tipografía del Título
                  </label>
                  <FontPicker 
                    value={style.titleFontFamily || style.fontFamily || 'Playfair Display, serif'}
                    onChange={(font) => handleUpdateStyle('titleFontFamily', font)}
                  />
                </div>

                {/* Body Font */}
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Tipografía de Textos / Cuerpo
                  </label>
                  <FontPicker 
                    value={style.fontFamily || 'sans-serif'}
                    onChange={(font) => handleUpdateStyle('fontFamily', font)}
                  />
                </div>

                {/* Text Alignment */}
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Alineación de Textos
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        handleUpdateStyle('align', 'left');
                        handleUpdateStyle('textAlign', 'left');
                      }}
                      className={`flex items-center justify-center space-x-1 py-1.5 px-2 rounded-lg border text-xs font-medium transition-all ${
                        align === 'left'
                          ? 'bg-[#2D3748] text-white border-[#2D3748] shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                      <span>Izquierda</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleUpdateStyle('align', 'center');
                        handleUpdateStyle('textAlign', 'center');
                      }}
                      className={`flex items-center justify-center space-x-1 py-1.5 px-2 rounded-lg border text-xs font-medium transition-all ${
                        align === 'center'
                          ? 'bg-[#2D3748] text-white border-[#2D3748] shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                      <span>Centro</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleUpdateStyle('align', 'right');
                        handleUpdateStyle('textAlign', 'right');
                      }}
                      className={`flex items-center justify-center space-x-1 py-1.5 px-2 rounded-lg border text-xs font-medium transition-all ${
                        align === 'right'
                          ? 'bg-[#2D3748] text-white border-[#2D3748] shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                      <span>Derecha</span>
                    </button>
                  </div>
                </div>

                {/* Font Sizes Grid */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Título (px)
                    </label>
                    <input 
                      type="number"
                      min="12"
                      max="40"
                      className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                      value={style.titleFontSize || 18}
                      onChange={(e) => handleUpdateStyle('titleFontSize', parseInt(e.target.value) || 18)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Cuerpo (px)
                    </label>
                    <input 
                      type="number"
                      min="8"
                      max="24"
                      className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                      value={style.bodyFontSize || 11}
                      onChange={(e) => handleUpdateStyle('bodyFontSize', parseInt(e.target.value) || 11)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Badge (px)
                    </label>
                    <input 
                      type="number"
                      min="8"
                      max="20"
                      className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                      value={style.badgeFontSize || 11}
                      onChange={(e) => handleUpdateStyle('badgeFontSize', parseInt(e.target.value) || 11)}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: COLORES Y FONDO DE LA TARJETA */}
              <div className="p-3 bg-white/70 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
                <div className="flex items-center space-x-1.5 border-b border-gray-200/60 pb-2">
                  <Palette className="w-4 h-4 text-purple-700" />
                  <span className="text-[11px] font-bold text-gray-800 uppercase tracking-wider">
                    Colores y Fondo
                  </span>
                </div>

                {/* Background color */}
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Color de Fondo de la Ficha
                  </label>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="color" 
                      className="w-8 h-8 rounded cursor-pointer border-0 p-0 shrink-0"
                      value={style.backgroundColor || '#FAF8F5'}
                      onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                    />
                    <input 
                      type="text" 
                      className="flex-1 text-xs p-1.5 border border-gray-200 rounded-lg uppercase font-mono text-gray-900 bg-white"
                      value={style.backgroundColor || '#FAF8F5'}
                      onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                    />
                  </div>
                </div>

                {/* Title and Body Text Colors in 2 cols */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Color del Título
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input 
                        type="color" 
                        className="w-7 h-7 rounded cursor-pointer border-0 p-0 shrink-0"
                        value={style.titleColor || '#2D2A26'}
                        onChange={(e) => handleUpdateStyle('titleColor', e.target.value)}
                      />
                      <input 
                        type="text" 
                        className="flex-1 text-[11px] p-1 border border-gray-200 rounded uppercase font-mono text-gray-900 bg-white"
                        value={style.titleColor || '#2D2A26'}
                        onChange={(e) => handleUpdateStyle('titleColor', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Color de Textos
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input 
                        type="color" 
                        className="w-7 h-7 rounded cursor-pointer border-0 p-0 shrink-0"
                        value={style.color || '#524B42'}
                        onChange={(e) => handleUpdateStyle('color', e.target.value)}
                      />
                      <input 
                        type="text" 
                        className="flex-1 text-[11px] p-1 border border-gray-200 rounded uppercase font-mono text-gray-900 bg-white"
                        value={style.color || '#524B42'}
                        onChange={(e) => handleUpdateStyle('color', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Badge and Border Colors in 2 cols */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Color Distintivo / Acento
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input 
                        type="color" 
                        className="w-7 h-7 rounded cursor-pointer border-0 p-0 shrink-0"
                        value={style.accentColor || (isCeremony ? '#8A9A86' : '#C5A880')}
                        onChange={(e) => handleUpdateStyle('accentColor', e.target.value)}
                      />
                      <input 
                        type="text" 
                        className="flex-1 text-[11px] p-1 border border-gray-200 rounded uppercase font-mono text-gray-900 bg-white"
                        value={style.accentColor || (isCeremony ? '#8A9A86' : '#C5A880')}
                        onChange={(e) => handleUpdateStyle('accentColor', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Color de Borde
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input 
                        type="color" 
                        className="w-7 h-7 rounded cursor-pointer border-0 p-0 shrink-0"
                        value={style.borderColor || '#EADDCE'}
                        onChange={(e) => handleUpdateStyle('borderColor', e.target.value)}
                      />
                      <input 
                        type="text" 
                        className="flex-1 text-[11px] p-1 border border-gray-200 rounded uppercase font-mono text-gray-900 bg-white"
                        value={style.borderColor || '#EADDCE'}
                        onChange={(e) => handleUpdateStyle('borderColor', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Border width and corner radius */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Grosor Borde (px)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      max="12"
                      className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                      value={style.strokeWidth ?? 1}
                      onChange={(e) => handleUpdateStyle('strokeWidth', parseInt(e.target.value) || 0)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Redondeo (px)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      max="40"
                      className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                      value={style.borderRadius ?? 20}
                      onChange={(e) => handleUpdateStyle('borderRadius', parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })()}


        {selectedElement.type === 'image' && (
          <div className="space-y-4">
            {(selectedElement.content?.isSvg || Boolean(selectedElement.content?.rawSvgText) || Boolean(selectedElement.content?.svgText)) && (
              <div className="p-3 bg-[#EBEBEB] rounded-2xl shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] border border-white/60 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    <span>Estilo de Objeto SVG / Vector</span>
                  </label>
                </div>

                {/* Color de Relleno */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">Color de Relleno</span>
                    <label className="flex items-center space-x-1 cursor-pointer text-[10px] text-gray-500">
                      <input
                        type="checkbox"
                        checked={selectedElement.style.fill === 'transparent'}
                        onChange={(e) => handleSvgAdvancedUpdate({ fill: e.target.checked ? 'transparent' : '#2D3748' })}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-400"
                      />
                      <span>Sin Relleno</span>
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="relative w-8 h-8 rounded-xl bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] p-1 flex items-center justify-center shrink-0">
                      <input 
                        type="color" 
                        disabled={selectedElement.style.fill === 'transparent'}
                        className="w-full h-full rounded-lg cursor-pointer border-0 bg-transparent p-0 disabled:opacity-30"
                        value={selectedElement.style.fill && selectedElement.style.fill !== 'transparent' ? selectedElement.style.fill : '#2D3748'}
                        onChange={(e) => handleSvgAdvancedUpdate({ fill: e.target.value })}
                        title="Seleccionar color de relleno"
                      />
                    </div>
                    <input 
                      type="text" 
                      disabled={selectedElement.style.fill === 'transparent'}
                      className="flex-1 text-xs py-1.5 px-2 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-xl uppercase font-mono font-bold text-gray-800 outline-none disabled:opacity-30"
                      value={selectedElement.style.fill || '#2D3748'}
                      onChange={(e) => handleSvgAdvancedUpdate({ fill: e.target.value })}
                      placeholder="#2D3748"
                    />
                  </div>

                  {/* Theme Palette Swatches for Fill */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    {[
                      { id: 'primary', color: themePalette?.primary, label: 'Principal' },
                      { id: 'secondary', color: themePalette?.secondary, label: 'Secundario' },
                      { id: 'text', color: themePalette?.text, label: 'Texto' },
                      { id: 'accent', color: themePalette?.accent, label: 'Acento' },
                      { color: '#2D3748', label: 'Grafito' },
                      { color: '#000000', label: 'Negro' },
                      { color: '#B08D57', label: 'Dorado' },
                      { color: '#FFFFFF', label: 'Blanco' },
                    ].filter(s => !!s.color).map(swatch => (
                      <button 
                        key={swatch.color + swatch.label}
                        type="button"
                        className={`w-5 h-5 rounded-md transition-transform hover:scale-110 active:scale-95 shadow-xs border ${selectedElement.style.fill?.toLowerCase() === swatch.color?.toLowerCase() ? 'ring-2 ring-purple-500 border-white' : 'border-gray-300'}`}
                        style={{ backgroundColor: swatch.color }}
                        title={`${swatch.label}: ${swatch.color}`}
                        onClick={() => handleSvgAdvancedUpdate({ fill: swatch.color })}
                      />
                    ))}
                  </div>
                </div>

                {/* Color de Borde */}
                <div className="space-y-1.5 pt-2 border-t border-gray-300/50">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">Color de Borde</span>
                    <label className="flex items-center space-x-1 cursor-pointer text-[10px] text-gray-500">
                      <input
                        type="checkbox"
                        checked={!selectedElement.style.stroke || selectedElement.style.stroke === 'transparent'}
                        onChange={(e) => handleSvgAdvancedUpdate({ 
                          stroke: e.target.checked ? 'transparent' : '#2D3748', 
                          strokeWidth: e.target.checked ? 0 : Math.max(1, selectedElement.style.strokeWidth || 2) 
                        })}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-400"
                      />
                      <span>Sin Borde</span>
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="relative w-8 h-8 rounded-xl bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] p-1 flex items-center justify-center shrink-0">
                      <input 
                        type="color" 
                        disabled={!selectedElement.style.stroke || selectedElement.style.stroke === 'transparent'}
                        className="w-full h-full rounded-lg cursor-pointer border-0 bg-transparent p-0 disabled:opacity-30"
                        value={selectedElement.style.stroke && selectedElement.style.stroke !== 'transparent' ? selectedElement.style.stroke : '#2D3748'}
                        onChange={(e) => handleSvgAdvancedUpdate({ stroke: e.target.value })}
                        title="Seleccionar color de borde"
                      />
                    </div>
                    <input 
                      type="text" 
                      disabled={!selectedElement.style.stroke || selectedElement.style.stroke === 'transparent'}
                      className="flex-1 text-xs py-1.5 px-2 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-xl uppercase font-mono font-bold text-gray-800 outline-none disabled:opacity-30"
                      value={selectedElement.style.stroke || 'transparent'}
                      onChange={(e) => handleSvgAdvancedUpdate({ stroke: e.target.value })}
                      placeholder="transparent"
                    />
                  </div>

                  {/* Grosor de Borde */}
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      <span>Grosor de Borde</span>
                      <span className="font-mono text-gray-700">{selectedElement.style.strokeWidth ?? 0} px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      step="1"
                      className="w-full accent-[#2D3748] cursor-pointer"
                      value={selectedElement.style.strokeWidth ?? 0}
                      onChange={(e) => {
                        const w = parseInt(e.target.value) || 0;
                        const strokeColor = w > 0 && (!selectedElement.style.stroke || selectedElement.style.stroke === 'transparent') ? '#2D3748' : selectedElement.style.stroke;
                        handleSvgAdvancedUpdate({ strokeWidth: w, stroke: strokeColor });
                      }}
                    />
                  </div>
                </div>

                {/* Transparencia (Opacidad) */}
                <div className="pt-2 border-t border-gray-300/50">
                  <div className="flex items-center justify-between text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    <span>Transparencia</span>
                    <span className="font-mono text-gray-700">{Math.round((selectedElement.style.opacity ?? 1) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="1"
                    step="0.05"
                    className="w-full accent-[#2D3748] cursor-pointer"
                    value={selectedElement.style.opacity ?? 1}
                    onChange={(e) => handleSvgAdvancedUpdate({ opacity: parseFloat(e.target.value) || 1 })}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Forma de la Foto</label>
              <div className="grid grid-cols-4 gap-2">
                {['none', 'circle', 'ellipse', 'rounded', 'arch', 'heart', 'scallop', 'diamond'].map(mask => (
                  <button 
                    key={mask}
                    className={`p-1.5 border rounded-lg flex items-center justify-center bg-gray-50 ${selectedElement.style.maskId === mask ? 'border-transparent bg-[#FAF8F5]' : 'border-gray-200'}`}
                    onClick={() => handleUpdateStyle('maskId', mask)}
                    title={mask}
                  >
                     <div className="w-6 h-6 bg-gray-300" style={{
                       borderRadius: mask === 'circle' ? '50%' : mask === 'rounded' ? '4px' : '0'
                     }}></div>
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Marco Decorativo</label>
              <div className="grid grid-cols-3 gap-2">
                 <button 
                    className={`p-2 border rounded-lg text-xs ${!selectedElement.style.frameId ? 'border-transparent bg-[#FAF8F5]' : 'border-gray-200'}`}
                    onClick={() => handleUpdateStyle('frameId', null)}
                  >
                    Ninguno
                  </button>
                  <button 
                    className={`p-2 border rounded-lg text-xs ${selectedElement.style.frameId === 'gold-line' ? 'border-transparent bg-[#FAF8F5]' : 'border-gray-200'}`}
                    onClick={() => handleUpdateStyle('frameId', 'gold-line')}
                  >
                    Línea Fina
                  </button>
              </div>
            </div>
          </div>
        )}

        {selectedElement.type === 'text' && (
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Tipografía</label>
              <FontPicker 
                value={selectedElement.style.fontFamily || ''}
                onChange={(font) => {
                  handleUpdateStyle('fontFamily', font);
                  handleUpdateStyle('isDefaultStyle', false);
                }}
                onCaseChange={(c) => handleUpdateStyle('textTransform', c)}
                currentCase={selectedElement.style?.textTransform || 'none'}
              />

              {/* Quick preview chips for fonts already used in this design */}
              {(() => {
                const used = Array.from(new Set(
                  currentElements.map((el: any) => el.style?.fontFamily || el.style?.titleFontFamily).filter(Boolean)
                )) as string[];

                if (used.length <= 1) return null;

                return (
                  <div className="mt-2 space-y-1">
                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Fuentes en este diseño:</span>
                    <div className="flex flex-wrap gap-1">
                      {used.map((fontName) => (
                        <button
                          key={fontName}
                          type="button"
                          onClick={() => {
                            handleUpdateStyle('fontFamily', fontName);
                            handleUpdateStyle('isDefaultStyle', false);
                          }}
                          className={`px-2 py-0.5 rounded-lg text-xs transition-all ${
                            selectedElement.style.fontFamily === fontName
                              ? 'bg-amber-600 text-white shadow-xs font-bold'
                              : 'bg-[#EBEBEB] text-gray-700 shadow-[2px_2px_4px_#d1d1d1,-2px_-2px_4px_#ffffff] hover:text-gray-900'
                          }`}
                          style={{ fontFamily: fontName }}
                        >
                          {fontName}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Tamaño</label>
                <div className="flex items-center space-x-1">
                  <button className="px-2 py-1 bg-gray-100 rounded text-gray-900" onClick={() => {
                    handleUpdateStyle('fontSize', Math.max(8, (selectedElement.style.fontSize || 16) - 1));
                    handleUpdateStyle('isDefaultStyle', false);
                  }}>-</button>
                  <input 
                    type="number" 
                    className="w-full text-xs p-1.5 text-gray-900 border border-[#D9CEBF] rounded bg-[#FAF8F5] text-center"
                    value={selectedElement.style.fontSize || 16}
                    onChange={(e) => {
                      handleUpdateStyle('fontSize', parseInt(e.target.value) || 16);
                      handleUpdateStyle('isDefaultStyle', false);
                    }}
                  />
                  <button className="px-2 py-1 bg-gray-100 rounded text-gray-900" onClick={() => {
                    handleUpdateStyle('fontSize', Math.min(144, (selectedElement.style.fontSize || 16) + 1));
                    handleUpdateStyle('isDefaultStyle', false);
                  }}>+</button>
                </div>
              </div>
              
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Peso</label>
                <select 
                  className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition-all"
                  value={selectedElement.style.fontWeight || 400}
                  onChange={(e) => {
                    handleUpdateStyle('fontWeight', parseInt(e.target.value));
                    handleUpdateStyle('isDefaultStyle', false);
                  }}
                >
                  <option value={300}>Light (300)</option>
                  <option value={400}>Regular (400)</option>
                  <option value={500}>Medium (500)</option>
                  <option value={600}>SemiBold (600)</option>
                  <option value={700}>Bold (700)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between bg-gray-50 p-1 rounded-lg">
              <div className="flex space-x-1">
                <button 
                  className={`text-gray-900 p-1.5 rounded ${selectedElement.style.align === 'left' ? 'bg-[#EBEBEB] shadow' : 'hover:bg-gray-200'}`}
                  onClick={() => handleUpdateStyle('align', 'left')}
                >
                  <AlignLeft className="w-4 h-4" />
                </button>
                <button 
                  className={`text-gray-900 p-1.5 rounded ${(selectedElement.style.align || 'center') === 'center' ? 'bg-[#EBEBEB] shadow' : 'hover:bg-gray-200'}`}
                  onClick={() => handleUpdateStyle('align', 'center')}
                >
                  <AlignCenter className="w-4 h-4" />
                </button>
                <button 
                  className={`text-gray-900 p-1.5 rounded ${selectedElement.style.align === 'right' ? 'bg-[#EBEBEB] shadow' : 'hover:bg-gray-200'}`}
                  onClick={() => handleUpdateStyle('align', 'right')}
                >
                  <AlignRight className="w-4 h-4" />
                </button>
                <button 
                  className={`text-gray-900 p-1.5 rounded ${selectedElement.style.align === 'justify' ? 'bg-[#EBEBEB] shadow' : 'hover:bg-gray-200'}`}
                  onClick={() => handleUpdateStyle('align', 'justify')}
                >
                  <AlignJustify className="w-4 h-4" />
                </button>
              </div>

              <div className="flex space-x-1 border-l pl-2 border-gray-200">
                <button 
                  className={`text-gray-900 p-1.5 rounded ${selectedElement.style.fontStyle === 'italic' ? 'bg-[#EBEBEB] shadow' : 'hover:bg-gray-200'}`}
                  onClick={() => handleUpdateStyle('fontStyle', selectedElement.style.fontStyle === 'italic' ? 'normal' : 'italic')}
                >
                  <Italic className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[10px] font-bold text-[#8C8276] uppercase tracking-wider mb-1">
                  <span>Espaciado letras</span>
                  <span>{selectedElement.style.letterSpacing || 0}px</span>
                </div>
                <input 
                  type="range" min="-2" max="20" step="0.5"
                  className="w-full accent-[#2D3748]"
                  value={selectedElement.style.letterSpacing || 0}
                  onChange={(e) => handleUpdateStyle('letterSpacing', parseFloat(e.target.value))}
                />
              </div>
              
              <div>
                <div className="flex justify-between text-[10px] font-bold text-[#8C8276] uppercase tracking-wider mb-1">
                  <span>Altura de línea</span>
                  <span>{selectedElement.style.lineHeight || 1.2}</span>
                </div>
                <input 
                  type="range" min="0.8" max="3" step="0.1"
                  className="w-full accent-[#2D3748]"
                  value={selectedElement.style.lineHeight || 1.2}
                  onChange={(e) => handleUpdateStyle('lineHeight', parseFloat(e.target.value))}
                />
              </div>
            </div>

            <div>
               <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Transformación</label>
               <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                 <button className={`flex-1 text-xs py-1 text-gray-900 ${selectedElement.style.textTransform === 'none' || !selectedElement.style.textTransform ? 'bg-gray-200 font-bold' : 'bg-[#EBEBEB]'}`} onClick={() => handleUpdateStyle('textTransform', 'none')}>Aa</button>
                 <button className={`flex-1 text-xs py-1 text-gray-900 ${selectedElement.style.textTransform === 'uppercase' ? 'bg-gray-200 font-bold' : 'bg-[#EBEBEB]'}`} onClick={() => handleUpdateStyle('textTransform', 'uppercase')}>AA</button>
                 <button className={`flex-1 text-xs py-1 text-gray-900 ${selectedElement.style.textTransform === 'lowercase' ? 'bg-gray-200 font-bold' : 'bg-[#EBEBEB]'}`} onClick={() => handleUpdateStyle('textTransform', 'lowercase')}>aa</button>
                 <button className={`flex-1 text-xs py-1 text-gray-900 ${selectedElement.style.textTransform === 'capitalize' ? 'bg-gray-200 font-bold' : 'bg-[#EBEBEB]'}`} onClick={() => handleUpdateStyle('textTransform', 'capitalize')}>Aa</button>
               </div>
            </div>
            
            <div className="pt-2 border-t border-gray-100">
               <label className="flex items-center space-x-2">
                 <input type="checkbox" checked={selectedElement.style.shadow?.enabled || false} onChange={(e) => handleUpdateStyle('shadow', { ...selectedElement.style.shadow, enabled: e.target.checked, color: 'rgba(0,0,0,0.5)', blur: 5, offsetX: 2, offsetY: 2 })} />
                 <span className="text-xs font-bold text-gray-700">Sombra paralela</span>
               </label>
            </div>
          </div>
        )}


        {selectedElement.type === 'audio-player' && (() => {
          const content = selectedElement.content || {};
          const style = selectedElement.style || {};
          const canonicalSlug = normalizeToCanonicalSlug(eventData?.eventId || parentEventId || '', eventData);

          const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            const ext = (file.name.split('.').pop() || '').toLowerCase();
            const allowed = ['mp3', 'wav', 'ogg', 'm4a', 'mp4', 'aac'];
            if (!allowed.includes(ext)) {
              alert(`Formato .${ext} no soportado. Usa MP3, WAV, OGG o M4A.`);
              return;
            }

            try {
              const res = await uploadAudioToHost(file, canonicalSlug);
              if (res.success && res.url) {
                updateElement(selectedElement.id, {
                  content: {
                    ...content,
                    src: res.url,
                    audioUrl: res.url,
                    fileName: `${canonicalSlug}.${ext}`,
                    originalFileName: file.name
                  }
                });
              }
            } catch (err) {
              console.error('Error al subir audio:', err);
              alert('Error al subir el archivo de audio.');
            }
            e.target.value = '';
          };

          return (
            <div className="space-y-4">
              {/* SECCIÓN 1: ARCHIVO DE AUDIO Y SERVIDOR */}
              <div className="p-3 bg-white/70 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
                <div className="flex items-center space-x-1.5 border-b border-gray-200/60 pb-2">
                  <Music className="w-4 h-4 text-blue-600" />
                  <span className="text-[11px] font-bold text-gray-800 uppercase tracking-wider">
                    Archivo de Audio del Evento
                  </span>
                </div>

                {/* Info Slug Canónico */}
                <div className="p-2 bg-blue-50/80 rounded-xl border border-blue-200/60 text-[10px] text-blue-900 leading-tight">
                  <span className="font-bold">Slug Canónico del Evento: </span>
                  <code className="bg-blue-100/80 px-1 py-0.5 rounded font-mono text-blue-950 font-semibold">{canonicalSlug}</code>
                  <p className="mt-1 text-[9.5px] text-blue-800/90">
                    El archivo se almacena en el servidor como <span className="font-semibold font-mono">{canonicalSlug}.[ext]</span> sin compresión.
                  </p>
                </div>

                {/* Subir Archivo de Audio */}
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Cargar Música de Fondo (MP3, WAV, OGG, M4A)
                  </label>
                  
                  <div className="relative">
                    <input
                      type="file"
                      accept="audio/*,.mp3,.wav,.ogg,.m4a,.mp4"
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      onChange={handleAudioFileUpload}
                    />
                    <button
                      type="button"
                      className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-[#2D3748] text-white hover:bg-black font-semibold text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-blue-300" />
                      <span>{content.src ? 'Cambiar Archivo de Audio' : 'Seleccionar Archivo de Audio'}</span>
                    </button>
                  </div>
                </div>

                {/* Indicador de Archivo / URL Directa */}
                <div>
                  <label className="block text-[9.5px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    URL o Ruta del Archivo
                  </label>
                  <input 
                    type="text" 
                    className="w-full text-xs p-2 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/80 font-mono focus:bg-white focus:border-blue-400 outline-none transition-all"
                    value={content.src || content.audioUrl || ''}
                    onChange={(e) => {
                      updateElement(selectedElement.id, {
                        content: { ...content, src: e.target.value, audioUrl: e.target.value }
                      });
                    }}
                    placeholder={`https://casanovia.pe/uploads/${canonicalSlug}.mp3`}
                  />
                  {content.src && (
                    <div className="mt-1 flex items-center space-x-1 text-[10px] text-emerald-700 font-semibold">
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="truncate">Audio configurado correctamente</span>
                    </div>
                  )}
                </div>

                {/* Título de la Canción */}
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Título de la Canción / Etiqueta
                  </label>
                  <input 
                    type="text" 
                    className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none transition-all"
                    value={content.title || ''}
                    onChange={(e) => handleUpdateContentKey('title', e.target.value)}
                    placeholder="Ej. Nuestra Canción de Boda"
                  />
                </div>
              </div>

              {/* SECCIÓN 2: PERSONALIZACIÓN DEL BOTÓN DE AUDIO */}
              <div className="p-3 bg-white/70 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
                <div className="flex items-center space-x-1.5 border-b border-gray-200/60 pb-2">
                  <Play className="w-4 h-4 text-blue-600 fill-blue-600" />
                  <span className="text-[11px] font-bold text-gray-800 uppercase tracking-wider">
                    Personalización del Botón
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {/* Relleno Botón Reproducir */}
                  <div>
                    <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                      Fondo Botón (Play)
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input 
                        type="color" 
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 shrink-0"
                        value={style.playButtonColor || style.accentColor || '#3B82F6'}
                        onChange={(e) => {
                          handleUpdateStyle('playButtonColor', e.target.value);
                          handleUpdateStyle('accentColor', e.target.value);
                        }}
                      />
                      <input 
                        type="text"
                        className="w-full text-[10px] p-1 font-mono uppercase text-gray-800 border border-gray-200 rounded"
                        value={style.playButtonColor || style.accentColor || '#3B82F6'}
                        onChange={(e) => {
                          handleUpdateStyle('playButtonColor', e.target.value);
                          handleUpdateStyle('accentColor', e.target.value);
                        }}
                      />
                    </div>
                  </div>

                  {/* Relleno Botón Pausa */}
                  <div>
                    <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                      Fondo Botón (Pausa)
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input 
                        type="color" 
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 shrink-0"
                        value={style.pauseButtonColor || style.playButtonColor || '#EF4444'}
                        onChange={(e) => handleUpdateStyle('pauseButtonColor', e.target.value)}
                      />
                      <input 
                        type="text"
                        className="w-full text-[10px] p-1 font-mono uppercase text-gray-800 border border-gray-200 rounded"
                        value={style.pauseButtonColor || style.playButtonColor || '#EF4444'}
                        onChange={(e) => handleUpdateStyle('pauseButtonColor', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Icono Play Color */}
                  <div>
                    <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                      Ícono Reproducir
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input 
                        type="color" 
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 shrink-0"
                        value={style.playIconColor || '#FFFFFF'}
                        onChange={(e) => handleUpdateStyle('playIconColor', e.target.value)}
                      />
                      <input 
                        type="text"
                        className="w-full text-[10px] p-1 font-mono uppercase text-gray-800 border border-gray-200 rounded"
                        value={style.playIconColor || '#FFFFFF'}
                        onChange={(e) => handleUpdateStyle('playIconColor', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Icono Pause Color */}
                  <div>
                    <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                      Ícono Pausa
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input 
                        type="color" 
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 shrink-0"
                        value={style.pauseIconColor || '#FFFFFF'}
                        onChange={(e) => handleUpdateStyle('pauseIconColor', e.target.value)}
                      />
                      <input 
                        type="text"
                        className="w-full text-[10px] p-1 font-mono uppercase text-gray-800 border border-gray-200 rounded"
                        value={style.pauseIconColor || '#FFFFFF'}
                        onChange={(e) => handleUpdateStyle('pauseIconColor', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Escala Proporcional del Botón */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase">
                      Escala Visual del Botón:
                    </span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">
                      {Math.round((style.buttonSizeScale ?? 1) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.05"
                    value={style.buttonSizeScale ?? 1}
                    onChange={(e) => handleUpdateStyle('buttonSizeScale', parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-gray-400">
                    <span>50% (Pequeño)</span>
                    <span>100% (Proporcional)</span>
                    <span>150% (Grande)</span>
                  </div>
                </div>

                {/* Radio de Bordes del Botón */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase">
                      Forma del Botón (Bordes):
                    </span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">
                      {style.buttonBorderRadius !== undefined ? `${style.buttonBorderRadius}px` : 'Circular'}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 pt-0.5">
                    {[
                      { label: 'Círculo', val: 9999 },
                      { label: 'Redondo', val: 16 },
                      { label: 'Suave', val: 8 },
                      { label: 'Recto', val: 0 }
                    ].map(preset => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handleUpdateStyle('buttonBorderRadius', preset.val)}
                        className={`py-1 text-[10px] font-semibold rounded-lg border transition-all cursor-pointer ${
                          (style.buttonBorderRadius ?? 9999) === preset.val
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* SECCIÓN 3: PERSONALIZACIÓN DEL TÍTULO DE LA CANCIÓN */}
              <div className="p-3 bg-white/70 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-gray-200/60 pb-2">
                  <div className="flex items-center space-x-1.5">
                    <Type className="w-4 h-4 text-emerald-600" />
                    <span className="text-[11px] font-bold text-gray-800 uppercase tracking-wider">
                      Título de la Canción
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUpdateStyle('showTitle', style.showTitle === false ? true : false)}
                    className={`px-2 py-0.5 rounded text-[9.5px] font-bold transition-all cursor-pointer ${
                      style.showTitle !== false
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {style.showTitle !== false ? 'Visible' : 'Oculto'}
                  </button>
                </div>

                {style.showTitle !== false && (
                  <div className="space-y-2.5">
                    {/* Texto del título */}
                    <div>
                      <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                        Texto de la Canción
                      </label>
                      <input 
                        type="text" 
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:border-blue-400 outline-none transition-all"
                        value={content.title ?? 'Música de Fondo'}
                        onChange={(e) => handleUpdateContentKey('title', e.target.value)}
                        placeholder="Ej. Perfect - Ed Sheeran"
                      />
                    </div>

                    {/* Tipografía (FontPicker) */}
                    <div>
                      <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                        Fuente Tipográfica
                      </label>
                      <FontPicker 
                        value={style.titleFontFamily || style.fontFamily || 'Montserrat'}
                        onChange={(font) => {
                          handleUpdateStyle('titleFontFamily', font);
                          handleUpdateStyle('fontFamily', font);
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {/* Tamaño de fuente */}
                      <div>
                        <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                          Tamaño (px)
                        </label>
                        <input
                          type="number"
                          min="8"
                          max="48"
                          className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white outline-none"
                          value={style.titleFontSize || 12}
                          onChange={(e) => handleUpdateStyle('titleFontSize', parseInt(e.target.value) || 12)}
                        />
                      </div>

                      {/* Color de la tipografía */}
                      <div>
                        <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                          Color de Texto
                        </label>
                        <div className="flex items-center space-x-1">
                          <input 
                            type="color" 
                            className="w-7 h-7 rounded cursor-pointer border-0 p-0 shrink-0"
                            value={style.titleColor || style.color || '#2D3748'}
                            onChange={(e) => {
                              handleUpdateStyle('titleColor', e.target.value);
                              handleUpdateStyle('color', e.target.value);
                            }}
                          />
                          <input 
                            type="text"
                            className="w-full text-[10px] p-1 font-mono uppercase text-gray-800 border border-gray-200 rounded"
                            value={style.titleColor || style.color || '#2D3748'}
                            onChange={(e) => {
                              handleUpdateStyle('titleColor', e.target.value);
                              handleUpdateStyle('color', e.target.value);
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Estilo y Alineación */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                          Estilo
                        </label>
                        <div className="flex space-x-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateStyle('fontWeight', (style.fontWeight === 'bold' || style.fontWeight === 700) ? 'normal' : 'bold')}
                            className={`flex-1 py-1 text-xs rounded border flex items-center justify-center cursor-pointer ${
                              (style.fontWeight === 'bold' || style.fontWeight === 700) ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            <Bold className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStyle('fontStyle', style.fontStyle === 'italic' ? 'normal' : 'italic')}
                            className={`flex-1 py-1 text-xs rounded border flex items-center justify-center cursor-pointer ${
                              style.fontStyle === 'italic' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            <Italic className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                          Alineación
                        </label>
                        <div className="flex space-x-1">
                          {[
                            { align: 'left', icon: AlignLeft },
                            { align: 'center', icon: AlignCenter },
                            { align: 'right', icon: AlignRight }
                          ].map(item => (
                            <button
                              key={item.align}
                              type="button"
                              onClick={() => {
                                handleUpdateStyle('titleAlign', item.align);
                                handleUpdateStyle('align', item.align);
                              }}
                              className={`flex-1 py-1 text-xs rounded border flex items-center justify-center cursor-pointer ${
                                (style.titleAlign || style.align || 'left') === item.align ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              <item.icon className="w-3.5 h-3.5" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* SECCIÓN 4: FONDO, TRANSPARENCIA Y CONTROLES GENERALES */}
              <div className="p-3 bg-white/70 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
                <div className="flex items-center space-x-1.5 border-b border-gray-200/60 pb-2">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  <span className="text-[11px] font-bold text-gray-800 uppercase tracking-wider">
                    Fondo & Controles
                  </span>
                </div>

                {/* Color de Fondo y Toggle Mostrar/Ocultar Fondo */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl border border-gray-200/80">
                    <span className="text-[10px] font-bold text-gray-700 uppercase">Mostrar Fondo</span>
                    <button
                      type="button"
                      onClick={() => handleUpdateStyle('showBackground', style.showBackground === false ? true : false)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        style.showBackground !== false
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {style.showBackground !== false ? 'Mostrar' : 'Ocultar'}
                    </button>
                  </div>

                  {style.showBackground !== false && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                          Color de Fondo
                        </label>
                        <div className="flex items-center space-x-1.5">
                          <input 
                            type="color" 
                            className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 shrink-0"
                            value={style.backgroundColor || style.fill || '#EBEBEB'}
                            onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                          />
                          <input 
                            type="text"
                            className="w-full text-[10px] p-1 font-mono uppercase text-gray-800 border border-gray-200 rounded"
                            value={style.backgroundColor || style.fill || '#EBEBEB'}
                            onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-semibold text-gray-500 uppercase mb-1">
                          Redondeo Borde (px)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="99"
                          className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white outline-none"
                          value={style.borderRadius ?? 24}
                          onChange={(e) => handleUpdateStyle('borderRadius', parseInt(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Slider Opacidad del Fondo */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase">Transparencia / Opacidad:</span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">
                      {style.containerOpacity ?? 100}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={style.containerOpacity ?? 100}
                    onChange={(e) => handleUpdateStyle('containerOpacity', Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-gray-400">
                    <span>0% (Transparente)</span>
                    <span>50%</span>
                    <span>100% (Sólido)</span>
                  </div>
                </div>

                {/* Control de Volumen Predeterminado */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-600 uppercase flex items-center space-x-1">
                      <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                      <span>Volumen Inicial:</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">
                      {content.volume ?? 80}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={content.volume ?? 80}
                    onChange={(e) => handleUpdateContentKey('volume', Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>

                {/* Toggle Reproducción Automática (Autoplay) */}
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl border border-gray-200/80 pt-2">
                  <div>
                    <span className="text-[10px] font-bold text-gray-700 uppercase block">Reproducción Automática</span>
                    <span className="text-[9px] text-gray-500">Inicia el audio al cargar la invitación</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUpdateContentKey('autoPlay', !Boolean(content.autoPlay))}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      Boolean(content.autoPlay)
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {Boolean(content.autoPlay) ? 'Activado' : 'Desactivado'}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
        
        {selectedElement.type === 'svg-shape' && (
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Tipo de Forma</label>
              <select 
                className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 outline-none"
                value={selectedElement.style.variant || 'rectangle'}
                onChange={(e) => {
                  const newVariant = e.target.value;
                  if (newVariant === 'line') {
                    handleUpdateStyle('variant', 'line');
                    handleUpdateStyle('orientation', selectedElement.style.orientation || 'horizontal');
                    handleUpdateStyle('lineStyle', selectedElement.style.lineStyle || 'solid');
                    handleUpdateStyle('lineCap', selectedElement.style.lineCap || 'round');
                    handleUpdateStyle('fill', 'transparent');
                    const curWidth = selectedElement.style.strokeWidth || 0;
                    if (curWidth <= 0) handleUpdateStyle('strokeWidth', 2);
                    if (!selectedElement.style.stroke || selectedElement.style.stroke === 'transparent') {
                      handleUpdateStyle('stroke', '#2D3748');
                    }
                  } else if (newVariant === 'circle' || newVariant === 'oval') {
                    handleUpdateStyle('variant', newVariant);
                    const curWidth = selectedElement.style.strokeWidth || 0;
                    if (curWidth <= 0) handleUpdateStyle('strokeWidth', 2);
                    if (!selectedElement.style.stroke || selectedElement.style.stroke === 'transparent') {
                      handleUpdateStyle('stroke', '#2D3748');
                    }
                    if (selectedElement.style.fill === 'transparent') {
                      handleUpdateStyle('fill', '#D9CEBF');
                    }
                  } else {
                    handleUpdateStyle('variant', newVariant);
                  }
                }}
              >
                <option value="rectangle">Rectángulo</option>
                <option value="square">Cuadrado</option>
                <option value="circle">Círculo</option>
                <option value="oval">Óvalo</option>
                <option value="line">Línea</option>
                <option value="triangle">Triángulo</option>
                <option value="pentagon">Pentágono</option>
              </select>
            </div>
            
            {selectedElement.style.variant === 'line' ? (
              <div className="space-y-3 p-3 bg-white/70 rounded-2xl border border-gray-200/80 shadow-2xs">
                {/* Orientación */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Orientación de Línea
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const curH = selectedElement.transform.height;
                        const curW = selectedElement.transform.width;
                        handleUpdateStyle('orientation', 'horizontal');
                        updateElement(selectedElement.id, {
                          transform: {
                            ...selectedElement.transform,
                            width: Math.max(curH, curW, 120),
                            height: 24
                          }
                        });
                      }}
                      className={`flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded-xl text-xs font-semibold transition-all ${
                        (selectedElement.style.orientation || 'horizontal') === 'horizontal'
                          ? 'bg-[#2D3748] text-white shadow-xs'
                          : 'bg-[#EBEBEB] text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span>Horizontal (↔)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const curH = selectedElement.transform.height;
                        const curW = selectedElement.transform.width;
                        handleUpdateStyle('orientation', 'vertical');
                        updateElement(selectedElement.id, {
                          transform: {
                            ...selectedElement.transform,
                            height: Math.max(curH, curW, 120),
                            width: 24
                          }
                        });
                      }}
                      className={`flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded-xl text-xs font-semibold transition-all ${
                        selectedElement.style.orientation === 'vertical'
                          ? 'bg-[#2D3748] text-white shadow-xs'
                          : 'bg-[#EBEBEB] text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span>Vertical (↕)</span>
                    </button>
                  </div>
                </div>

                {/* Longitud Slider & Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      Longitud ({selectedElement.style.orientation === 'vertical' ? 'Alto' : 'Ancho'})
                    </label>
                    <span className="text-xs font-mono font-bold text-gray-700">
                      {Math.round(selectedElement.style.orientation === 'vertical' ? selectedElement.transform.height : selectedElement.transform.width)} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="1000"
                    step="5"
                    className="w-full accent-[#2D3748] cursor-pointer"
                    value={Math.round(selectedElement.style.orientation === 'vertical' ? selectedElement.transform.height : selectedElement.transform.width)}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 10;
                      if (selectedElement.style.orientation === 'vertical') {
                        handleUpdateTransform('height', val);
                      } else {
                        handleUpdateTransform('width', val);
                      }
                    }}
                  />
                </div>

                {/* Grosor de Línea Slider & Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      Grosor de Línea
                    </label>
                    <span className="text-xs font-mono font-bold text-gray-700">
                      {selectedElement.style.strokeWidth ?? 2} px
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="range"
                      min="1"
                      max="40"
                      step="1"
                      className="flex-1 accent-[#2D3748] cursor-pointer"
                      value={selectedElement.style.strokeWidth ?? 2}
                      onChange={(e) => handleUpdateStyle('strokeWidth', parseInt(e.target.value) || 1)}
                    />
                    <input
                      type="number"
                      min="1"
                      max="50"
                      className="w-14 text-xs p-1 text-center font-mono text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                      value={selectedElement.style.strokeWidth ?? 2}
                      onChange={(e) => handleUpdateStyle('strokeWidth', parseInt(e.target.value) || 1)}
                    />
                  </div>
                </div>

                {/* Color de Línea */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Color de Línea
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      className="w-9 h-8 p-0.5 border border-gray-200 rounded-lg bg-gray-50/50 cursor-pointer"
                      value={selectedElement.style.stroke && selectedElement.style.stroke !== 'transparent' ? selectedElement.style.stroke : '#2D3748'}
                      onChange={(e) => handleUpdateStyle('stroke', e.target.value)}
                    />
                    <input
                      type="text"
                      className="flex-1 text-xs p-1.5 font-mono text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 uppercase"
                      value={selectedElement.style.stroke || '#2D3748'}
                      onChange={(e) => handleUpdateStyle('stroke', e.target.value)}
                    />
                  </div>
                </div>

                {/* Estilo de Línea (Solid, Dashed, Dotted) */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Estilo de Trazo
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleUpdateStyle('lineStyle', 'solid')}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${
                        (selectedElement.style.lineStyle || 'solid') === 'solid'
                          ? 'bg-[#2D3748] text-white shadow-xs'
                          : 'bg-[#EBEBEB] text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Sólida
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateStyle('lineStyle', 'dashed')}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${
                        selectedElement.style.lineStyle === 'dashed'
                          ? 'bg-[#2D3748] text-white shadow-xs'
                          : 'bg-[#EBEBEB] text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Guiones
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateStyle('lineStyle', 'dotted')}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${
                        selectedElement.style.lineStyle === 'dotted'
                          ? 'bg-[#2D3748] text-white shadow-xs'
                          : 'bg-[#EBEBEB] text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Puntos
                    </button>
                  </div>
                </div>

                {/* Terminación de Línea (lineCap) */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Terminación (Extremos)
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleUpdateStyle('lineCap', 'round')}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${
                        (selectedElement.style.lineCap || 'round') === 'round'
                          ? 'bg-[#2D3748] text-white shadow-xs'
                          : 'bg-[#EBEBEB] text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Redonda
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateStyle('lineCap', 'butt')}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${
                        selectedElement.style.lineCap === 'butt'
                          ? 'bg-[#2D3748] text-white shadow-xs'
                          : 'bg-[#EBEBEB] text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Recta
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateStyle('lineCap', 'square')}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${
                        selectedElement.style.lineCap === 'square'
                          ? 'bg-[#2D3748] text-white shadow-xs'
                          : 'bg-[#EBEBEB] text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Cuadrada
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Color Relleno</label>
                    <div className="flex items-center space-x-1">
                        <input 
                          type="color" 
                          className="w-full h-7 p-0.5 border border-gray-200 rounded bg-gray-50/50 cursor-pointer"
                          value={selectedElement.style.fill || '#cccccc'}
                          onChange={(e) => handleUpdateStyle('fill', e.target.value)}
                          disabled={selectedElement.style.fill === 'transparent'}
                        />
                        <button 
                            className={`text-xs px-2 py-1 rounded border text-gray-900 ${selectedElement.style.fill === 'transparent' ? 'bg-blue-100 border-blue-300' : 'bg-gray-100 border-gray-300'}`}
                            onClick={() => handleUpdateStyle('fill', selectedElement.style.fill === 'transparent' ? '#cccccc' : 'transparent')}
                            title="Alternar transparente"
                        >T</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Color Borde</label>
                    <div className="flex items-center space-x-1">
                        <input 
                          type="color" 
                          className="w-full h-7 p-0.5 border border-gray-200 rounded bg-gray-50/50 cursor-pointer"
                          value={selectedElement.style.stroke && selectedElement.style.stroke !== 'transparent' ? selectedElement.style.stroke : '#2D3748'}
                          onChange={(e) => handleUpdateStyle('stroke', e.target.value)}
                          disabled={selectedElement.style.stroke === 'transparent'}
                        />
                        <button 
                            className={`text-xs px-2 py-1 rounded border text-gray-900 ${selectedElement.style.stroke === 'transparent' ? 'bg-blue-100 border-blue-300' : 'bg-gray-100 border-gray-300'}`}
                            onClick={() => handleUpdateStyle('stroke', selectedElement.style.stroke === 'transparent' ? '#2D3748' : 'transparent')}
                            title="Alternar transparente"
                        >T</button>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Grosor Borde
                      </label>
                      <input 
                        type="number" 
                        min="0"
                        max="50"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                        value={selectedElement.style.strokeWidth ?? 0}
                        onChange={(e) => handleUpdateStyle('strokeWidth', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    {['rectangle', 'square'].includes(selectedElement.style.variant || 'rectangle') && (
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Redondeo Esquinas</label>
                      <input 
                        type="number" 
                        min="0"
                        className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                        value={selectedElement.style.borderRadius || 0}
                        onChange={(e) => handleUpdateStyle('borderRadius', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    )}
                </div>
              </>
            )}
            
          </div>
        )}

        {selectedElement.type === 'interactive-button' && (
          <div className="space-y-4">
            {/* 1. TEXTO Y COMPORTAMIENTO PRINCIPAL */}
            <div className="p-3.5 bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] rounded-2xl border border-gray-200/40 space-y-3">
              <span className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                Contenido del Botón
              </span>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Texto del Botón
                </label>
                <input 
                  type="text" 
                  className="w-full text-xs p-2 text-gray-900 border border-gray-200 rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] focus:border-blue-400 outline-none transition-all"
                  value={selectedElement.content.text || ''}
                  onChange={(e) => handleUpdateContent({ ...selectedElement.content, text: e.target.value })}
                  placeholder="CONFIRMAR ASISTENCIA"
                />
              </div>

              {/* Interruptor de interacción */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                  Habilitar Interacción (Clic)
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={selectedElement.content.interactive !== false}
                    onChange={(e) => handleUpdateContent({ ...selectedElement.content, interactive: e.target.checked })}
                  />
                  <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>
            </div>

            {/* 2. TIPOGRAFÍA Y FORMATO */}
            <div className="p-3.5 bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] rounded-2xl border border-gray-200/40 space-y-3">
              <span className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                Tipografía & Texto
              </span>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Fuente</label>
                <FontPicker 
                  value={selectedElement.style.fontFamily || 'Montserrat'}
                  onChange={(font) => handleUpdateStyle('fontFamily', font)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Tamaño: {selectedElement.style.fontSize || 14}px
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="36"
                    value={selectedElement.style.fontSize || 14}
                    onChange={(e) => handleUpdateStyle('fontSize', parseInt(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Color de Texto
                  </label>
                  <div className="flex items-center space-x-1.5">
                    <input 
                      type="color" 
                      className="w-7 h-7 p-0.5 rounded-lg border border-gray-300 bg-[#EBEBEB] cursor-pointer shrink-0"
                      value={selectedElement.style.color || '#FFFFFF'}
                      onChange={(e) => handleUpdateStyle('color', e.target.value)}
                    />
                    <input
                      type="text"
                      className="w-full text-[10px] font-mono px-1.5 py-1 text-gray-700 rounded-lg border border-gray-200 bg-[#EBEBEB] uppercase"
                      value={selectedElement.style.color || '#FFFFFF'}
                      onChange={(e) => handleUpdateStyle('color', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Estilos: Negrita, Cursiva, Alineación */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center space-x-1 bg-[#EBEBEB] p-1 rounded-xl shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff]">
                  <button
                    type="button"
                    onClick={() => handleUpdateStyle('fontWeight', selectedElement.style.fontWeight === 'bold' ? 'normal' : 'bold')}
                    className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedElement.style.fontWeight === 'bold'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="Negrita"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateStyle('fontStyle', selectedElement.style.fontStyle === 'italic' ? 'normal' : 'italic')}
                    className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                      selectedElement.style.fontStyle === 'italic'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="Cursiva"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center space-x-1 bg-[#EBEBEB] p-1 rounded-xl shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff]">
                  <button
                    type="button"
                    onClick={() => handleUpdateStyle('align', 'left')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      selectedElement.style.align === 'left'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="Alinear a la izquierda"
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateStyle('align', 'center')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      (!selectedElement.style.align || selectedElement.style.align === 'center')
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="Centrar"
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateStyle('align', 'right')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      selectedElement.style.align === 'right'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="Alinear a la derecha"
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. APARIENCIA, BORDES Y COLORES */}
            <div className="p-3.5 bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] rounded-2xl border border-gray-200/40 space-y-3">
              <span className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                Apariencia & Bordes
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Variante</label>
                  <select
                    className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] focus:border-blue-400 outline-none"
                    value={selectedElement.style.variant || 'solid'}
                    onChange={(e) => handleUpdateStyle('variant', e.target.value)}
                  >
                    <option value="solid">Sólido</option>
                    <option value="outline">Contorno</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Color de Relleno
                  </label>
                  <div className="flex items-center space-x-1.5">
                    <input 
                      type="color" 
                      className="w-7 h-7 p-0.5 rounded-lg border border-gray-300 bg-[#EBEBEB] cursor-pointer shrink-0"
                      value={selectedElement.style.backgroundColor || '#2D3748'}
                      onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                    />
                    <input
                      type="text"
                      className="w-full text-[10px] font-mono px-1.5 py-1 text-gray-700 rounded-lg border border-gray-200 bg-[#EBEBEB] uppercase"
                      value={selectedElement.style.backgroundColor || '#2D3748'}
                      onChange={(e) => handleUpdateStyle('backgroundColor', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Bordes */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Ancho Borde: {selectedElement.style.borderWidth !== undefined ? selectedElement.style.borderWidth : (selectedElement.style.variant === 'outline' ? 2 : 0)}px
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={selectedElement.style.borderWidth !== undefined ? selectedElement.style.borderWidth : (selectedElement.style.variant === 'outline' ? 2 : 0)}
                    onChange={(e) => handleUpdateStyle('borderWidth', parseInt(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Color Borde
                  </label>
                  <div className="flex items-center space-x-1.5">
                    <input 
                      type="color" 
                      className="w-7 h-7 p-0.5 rounded-lg border border-gray-300 bg-[#EBEBEB] cursor-pointer shrink-0"
                      value={selectedElement.style.borderColor || selectedElement.style.backgroundColor || '#2D3748'}
                      onChange={(e) => handleUpdateStyle('borderColor', e.target.value)}
                    />
                    <input
                      type="text"
                      className="w-full text-[10px] font-mono px-1.5 py-1 text-gray-700 rounded-lg border border-gray-200 bg-[#EBEBEB] uppercase"
                      value={selectedElement.style.borderColor || selectedElement.style.backgroundColor || '#2D3748'}
                      onChange={(e) => handleUpdateStyle('borderColor', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Radio de Esquinas (Border Radius) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    Radio de Esquinas: {selectedElement.style.borderRadius !== undefined ? selectedElement.style.borderRadius : 20}px
                  </label>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={selectedElement.style.borderRadius !== undefined ? selectedElement.style.borderRadius : 20}
                  onChange={(e) => handleUpdateStyle('borderRadius', parseInt(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer mb-2"
                />
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: 'Recto', val: 0 },
                    { label: 'Suave', val: 12 },
                    { label: 'Redondo', val: 24 },
                    { label: 'Píldora', val: 999 }
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleUpdateStyle('borderRadius', preset.val)}
                      className={`py-1 text-[10px] font-semibold rounded-lg bg-[#EBEBEB] border border-gray-300 shadow-[2px_2px_4px_#d1d1d1,-2px_-2px_4px_#ffffff] hover:bg-white active:shadow-[inset_2px_2px_4px_#d1d1d1] transition-all cursor-pointer ${
                        (selectedElement.style.borderRadius ?? 20) === preset.val ? 'ring-1 ring-blue-500 font-bold text-blue-600' : 'text-gray-600'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. ACCIÓN Y DESTINO DEL BOTÓN */}
            <div className="p-3.5 bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] rounded-2xl border border-gray-200/40 space-y-3">
              <span className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                Acción / Destino del Botón
              </span>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Destino Predefinido
                </label>
                <select
                  className="w-full text-xs p-2 text-gray-900 border border-gray-200 rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] focus:border-blue-400 outline-none transition-all mb-2"
                  value={
                    selectedElement.content.locationSource === 'receptionVenue' || selectedElement.content.actionType === 'reception-maps'
                      ? '__reception_maps__'
                      : selectedElement.content.actionType === 'rsvp' || selectedElement.content.linkUrl === '#rsvp-section'
                      ? '#rsvp-section'
                      : selectedElement.content.linkUrl === '#event-details-section'
                      ? '#event-details-section'
                      : selectedElement.content.linkUrl === '#gift-registry-section'
                      ? '#gift-registry-section'
                      : selectedElement.content.linkUrl === '#wishes-wall-section'
                      ? '#wishes-wall-section'
                      : selectedElement.content.linkUrl === '#protocol-pass-section'
                      ? '#protocol-pass-section'
                      : selectedElement.content.actionType === 'copy-link'
                      ? '__copy_link__'
                      : '__custom_url__'
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '__reception_maps__') {
                      const receptionMapsUrl = resolveReceptionMapsUrl(eventData?.receptionVenue);
                      handleUpdateContent({
                        ...selectedElement.content,
                        actionType: 'open-url',
                        locationSource: 'receptionVenue',
                        linkUrl: receptionMapsUrl
                      });
                    } else if (val === '__copy_link__') {
                      handleUpdateContent({
                        ...selectedElement.content,
                        actionType: 'copy-link',
                        locationSource: undefined
                      });
                    } else if (val === '__custom_url__') {
                      handleUpdateContent({
                        ...selectedElement.content,
                        actionType: 'open-url',
                        locationSource: undefined
                      });
                    } else if (val === '#rsvp-section') {
                      handleUpdateContent({
                        ...selectedElement.content,
                        actionType: 'rsvp',
                        locationSource: undefined,
                        linkUrl: '#rsvp-section'
                      });
                    } else {
                      handleUpdateContent({
                        ...selectedElement.content,
                        actionType: 'scroll-to-section',
                        locationSource: undefined,
                        linkUrl: val
                      });
                    }
                  }}
                >
                  <optgroup label="Ubicación Directa (Ajustes)">
                    <option value="__reception_maps__">Enlace Google Maps / Waze (Sede Recepción)</option>
                  </optgroup>
                  <optgroup label="Secciones de la Invitación Web">
                    <option value="#rsvp-section">Confirmar Asistencia (RSVP)</option>
                    <option value="#event-details-section">Cómo llegar / Ubicación y Horarios</option>
                    <option value="#gift-registry-section">Mesa de Regalos / Datos Bancarios</option>
                    <option value="#wishes-wall-section">Muro de Firmas y Deseos</option>
                    <option value="#protocol-pass-section">Pase de Entrada / Protocolo</option>
                  </optgroup>
                  <optgroup label="Otras Acciones">
                    <option value="__custom_url__">Enlace Externo Personalizado (URL)</option>
                    <option value="__copy_link__">Copiar Texto al Portapapeles</option>
                  </optgroup>
                </select>
              </div>

              {selectedElement.content.locationSource === 'receptionVenue' || selectedElement.content.actionType === 'reception-maps' ? (
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    Enlace de Google Maps / Waze (Ajustes)
                  </label>
                  {(() => {
                    const liveReceptionMapsUrl = resolveReceptionMapsUrl(eventData?.receptionVenue, selectedElement.content.linkUrl);
                    return (
                      <>
                        <input
                          type="text"
                          readOnly
                          className="w-full text-xs p-2 text-gray-700 border border-gray-200 rounded-xl bg-[#E2E2E2] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] outline-none cursor-default"
                          value={liveReceptionMapsUrl || 'Sin enlace configurado en Ajustes'}
                        />
                        <p className="text-[10px] text-gray-500 leading-snug">
                          {liveReceptionMapsUrl
                            ? 'Al hacer clic abrirá automáticamente el enlace guardado en Sede de la Recepción & Fiesta.'
                            : 'Configura "Enlace de Google Maps / Waze" en Ajustes → Sede de la Recepción & Fiesta.'}
                        </p>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    {selectedElement.content.actionType === 'copy-link' ? 'Texto a Copiar' : 'Enlace / ID de Destino'}
                  </label>
                  <input 
                    type="text" 
                    className="w-full text-xs p-2 text-gray-900 border border-gray-200 rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] focus:border-blue-400 outline-none transition-all"
                    value={selectedElement.content.linkUrl || ''}
                    onChange={(e) => handleUpdateContent({ ...selectedElement.content, linkUrl: e.target.value, locationSource: undefined })}
                    placeholder="#rsvp-section o https://..."
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {selectedElement.type === 'countdown-widget' && (
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Título</label>
              <input 
                type="text" 
                className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition-all"
                value={selectedElement.content.title || ''}
                onChange={(e) => handleUpdateContent({ ...selectedElement.content, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Posición del Título</label>
                <select
                  className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 outline-none transition-all"
                  value={selectedElement.style.titlePosition || 'top'}
                  onChange={(e) => handleUpdateStyle('titlePosition', e.target.value)}
                >
                  <option value="top">Arriba (Superior)</option>
                  <option value="bottom">Abajo (Inferior)</option>
                  <option value="hidden">Oculto (Sin título)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Alineación Título</label>
                <select
                  className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 outline-none transition-all"
                  value={selectedElement.style.titleAlign || 'center'}
                  onChange={(e) => handleUpdateStyle('titleAlign', e.target.value)}
                >
                  <option value="left">Izquierda</option>
                  <option value="center">Centro</option>
                  <option value="right">Derecha</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Mensaje Final (Expirado)</label>
              <input 
                type="text" 
                className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition-all"
                value={selectedElement.content.expiredMessage || ''}
                onChange={(e) => handleUpdateContent({ ...selectedElement.content, expiredMessage: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Fecha Objetivo</label>
              <input 
                type="datetime-local" 
                disabled={selectedElement.content.useEventDate}
                className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition-all disabled:opacity-50"
                value={selectedElement.content.targetDate ? selectedElement.content.targetDate.substring(0, 16) : ''}
                onChange={(e) => handleUpdateContent({ ...selectedElement.content, targetDate: new Date(e.target.value).toISOString() })}
              />
              {selectedElement.content.useEventDate && <p className="text-[10px] text-gray-500 mt-1">Vinculado a la fecha del evento.</p>}
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Estilo Visual</label>
              <select
                className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition-all"
                value={selectedElement.style.variant || 'cards'}
                onChange={(e) => handleUpdateStyle('variant', e.target.value)}
              >
                <option value="minimal">Minimalista (Sin fondo)</option>
                <option value="cards">Tarjetas</option>
                <option value="circles">Círculos</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Mostrar Segundos</label>
              <input 
                type="checkbox" 
                checked={selectedElement.content.showSeconds || false}
                onChange={(e) => handleUpdateContent({ ...selectedElement.content, showSeconds: e.target.checked })}
              />
            </div>
            {/* Tamaños de Tipografía */}
            <div className="p-2.5 bg-white/60 rounded-xl border border-gray-200/80 space-y-2">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Tamaños de Tipografía</span>
              
              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-gray-600 mb-1">
                  <span>Tamaño Título (Faltan...)</span>
                  <div className="flex items-center space-x-1">
                    <input 
                      type="number" 
                      className="w-14 text-xs p-1 text-center font-mono text-gray-900 border border-gray-200 rounded bg-white"
                      value={selectedElement.style.titleFontSize || 14}
                      onChange={(e) => handleUpdateStyle('titleFontSize', parseInt(e.target.value) || 14)}
                    />
                    <span className="font-mono">px</span>
                  </div>
                </div>
                <input 
                  type="range"
                  min="6"
                  max="80"
                  step="1"
                  className="w-full accent-[#2D3748] cursor-pointer"
                  value={selectedElement.style.titleFontSize || 14}
                  onChange={(e) => handleUpdateStyle('titleFontSize', parseInt(e.target.value) || 14)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-gray-600 mb-1">
                  <span>Tamaño Números</span>
                  <div className="flex items-center space-x-1">
                    <input 
                      type="number" 
                      className="w-14 text-xs p-1 text-center font-mono text-gray-900 border border-gray-200 rounded bg-white"
                      value={selectedElement.style.numberSize || 24}
                      onChange={(e) => handleUpdateStyle('numberSize', parseInt(e.target.value) || 24)}
                    />
                    <span className="font-mono">px</span>
                  </div>
                </div>
                <input 
                  type="range"
                  min="8"
                  max="120"
                  step="1"
                  className="w-full accent-[#2D3748] cursor-pointer"
                  value={selectedElement.style.numberSize || 24}
                  onChange={(e) => handleUpdateStyle('numberSize', parseInt(e.target.value) || 24)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-gray-600 mb-1">
                  <span>Tamaño Etiquetas (días, hrs...)</span>
                  <div className="flex items-center space-x-1">
                    <input 
                      type="number" 
                      className="w-14 text-xs p-1 text-center font-mono text-gray-900 border border-gray-200 rounded bg-white"
                      value={selectedElement.style.labelSize || 10}
                      onChange={(e) => handleUpdateStyle('labelSize', parseInt(e.target.value) || 10)}
                    />
                    <span className="font-mono">px</span>
                  </div>
                </div>
                <input 
                  type="range"
                  min="6"
                  max="60"
                  step="1"
                  className="w-full accent-[#2D3748] cursor-pointer"
                  value={selectedElement.style.labelSize || 10}
                  onChange={(e) => handleUpdateStyle('labelSize', parseInt(e.target.value) || 10)}
                />
              </div>
            </div>

            {/* Espaciados e Interlíneas */}
            <div className="p-2.5 bg-white/60 rounded-xl border border-gray-200/80 space-y-2">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Espaciados Interlineales</span>
              
              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-gray-600 mb-1">
                  <span>Espacio Título - Números</span>
                  <div className="flex items-center space-x-1">
                    <input 
                      type="number" 
                      className="w-14 text-xs p-1 text-center font-mono text-gray-900 border border-gray-200 rounded bg-white"
                      value={selectedElement.style.titleGap ?? 12}
                      onChange={(e) => handleUpdateStyle('titleGap', parseInt(e.target.value) || 0)}
                    />
                    <span className="font-mono">px</span>
                  </div>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="60"
                  step="1"
                  className="w-full accent-[#2D3748] cursor-pointer"
                  value={selectedElement.style.titleGap ?? 12}
                  onChange={(e) => handleUpdateStyle('titleGap', parseInt(e.target.value) || 0)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-gray-600 mb-1">
                  <span>Espacio Números - Etiquetas</span>
                  <div className="flex items-center space-x-1">
                    <input 
                      type="number" 
                      className="w-14 text-xs p-1 text-center font-mono text-gray-900 border border-gray-200 rounded bg-white"
                      value={selectedElement.style.labelGap ?? 4}
                      onChange={(e) => handleUpdateStyle('labelGap', parseInt(e.target.value) || 0)}
                    />
                    <span className="font-mono">px</span>
                  </div>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="40"
                  step="1"
                  className="w-full accent-[#2D3748] cursor-pointer"
                  value={selectedElement.style.labelGap ?? 4}
                  onChange={(e) => handleUpdateStyle('labelGap', parseInt(e.target.value) || 0)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-gray-600 mb-1">
                  <span>Separación entre Columnas/Tarjetas</span>
                  <div className="flex items-center space-x-1">
                    <input 
                      type="number" 
                      className="w-14 text-xs p-1 text-center font-mono text-gray-900 border border-gray-200 rounded bg-white"
                      value={selectedElement.style.gap ?? 12}
                      onChange={(e) => handleUpdateStyle('gap', parseInt(e.target.value) || 0)}
                    />
                    <span className="font-mono">px</span>
                  </div>
                </div>
                <input 
                  type="range"
                  min="2"
                  max="60"
                  step="1"
                  className="w-full accent-[#2D3748] cursor-pointer"
                  value={selectedElement.style.gap ?? 12}
                  onChange={(e) => handleUpdateStyle('gap', parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Fuente Números</label>
                <FontPicker 
                  value={selectedElement.style.numberFont || ''}
                  onChange={(font) => handleUpdateStyle('numberFont', font)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Fuente Textos</label>
                <FontPicker 
                  value={selectedElement.style.labelFont || ''}
                  onChange={(font) => handleUpdateStyle('labelFont', font)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Color Números</label>
                <input 
                  type="color" 
                  className="w-full h-7 p-0.5 border border-gray-200 rounded bg-gray-50/50 cursor-pointer"
                  value={selectedElement.style.numberColor || '#000000'}
                  onChange={(e) => handleUpdateStyle('numberColor', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Color Etiquetas</label>
                <input 
                  type="color" 
                  className="w-full h-7 p-0.5 border border-gray-200 rounded bg-gray-50/50 cursor-pointer"
                  value={selectedElement.style.labelColor || '#000000'}
                  onChange={(e) => handleUpdateStyle('labelColor', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Color del Título</label>
              <input 
                type="color" 
                className="w-full h-7 p-0.5 border border-gray-200 rounded bg-gray-50/50 cursor-pointer"
                value={selectedElement.style.titleColor || '#000000'}
                onChange={(e) => handleUpdateStyle('titleColor', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Fondo Contenedor</label>
                <input 
                  type="color" 
                  className="w-full h-7 p-0.5 border border-gray-200 rounded bg-gray-50/50 cursor-pointer"
                  value={selectedElement.style.containerBackgroundColor || '#ffffff'}
                  onChange={(e) => handleUpdateStyle('containerBackgroundColor', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Transparencia</label>
                <input 
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  className="w-full accent-[#2D3748]"
                  value={selectedElement.style.containerOpacity ?? 0}
                  onChange={(e) => handleUpdateStyle('containerOpacity', parseFloat(e.target.value))}
                />
              </div>
            </div>
          </div>
        )}

        {selectedElement.type === 'image-frame' && (
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Forma del Contenedor
              </label>
              <div className="grid grid-cols-5 gap-1.5 mb-2">
                {[
                  { id: 'rectangle', label: 'Rect', icon: Square },
                  { id: 'circle', label: 'Círculo', icon: Circle },
                  { id: 'oval', label: 'Óvalo', isOval: true },
                  { id: 'arch', label: 'Arco', isArch: true },
                  { id: 'heart', label: 'Corazón', icon: Heart },
                ].map(item => {
                  const isSelected = (selectedElement.content?.shapeVariant || 'rectangle') === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleUpdateContent({ ...selectedElement.content, shapeVariant: item.id })}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl text-[10px] font-semibold transition-all ${
                        isSelected 
                          ? 'bg-[#2D3748] text-white shadow-inner' 
                          : 'bg-[#EBEBEB] text-gray-700 shadow-[2px_2px_4px_#d1d1d1,-2px_-2px_4px_#ffffff] hover:bg-white'
                      }`}
                      title={item.label}
                    >
                      {Icon ? (
                        <Icon className="w-4 h-4 mb-0.5 shrink-0" />
                      ) : item.isOval ? (
                        <div className="w-4 h-2.5 rounded-full border-2 border-current mb-0.5" />
                      ) : (
                        <div className="w-3.5 h-4 border-2 border-current rounded-t-full mb-0.5" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <select
                className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-[#EBEBEB] focus:border-blue-400 outline-none transition-all"
                value={selectedElement.content?.shapeVariant || 'rectangle'}
                onChange={(e) => handleUpdateContent({ ...selectedElement.content, shapeVariant: e.target.value })}
              >
                <option value="rectangle">Rectángulo / Cuadrado</option>
                <option value="circle">Círculo Perfecto</option>
                <option value="oval">Óvalo</option>
                <option value="arch">Arco Clásico (Portal de Boda)</option>
                <option value="heart">Corazón Romántico</option>
              </select>
            </div>

            {/* Photo Inside Container */}
            <div className="p-3 bg-white/70 rounded-2xl border border-gray-200/80 space-y-3">
              <label className="block text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                Foto Contenida
              </label>

              {selectedElement.content?.imageSrc ? (
                <div className="space-y-2">
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center">
                    <img 
                      src={selectedElement.content.imageSrc} 
                      alt="Preview" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-medium transition-all"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Cambiar Foto</span>
                    </button>
                    <button
                      onClick={() => handleUpdateContent({ ...selectedElement.content, imageSrc: null })}
                      className="flex items-center justify-center p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 transition-all"
                      title="Quitar foto del marco"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl border border-dashed border-gray-300 bg-gray-50/50 text-center">
                    <ImageIcon className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                    <p className="text-[11px] text-gray-600 font-medium">Sin imagen asignada</p>
                    <p className="text-[9px] text-gray-400 mt-0.5">Arrastra una imagen del lienzo o de tu equipo y suéltala sobre esta forma.</p>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-[#2D3748] text-white hover:bg-black text-xs font-medium transition-all shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir Foto al Contenedor</span>
                  </button>
                </div>
              )}

              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const src = ev.target?.result as string;
                      handleUpdateContent({
                        ...selectedElement.content,
                        imageSrc: src
                      });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </div>

            {/* Colors and Borders */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Color Fondo</label>
                <input 
                  type="color" 
                  className="w-full h-7 p-0.5 border border-gray-200 rounded bg-gray-50/50 cursor-pointer"
                  value={selectedElement.style?.fill || '#F8FAFC'}
                  onChange={(e) => handleUpdateStyle('fill', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Color Borde</label>
                <input 
                  type="color" 
                  className="w-full h-7 p-0.5 border border-gray-200 rounded bg-gray-50/50 cursor-pointer"
                  value={selectedElement.style?.stroke || '#CBD5E1'}
                  onChange={(e) => handleUpdateStyle('stroke', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Grosor Borde</label>
                <input 
                  type="number" 
                  min="0"
                  max="30"
                  className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                  value={selectedElement.style?.strokeWidth ?? 1}
                  onChange={(e) => handleUpdateStyle('strokeWidth', parseInt(e.target.value) || 0)}
                />
              </div>
              {(selectedElement.content?.shapeVariant || 'rectangle') === 'rectangle' && (
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Redondeo</label>
                  <input 
                    type="number" 
                    min="0"
                    max="150"
                    className="w-full text-xs p-1.5 text-gray-900 border border-gray-200 rounded-lg bg-gray-50/50"
                    value={selectedElement.style?.cornerRadius ?? 24}
                    onChange={(e) => handleUpdateStyle('cornerRadius', parseInt(e.target.value) || 0)}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* FALLING PETALS CUSTOMIZATION PANEL (Section 5) */}
        {selectedElement.type === 'falling-petals' && (() => {
          const petalsCfg = normalizeFallingPetalsConfig(selectedElement.content);
          const updatePetalsConfig = (partial: Partial<typeof petalsCfg>) => {
            const nextCfg = normalizeFallingPetalsConfig({
              ...petalsCfg,
              ...partial
            });
            updateElement(selectedElement.id, {
              content: nextCfg
            });
          };

          return (
            <div className="space-y-3.5 pt-2 border-t border-gray-200/60">
              {/* Header & Reset to original petalos.html */}
              <div className="p-3 rounded-2xl bg-pink-50/70 border border-pink-200/70 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-xl bg-white shadow-2xs flex items-center justify-center text-pink-500">
                    <Flower2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[11px] font-bold text-gray-800 uppercase tracking-wide">
                      Pétalos Cayendo
                    </h4>
                    <p className="text-[9px] text-gray-500">
                      Recorte activo • {petalsCfg.petalCount} partículas
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateElement(selectedElement.id, { content: { ...DEFAULT_FALLING_PETALS_CONFIG } })}
                  className="px-2 py-1 rounded-lg bg-white hover:bg-pink-100/60 text-[10px] font-semibold text-pink-700 border border-pink-200 transition-colors cursor-pointer flex items-center space-x-1"
                  title="Restaurar valores originales de petalos.html"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Original</span>
                </button>
              </div>

              {/* 1. Tipo de Pétalo y Paleta de Colores */}
              <div className="p-3 bg-white/75 rounded-2xl border border-gray-200/80 space-y-2.5">
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                  1. Tipo de Pétalo y Paleta
                </label>

                <div>
                  <span className="block text-[9px] font-semibold text-gray-500 uppercase mb-1">
                    Forma del Pétalo
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([
                      { id: 'clasico', label: '🌸 Cerezo Clásico' },
                      { id: 'rosa', label: '🌹 Pétalo de Rosa' },
                      { id: 'hoja', label: '🍃 Hoja Botánica' },
                      { id: 'corazon', label: '💗 Flor Corazón' }
                    ] as Array<{ id: PetalShapeType; label: string }>).map(shapeOpt => (
                      <button
                        key={shapeOpt.id}
                        type="button"
                        onClick={() => updatePetalsConfig({ petalShape: shapeOpt.id })}
                        className={`py-1.5 px-2 rounded-xl text-[10px] font-semibold border transition-all cursor-pointer ${
                          petalsCfg.petalShape === shapeOpt.id
                            ? 'bg-[#2D3748] text-white border-[#2D3748]'
                            : 'bg-[#EBEBEB] text-gray-700 border-transparent hover:bg-white'
                        }`}
                      >
                        {shapeOpt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[9px] font-semibold text-gray-500 uppercase mb-1">
                    Paleta de Color
                  </span>
                  <select
                    value={petalsCfg.petalType}
                    onChange={(e) => {
                      const newType = e.target.value as PetalPaletteType;
                      if (newType !== 'personalizado') {
                        updatePetalsConfig({
                          petalType: newType,
                          colors: [...PETAL_PALETTES[newType].colors]
                        });
                      } else {
                        updatePetalsConfig({ petalType: 'personalizado' });
                      }
                    }}
                    className="w-full text-xs p-2 rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] text-gray-800 font-medium outline-none"
                  >
                    {Object.entries(PETAL_PALETTES).map(([key, item]) => (
                      <option key={key} value={key}>
                        {item.label}
                      </option>
                    ))}
                    <option value="personalizado">Paleta Personalizada</option>
                  </select>
                </div>

                {/* Swatches de colores */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-semibold text-gray-500 uppercase">
                      Tonos de los Pétalos ({petalsCfg.colors.length})
                    </span>
                  </div>
                  <div className="flex items-center flex-wrap gap-2">
                    {petalsCfg.colors.map((hexColor, idx) => (
                      <label
                        key={`${idx}-${hexColor}`}
                        className="relative w-7 h-7 rounded-full border-2 border-white shadow-sm cursor-pointer overflow-hidden flex items-center justify-center"
                        style={{ backgroundColor: hexColor }}
                        title={`Cambiar color ${idx + 1}: ${hexColor}`}
                      >
                        <input
                          type="color"
                          value={hexColor}
                          onChange={(e) => {
                            const updated = [...petalsCfg.colors];
                            updated[idx] = e.target.value;
                            updatePetalsConfig({
                              petalType: 'personalizado',
                              colors: updated
                            });
                          }}
                          className="opacity-0 inset-0 absolute cursor-pointer w-full h-full"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. Cantidad y Velocidad de Caída */}
              <div className="p-3 bg-white/75 rounded-2xl border border-gray-200/80 space-y-3">
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                  2. Cantidad y Velocidad
                </label>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-semibold text-gray-600">Cantidad de pétalos</span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">{petalsCfg.petalCount}</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="200"
                    step="5"
                    value={petalsCfg.petalCount}
                    onChange={(e) => updatePetalsConfig({ petalCount: parseInt(e.target.value, 10) || 60 })}
                    className="w-full accent-pink-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-semibold text-gray-600">Velocidad de caída</span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">{petalsCfg.fallSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.5"
                    step="0.1"
                    value={petalsCfg.fallSpeed}
                    onChange={(e) => updatePetalsConfig({ fallSpeed: parseFloat(e.target.value) || 1.0 })}
                    className="w-full accent-pink-500 cursor-pointer"
                  />
                  <div className="grid grid-cols-3 gap-1 mt-1">
                    {[
                      { label: 'Suave (0.6x)', val: 0.6 },
                      { label: 'Normal (1.0x)', val: 1.0 },
                      { label: 'Rápida (1.8x)', val: 1.8 }
                    ].map(sp => (
                      <button
                        key={sp.val}
                        type="button"
                        onClick={() => updatePetalsConfig({ fallSpeed: sp.val })}
                        className={`py-1 rounded-lg text-[9px] font-semibold cursor-pointer ${
                          Math.abs(petalsCfg.fallSpeed - sp.val) < 0.05
                            ? 'bg-pink-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Tamaño Mínimo y Máximo */}
              <div className="p-3 bg-white/75 rounded-2xl border border-gray-200/80 space-y-2.5">
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                  3. Tamaño de los Pétalos (px)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">
                      Tamaño Mínimo ({petalsCfg.minSize}px)
                    </label>
                    <input
                      type="number"
                      min="3"
                      max={petalsCfg.maxSize}
                      value={petalsCfg.minSize}
                      onChange={(e) => {
                        const val = Math.max(3, parseInt(e.target.value, 10) || 8);
                        updatePetalsConfig({
                          minSize: val,
                          maxSize: Math.max(val, petalsCfg.maxSize)
                        });
                      }}
                      className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">
                      Tamaño Máximo ({petalsCfg.maxSize}px)
                    </label>
                    <input
                      type="number"
                      min={petalsCfg.minSize}
                      max="80"
                      value={petalsCfg.maxSize}
                      onChange={(e) => {
                        const val = Math.max(petalsCfg.minSize, parseInt(e.target.value, 10) || 18);
                        updatePetalsConfig({ maxSize: val });
                      }}
                      className="w-full text-xs p-1.5 text-gray-800 bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] rounded-lg outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Dirección, Viento, Rotación y Variación Aleatoria */}
              <div className="p-3 bg-white/75 rounded-2xl border border-gray-200/80 space-y-2.5">
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider flex items-center space-x-1">
                  <Wind className="w-3.5 h-3.5 text-pink-500" />
                  <span>4. Dirección, Giro y Movimiento</span>
                </label>

                <div>
                  <span className="block text-[9px] font-semibold text-gray-500 uppercase mb-1">
                    Dirección del Viento
                  </span>
                  <select
                    value={petalsCfg.windDirection}
                    onChange={(e) => updatePetalsConfig({ windDirection: e.target.value as PetalWindDirection })}
                    className="w-full text-xs p-1.5 rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] text-gray-800 font-medium outline-none"
                  >
                    <option value="normal">Brisa Natural Balanceada (Original)</option>
                    <option value="right">Brisa hacia la Derecha (↘)</option>
                    <option value="left">Brisa hacia la Izquierda (↙)</option>
                    <option value="calm">Caída Vertical Serena (↓)</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-semibold text-gray-600">Oscilación lateral (Vaivén)</span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">{petalsCfg.swayAmplitude.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="3.5"
                    step="0.1"
                    value={petalsCfg.swayAmplitude}
                    onChange={(e) => updatePetalsConfig({ swayAmplitude: parseFloat(e.target.value) })}
                    className="w-full accent-pink-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-semibold text-gray-600">Intensidad de Viento Horizontal</span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">{petalsCfg.windSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="3.5"
                    step="0.1"
                    value={petalsCfg.windSpeed}
                    onChange={(e) => updatePetalsConfig({ windSpeed: parseFloat(e.target.value) })}
                    className="w-full accent-pink-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-semibold text-gray-600">Velocidad de Rotación</span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">{petalsCfg.rotationSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="3.5"
                    step="0.1"
                    value={petalsCfg.rotationSpeed}
                    onChange={(e) => updatePetalsConfig({ rotationSpeed: parseFloat(e.target.value) })}
                    className="w-full accent-pink-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-semibold text-gray-600">Variación Aleatoria</span>
                    <span className="text-[10px] font-mono font-bold text-gray-800">{Math.round(petalsCfg.randomVariation * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="2.0"
                    step="0.1"
                    value={petalsCfg.randomVariation}
                    onChange={(e) => updatePetalsConfig({ randomVariation: parseFloat(e.target.value) })}
                    className="w-full accent-pink-500 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-semibold text-gray-700">Efecto de Giro 3D en Caída</span>
                  <button
                    type="button"
                    onClick={() => updatePetalsConfig({ flip3D: !petalsCfg.flip3D })}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                      petalsCfg.flip3D
                        ? 'bg-pink-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {petalsCfg.flip3D ? 'Activado' : 'Plano 2D'}
                  </button>
                </div>
              </div>

              {/* 5. Opacidad de Pétalos y Duración / Repetición */}
              <div className="p-3 bg-white/75 rounded-2xl border border-gray-200/80 space-y-2.5">
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                  5. Opacidad y Duración / Repetición
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">
                      Opacidad Mín ({Math.round(petalsCfg.minOpacity * 100)}%)
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={petalsCfg.minOpacity}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        updatePetalsConfig({
                          minOpacity: val,
                          maxOpacity: Math.max(val, petalsCfg.maxOpacity)
                        });
                      }}
                      className="w-full accent-pink-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-semibold text-gray-500 uppercase mb-0.5">
                      Opacidad Máx ({Math.round(petalsCfg.maxOpacity * 100)}%)
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={petalsCfg.maxOpacity}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        updatePetalsConfig({
                          maxOpacity: Math.max(petalsCfg.minOpacity, val)
                        });
                      }}
                      className="w-full accent-pink-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="pt-1 border-t border-gray-200/60 space-y-2">
                  <span className="block text-[9px] font-semibold text-gray-500 uppercase">
                    Modo de Repetición
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => updatePetalsConfig({ repeatMode: 'infinite' })}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-semibold border transition-all cursor-pointer ${
                        petalsCfg.repeatMode === 'infinite'
                          ? 'bg-[#2D3748] text-white border-[#2D3748]'
                          : 'bg-[#EBEBEB] text-gray-700 border-transparent hover:bg-white'
                      }`}
                    >
                      ♾️ Infinita / Continua
                    </button>
                    <button
                      type="button"
                      onClick={() => updatePetalsConfig({ repeatMode: 'finite' })}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-semibold border transition-all cursor-pointer ${
                        petalsCfg.repeatMode === 'finite'
                          ? 'bg-[#2D3748] text-white border-[#2D3748]'
                          : 'bg-[#EBEBEB] text-gray-700 border-transparent hover:bg-white'
                      }`}
                    >
                      ⏱️ Por Tiempo
                    </button>
                  </div>

                  {petalsCfg.repeatMode === 'finite' && (
                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] font-semibold text-gray-600">Duración de la lluvia</span>
                        <span className="text-[10px] font-mono font-bold text-gray-800">{petalsCfg.durationSeconds} seg</span>
                      </div>
                      <input
                        type="range"
                        min="3"
                        max="120"
                        step="1"
                        value={petalsCfg.durationSeconds}
                        onChange={(e) => updatePetalsConfig({ durationSeconds: parseInt(e.target.value, 10) || 15 })}
                        className="w-full accent-pink-500 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        <div className="pt-4 border-t border-gray-200/50 space-y-4">
          <div>
            <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1 flex justify-between">
              <span>Opacidad Global</span>
              <span>{Math.round(((selectedElement.style?.opacity) ?? 1) * 100)}%</span>
            </label>
            <input 
              type="range"
              min="0"
              max="1"
              step="0.05"
              className="w-full accent-[#2D3748]"
              value={selectedElement.style?.opacity ?? 1}
              onChange={(e) => handleUpdateStyle('opacity', parseFloat(e.target.value))}
            />
          </div>
          
          {['text', 'countdown-widget', 'interactive-button', 'svg-shape', 'audio-player'].includes(selectedElement.type) && (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="useCurrentThemeColors"
                checked={selectedElement.style?.isDefaultStyle || false}
                onChange={(e) => handleUpdateStyle('isDefaultStyle', e.target.checked)}
                className="rounded border-gray-300 text-[#2D3748] focus:ring-[#2D3748]"
              />
              <label htmlFor="useCurrentThemeColors" className="text-xs text-gray-700 cursor-pointer">
                Usar colores del estilo actual
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
