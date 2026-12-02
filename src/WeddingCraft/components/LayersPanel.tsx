import React from 'react';
import { useEditorStore } from '../store/useEditorStore';
import {
  Layers,
  Image as ImageIcon,
  Type,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Clock,
  Link2,
  Frame,
  Music,
  Square,
  Sparkles,
  ArrowUp,
  ArrowDown,
  ArrowUpToLine,
  ArrowDownToLine,
  Calendar,
  Shirt,
  MessageSquare,
  Quote,
  Flower2
} from 'lucide-react';

interface LayersPanelProps {
  isMobile?: boolean;
  searchQuery?: string;
}

export const LayersPanel: React.FC<LayersPanelProps> = ({ isMobile, searchQuery = '' }) => {
  const elements = useEditorStore((s) => s.document.pages[0]?.elements || []);
  const selectedElementIds = useEditorStore((s) => s.selectedElementIds);
  const selectElements = useEditorStore((s) => s.selectElements);
  const updateElement = useEditorStore((s) => s.updateElement);
  const deleteElements = useEditorStore((s) => s.deleteElements);
  const bringToFront = useEditorStore((s) => s.bringToFront);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);
  const sendToBack = useEditorStore((s) => s.sendToBack);

  // Render elements in top-to-bottom visual layer order (highest zIndex at top)
  const sortedElements = [...elements].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0));

  const getElementInfo = (el: any) => {
    switch (el.type) {
      case 'text': {
        const txt = el.content?.text || 'Texto';
        return {
          icon: <Type className="w-3.5 h-3.5 text-slate-700 shrink-0" />,
          title: txt.length > 26 ? `${txt.substring(0, 24)}...` : txt,
          category: 'Texto'
        };
      }
      case 'image': {
        if (el.content?.isSvg) {
          return {
            icon: <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
            title: 'Gráfico SVG',
            category: 'Gráfico'
          };
        }
        return {
          icon: <ImageIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />,
          title: el.content?.originalSrc?.includes('image/png') ? 'Foto PNG' : 'Imagen',
          category: 'Imagen'
        };
      }
      case 'image-frame': {
        const variant = el.content?.shapeVariant || 'rectángulo';
        const hasImg = Boolean(el.content?.imageSrc);
        return {
          icon: <Frame className="w-3.5 h-3.5 text-indigo-600 shrink-0" />,
          title: `Marco ${variant} ${hasImg ? '(Con foto)' : '(Vacío)'}`,
          category: 'Marco'
        };
      }
      case 'countdown-widget':
        return {
          icon: <Clock className="w-3.5 h-3.5 text-rose-600 shrink-0" />,
          title: 'Cuenta Regresiva',
          category: 'Widget'
        };
      case 'audio-player':
        return {
          icon: <Music className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
          title: 'Música de Fondo',
          category: 'Audio'
        };
      case 'interactive-button':
        return {
          icon: <Link2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />,
          title: el.content?.label || el.content?.text || 'Botón de Acción',
          category: 'Botón'
        };
      case 'svg-shape': {
        const variant = el.style?.variant || 'rectángulo';
        return {
          icon: <Square className="w-3.5 h-3.5 text-purple-600 shrink-0" />,
          title: `Forma (${variant})`,
          category: 'Forma'
        };
      }
      case 'event-ceremony-card':
        return {
          icon: <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
          title: 'Tarjeta Ceremonia',
          category: 'Tarjeta'
        };
      case 'event-reception-card':
        return {
          icon: <Calendar className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
          title: 'Tarjeta Recepción',
          category: 'Tarjeta'
        };
      case 'dress-code-card':
        return {
          icon: <Shirt className="w-3.5 h-3.5 text-indigo-600 shrink-0" />,
          title: 'Código de Vestimenta',
          category: 'Tarjeta'
        };
      case 'wishes-wall-card':
        return {
          icon: <MessageSquare className="w-3.5 h-3.5 text-rose-500 shrink-0" />,
          title: 'Muro de Deseos',
          category: 'Tarjeta'
        };
      case 'couple-quote-contacts-card':
        return {
          icon: <Quote className="w-3.5 h-3.5 text-sky-600 shrink-0" />,
          title: 'Frase y Contacto',
          category: 'Tarjeta'
        };
      case 'falling-petals':
        return {
          icon: <Flower2 className="w-3.5 h-3.5 text-pink-500 shrink-0" />,
          title: 'Pétalos cayendo',
          category: 'Efecto'
        };
      default:
        return {
          icon: <Layers className="w-3.5 h-3.5 text-slate-500 shrink-0" />,
          title: 'Elemento',
          category: 'Capa'
        };
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredElements = normalizedQuery
    ? sortedElements.filter((el) => {
        const info = getElementInfo(el);
        return (
          info.title.toLowerCase().includes(normalizedQuery) ||
          info.category.toLowerCase().includes(normalizedQuery)
        );
      })
    : sortedElements;

  const selectedElement =
    selectedElementIds.length === 1
      ? elements.find((el) => el.id === selectedElementIds[0])
      : null;

  return (
    <div
      className={`flex flex-col h-full wc-layers overflow-hidden ${
        isMobile ? 'w-full bg-white' : 'w-72 bg-white border border-slate-200 rounded-2xl'
      }`}
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
            <Layers className="w-4 h-4 text-slate-700" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-800 tracking-tight">Capas del Diseño</h3>
            <p className="text-[11px] text-slate-500 font-medium tabular-nums">
              {elements.length} {elements.length === 1 ? 'elemento' : 'elementos'}
            </p>
          </div>
        </div>

        {/* Global Layer Controls for Selected Item */}
        {selectedElement && (
          <div className="flex items-center gap-0.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => bringToFront(selectedElement.id)}
              className="p-1 rounded hover:bg-white text-slate-700 transition-colors cursor-pointer"
              title="Traer al frente (Capa superior)"
            >
              <ArrowUpToLine className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => bringForward(selectedElement.id)}
              className="p-1 rounded hover:bg-white text-slate-700 transition-colors cursor-pointer"
              title="Subir un nivel de capa"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => sendBackward(selectedElement.id)}
              className="p-1 rounded hover:bg-white text-slate-700 transition-colors cursor-pointer"
              title="Bajar un nivel de capa"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => sendToBack(selectedElement.id)}
              className="p-1 rounded hover:bg-white text-slate-700 transition-colors cursor-pointer"
              title="Enviar al fondo (Capa inferior)"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Layers List */}
      <div className="flex-1 overflow-y-auto wc-thin-scroll p-2.5 space-y-1.5">
        {filteredElements.length === 0 ? (
          <div className="text-center py-10 px-4">
            <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-600 font-medium">
              {normalizedQuery ? 'Sin coincidencias en capas' : 'No hay elementos en el lienzo'}
            </p>
            {!normalizedQuery && (
              <p className="text-[11px] text-slate-400 mt-1">
                Agrega textos, imágenes o tarjetas desde el panel izquierdo.
              </p>
            )}
          </div>
        ) : (
          filteredElements.map((el) => {
            const isSelected = selectedElementIds.includes(el.id);
            const info = getElementInfo(el);
            const visualIdx = sortedElements.findIndex((item) => item.id === el.id);
            const isTop = visualIdx === 0;
            const isBottom = visualIdx === sortedElements.length - 1;
            const isVisible = el.visible !== false;

            return (
              <div
                key={el.id}
                onClick={() => selectElements([el.id])}
                className={`group relative flex flex-col p-2.5 rounded-xl cursor-pointer transition-colors border ${
                  isSelected
                    ? 'bg-[#F5EFF1]/70 border-[#6A2534]/50'
                    : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                {/* Main Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 truncate flex-1 min-w-0">
                    <div className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
                      {info.icon}
                    </div>
                    <div className="truncate flex-1 min-w-0">
                      <p className={`text-xs font-semibold truncate leading-tight ${isVisible ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                        {info.title}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium leading-none mt-0.5">
                        {info.category}
                        {el.locked ? ' • Bloqueado' : ''}
                        {!isVisible ? ' • Oculto' : ''}
                      </p>
                    </div>
                  </div>

                  {/* Quick Visibility / Lock / Delete actions */}
                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => updateElement(el.id, { visible: !isVisible })}
                      className={`p-1 rounded-md transition-colors cursor-pointer ${
                        !isVisible
                          ? 'text-slate-400 hover:text-slate-700 bg-slate-100'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                      title={isVisible ? 'Ocultar capa' : 'Mostrar capa'}
                    >
                      {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => updateElement(el.id, { locked: !el.locked })}
                      className={`p-1 rounded-md transition-colors cursor-pointer ${
                        el.locked
                          ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                      title={el.locked ? 'Desbloquear capa' : 'Bloquear capa'}
                    >
                      {el.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteElements([el.id])}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Eliminar elemento"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sub-row for quick layer position changes when selected */}
                {isSelected && (
                  <div className="mt-2 pt-2 border-t border-[#6A2534]/15 flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Posición Z
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          bringForward(el.id);
                        }}
                        disabled={isTop}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors ${
                          isTop
                            ? 'opacity-40 cursor-not-allowed bg-slate-50 border-slate-200 text-slate-400'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:text-[#6A2534] cursor-pointer'
                        }`}
                        title="Subir nivel"
                      >
                        <ArrowUp className="w-3 h-3" />
                        <span>Subir</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sendBackward(el.id);
                        }}
                        disabled={isBottom}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors ${
                          isBottom
                            ? 'opacity-40 cursor-not-allowed bg-slate-50 border-slate-200 text-slate-400'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:text-[#6A2534] cursor-pointer'
                        }`}
                        title="Bajar nivel"
                      >
                        <ArrowDown className="w-3 h-3" />
                        <span>Bajar</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
