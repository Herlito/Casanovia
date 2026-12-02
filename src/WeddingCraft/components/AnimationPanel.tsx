import React, { useState, useRef, useEffect } from 'react';
import { 
  Wand2, 
  Sparkles, 
  Play, 
  Square, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight, 
  Eye, 
  ZoomIn, 
  ZoomOut, 
  Activity, 
  RotateCw, 
  Compass, 
  Layers, 
  MousePointer, 
  Flame, 
  ScrollText,
  Clock,
  Timer,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import { 
  ENTRANCE_ANIMATIONS, 
  CONTINUOUS_ANIMATIONS, 
  SPECIAL_EFFECTS, 
  DURATION_PRESETS, 
  DELAY_PRESETS,
  playCanvasPreview,
  PreviewController
} from '../lib/animationEngine';
import { AnimationConfig, AnimationTrigger } from '../types';
import { saveGranularAnimationToHosting } from '../../services/hostingStorage';

export const AnimationPanel: React.FC = () => {
  const selectedElementIds = useEditorStore(state => state.selectedElementIds);
  const elements = useEditorStore(state => state.document?.pages?.[0]?.elements || []);
  const updateElement = useEditorStore(state => state.updateElement);

  const [activeSection, setActiveSection] = useState<'entrance' | 'continuous' | 'special'>('entrance');
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(false);
  const previewControllerRef = useRef<PreviewController | null>(null);

  // Elemento seleccionado
  const selectedElement = elements.find(el => el.id === selectedElementIds[0]);

  // Animaciones configuradas actuales
  const currentEntrance = selectedElement?.animation?.entrance;
  const currentPermanent = selectedElement?.animation?.permanent;
  const currentSpecial = selectedElement?.animation?.specialEffect || 'none';

  const syncGranularToHosting = () => {
    const eventId = useEditorStore.getState().eventData?.eventId;
    const currentEl = useEditorStore.getState().document?.pages?.[0]?.elements?.find(e => e.id === selectedElement?.id);
    if (eventId && selectedElement && currentEl) {
      saveGranularAnimationToHosting(eventId, selectedElement.id, currentEl.animation || null);
    }
  };

  useEffect(() => {
    // Si cambia la selección, detener previsualizaciones previas
    if (previewControllerRef.current) {
      previewControllerRef.current.stop();
      previewControllerRef.current = null;
      setIsPlayingPreview(false);
    }
  }, [selectedElementIds]);

  if (!selectedElement) {
    return (
      <div className="p-5 flex flex-col items-center justify-center text-center h-full bg-[#EBEBEB] text-gray-700 animate-fadeIn">
        <div className="w-14 h-14 rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] flex items-center justify-center text-blue-600 mb-4">
          <Wand2 className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-sm text-gray-800 mb-1">
          Librería de Animaciones
        </h4>
        <p className="text-xs text-gray-500 max-w-xs leading-relaxed mb-4">
          Selecciona cualquier elemento del lienzo (texto, fotografía, cuenta regresiva, botón RSVP o reproductor) para configurar su animación.
        </p>
        <div className="text-[11px] font-semibold text-gray-600 px-3 py-1.5 rounded-xl bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff]">
          Haz clic sobre un objeto para comenzar
        </div>
      </div>
    );
  }

  // Identificador visual del tipo de elemento
  const getElementLabel = () => {
    switch (selectedElement.type) {
      case 'text':
        return `Texto: "${(selectedElement.content?.text || '').slice(0, 18)}..."`;
      case 'image':
        return 'Fotografía / Imagen';
      case 'image-frame':
        return 'Marco de Imagen';
      case 'countdown-widget':
        return 'Cuenta Regresiva';
      case 'audio-player':
        return 'Reproductor de Audio';
      case 'interactive-button':
        return 'Botón Confirmación RSVP';
      case 'event-ceremony-card':
      case 'event-reception-card':
        return 'Tarjeta de Ubicación / Evento';
      case 'dress-code-card':
        return 'Código de Vestimenta';
      case 'wishes-wall-card':
        return 'Muro de Buenos Deseos';
      case 'couple-quote-contacts-card':
        return 'Contacto / Frase Romántica';
      case 'svg-shape':
      case 'decorative-element':
        return 'Forma / Figura Decorativa';
      default:
        return 'Elemento seleccionado';
    }
  };

  const triggerAutoPreview = (newEntrance?: any, newPermanent?: any) => {
    const stage = (window as any).__WC_KONVA_STAGE__;
    if (!stage) return;
    const konvaNode = stage.findOne(`#${selectedElement.id}`);
    if (!konvaNode) return;

    if (previewControllerRef.current) {
      previewControllerRef.current.stop();
    }

    setIsPlayingPreview(true);
    const controller = playCanvasPreview(
      konvaNode,
      {
        entrance: newEntrance !== undefined ? newEntrance : currentEntrance,
        permanent: newPermanent !== undefined ? newPermanent : currentPermanent
      },
      () => {
        setIsPlayingPreview(false);
        previewControllerRef.current = null;
      }
    );
    previewControllerRef.current = controller;
  };

  // Handlers para actualizar animación de entrada
  const handleSelectEntrance = (type: string) => {
    if (type === 'none') {
      updateElement(selectedElement.id, {
        animation: {
          entrance: null as any
        }
      });
      syncGranularToHosting();
      return;
    }

    const current = currentEntrance || {
      type: 'fadeIn',
      duration: 1.0,
      delay: 0,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      trigger: 'onScroll'
    };

    const updated = {
      ...current,
      type
    };

    updateElement(selectedElement.id, {
      animation: {
        entrance: updated
      }
    });
    syncGranularToHosting();

    // Auto-play instant preview so the user has 100% certainty the animation is applied
    setTimeout(() => {
      triggerAutoPreview(updated, currentPermanent);
    }, 50);
  };

  const handleUpdateEntranceProperty = (key: keyof AnimationConfig, value: any) => {
    const current = currentEntrance || {
      type: 'fadeIn',
      duration: 1.0,
      delay: 0,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      trigger: 'onScroll'
    };

    const updated = {
      ...current,
      [key]: value
    };

    updateElement(selectedElement.id, {
      animation: {
        entrance: updated
      }
    });
    syncGranularToHosting();

    setTimeout(() => {
      triggerAutoPreview(updated, currentPermanent);
    }, 50);
  };

  // Handlers para actualizar animación continua
  const handleSelectContinuous = (type: string) => {
    if (type === 'none') {
      updateElement(selectedElement.id, {
        animation: {
          permanent: null as any
        }
      });
      syncGranularToHosting();
      return;
    }

    const current = currentPermanent || {
      type: 'floating',
      duration: 4.0,
      delay: 0,
      easing: 'ease-in-out',
      trigger: 'onLoad',
      infinite: true
    };

    const updated = {
      ...current,
      type
    };

    updateElement(selectedElement.id, {
      animation: {
        permanent: updated
      }
    });
    syncGranularToHosting();

    setTimeout(() => {
      triggerAutoPreview(currentEntrance, updated);
    }, 50);
  };

  const handleUpdateContinuousProperty = (key: keyof AnimationConfig, value: any) => {
    const current = currentPermanent || {
      type: 'floating',
      duration: 4.0,
      delay: 0,
      easing: 'ease-in-out',
      trigger: 'onLoad',
      infinite: true
    };

    const updated = {
      ...current,
      [key]: value
    };

    updateElement(selectedElement.id, {
      animation: {
        permanent: updated
      }
    });
    syncGranularToHosting();

    setTimeout(() => {
      triggerAutoPreview(currentEntrance, updated);
    }, 50);
  };

  // Handlers para efectos especiales
  const handleSelectSpecial = (type: string) => {
    updateElement(selectedElement.id, {
      animation: {
        specialEffect: type as any
      }
    });
    syncGranularToHosting();
  };

  // Quitar toda la animación
  const handleRemoveAllAnimations = () => {
    if (previewControllerRef.current) {
      previewControllerRef.current.stop();
      previewControllerRef.current = null;
      setIsPlayingPreview(false);
    }
    updateElement(selectedElement.id, {
      animation: null as any
    });
    syncGranularToHosting();
  };

  // Ejecutar prueba de animación en el canvas
  const handlePlayPreview = () => {
    if (isPlayingPreview && previewControllerRef.current) {
      previewControllerRef.current.stop();
      previewControllerRef.current = null;
      setIsPlayingPreview(false);
      return;
    }

    const stage = (window as any).__WC_KONVA_STAGE__;
    if (!stage) {
      console.warn('Canvas Stage no encontrado para previsualización.');
      return;
    }

    const konvaNode = stage.findOne(`#${selectedElement.id}`);
    if (!konvaNode) {
      console.warn('Nodo Konva no encontrado para el elemento:', selectedElement.id);
      return;
    }

    setIsPlayingPreview(true);

    const controller = playCanvasPreview(
      konvaNode,
      {
        entrance: currentEntrance,
        permanent: currentPermanent
      },
      () => {
        setIsPlayingPreview(false);
        previewControllerRef.current = null;
      }
    );

    previewControllerRef.current = controller;
  };

  // Iconos representativos de cada animación
  const getEntranceIcon = (id: string) => {
    switch (id) {
      case 'none': return <Square className="w-3.5 h-3.5" />;
      case 'fadeIn': return <Eye className="w-3.5 h-3.5" />;
      case 'fadeUp': return <ArrowUp className="w-3.5 h-3.5" />;
      case 'fadeDown': return <ArrowDown className="w-3.5 h-3.5" />;
      case 'fadeLeft': return <ArrowLeft className="w-3.5 h-3.5" />;
      case 'fadeRight': return <ArrowRight className="w-3.5 h-3.5" />;
      case 'zoomIn': return <ZoomIn className="w-3.5 h-3.5" />;
      case 'zoomOut': return <ZoomOut className="w-3.5 h-3.5" />;
      default: return <Sparkles className="w-3.5 h-3.5" />;
    }
  };

  const getContinuousIcon = (id: string) => {
    switch (id) {
      case 'none': return <Square className="w-3.5 h-3.5" />;
      case 'floating': return <Compass className="w-3.5 h-3.5" />;
      case 'pulse': return <Activity className="w-3.5 h-3.5" />;
      case 'sway': return <RotateCw className="w-3.5 h-3.5" />;
      case 'gentleRotate': return <RotateCw className="w-3.5 h-3.5" />;
      default: return <Sparkles className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#EBEBEB] text-gray-800 text-xs select-none overflow-y-auto">
      {/* 1. Header con indicador de elemento */}
      <div className="p-3.5 border-b border-gray-300/60 shrink-0">
        <div className="flex items-center space-x-2 mb-1">
          <div className="w-7 h-7 rounded-xl bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] flex items-center justify-center text-blue-600">
            <Wand2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-gray-900 tracking-wide uppercase">
              Librería de Animaciones
            </h3>
            <p className="text-[10px] font-semibold text-gray-500 truncate max-w-[200px]" title={getElementLabel()}>
              {getElementLabel()}
            </p>
          </div>
        </div>

        {/* Pestañas de categoría (A. Entrada, B. Continua, C. Especiales) */}
        <div className="grid grid-cols-3 gap-1.5 mt-3 p-1 rounded-xl bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff]">
          <button
            type="button"
            onClick={() => setActiveSection('entrance')}
            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer border-none flex items-center justify-center space-x-1 ${
              activeSection === 'entrance'
                ? 'bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] text-blue-700'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <ArrowUp className="w-3 h-3" />
            <span>Entrada</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('continuous')}
            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer border-none flex items-center justify-center space-x-1 ${
              activeSection === 'continuous'
                ? 'bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] text-blue-700'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <Activity className="w-3 h-3" />
            <span>Continua</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('special')}
            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer border-none flex items-center justify-center space-x-1 ${
              activeSection === 'special'
                ? 'bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] text-blue-700'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Especiales</span>
          </button>
        </div>
      </div>

      {/* 2. Contenido de la sección activa */}
      <div className="p-3.5 space-y-4 flex-1">
        
        {/* SECCIÓN A: ANIMACIÓN DE ENTRADA */}
        {activeSection === 'entrance' && (
          <div className="space-y-3.5 animate-fadeIn">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                Selecciona Efecto de Entrada
              </label>
              <div className="grid grid-cols-2 gap-2">
                {ENTRANCE_ANIMATIONS.map(anim => {
                  const isSelected = (currentEntrance?.type || 'none') === anim.id;
                  return (
                    <button
                      key={anim.id}
                      type="button"
                      onClick={() => handleSelectEntrance(anim.id)}
                      className={`p-2.5 rounded-2xl text-left transition-all cursor-pointer border-none flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#EBEBEB] shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff] text-blue-700'
                          : 'bg-[#EBEBEB] shadow-[5px_5px_10px_#d1d1d1,-5px_-5px_10px_#ffffff] hover:shadow-[7px_7px_14px_#c8c8c8,-7px_-7px_14px_#ffffff] text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-blue-600 text-white' : 'bg-gray-200/80 text-gray-600'}`}>
                          {getEntranceIcon(anim.id)}
                        </div>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
                      </div>
                      <div>
                        <div className="font-bold text-[11px] leading-tight mb-0.5">{anim.name}</div>
                        <div className="text-[9.5px] text-gray-500 leading-tight line-clamp-1">{anim.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Controles de Configuración de Entrada */}
            {currentEntrance && currentEntrance.type !== 'none' && (
              <div className="p-3.5 rounded-2xl bg-[#EBEBEB] shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff] space-y-3.5 border border-white/50 animate-fadeIn">
                <div className="text-[10px] font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-1.5 border-b border-gray-300/60 pb-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>Ajustes de Entrada ({currentEntrance.type})</span>
                </div>

                {/* 4.1 Duración */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10.5px] font-bold text-gray-600">Duración:</span>
                    <span className="text-[10.5px] font-mono font-bold text-blue-700">{currentEntrance.duration || 1.0}s</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 mb-2">
                    {DURATION_PRESETS.map(preset => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => handleUpdateEntranceProperty('duration', preset.value)}
                        className={`py-1 px-1.5 rounded-lg text-[9.5px] font-semibold border-none cursor-pointer transition-all ${
                          currentEntrance.duration === preset.value
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-[#EBEBEB] shadow-[2px_2px_4px_#d1d1d1,-2px_-2px_4px_#ffffff] text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {preset.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min="0.3"
                    max="3.0"
                    step="0.1"
                    value={currentEntrance.duration || 1.0}
                    onChange={(e) => handleUpdateEntranceProperty('duration', parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>

                {/* 4.2 Retraso (Delay) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10.5px] font-bold text-gray-600">Retraso (Delay):</span>
                    <span className="text-[10.5px] font-mono font-bold text-blue-700">{currentEntrance.delay || 0}s</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 mb-2">
                    {DELAY_PRESETS.map(preset => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => handleUpdateEntranceProperty('delay', preset.value)}
                        className={`py-1 px-1 rounded-lg text-[9.5px] font-semibold border-none cursor-pointer transition-all ${
                          (currentEntrance.delay || 0) === preset.value
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-[#EBEBEB] shadow-[2px_2px_4px_#d1d1d1,-2px_-2px_4px_#ffffff] text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="2.0"
                    step="0.1"
                    value={currentEntrance.delay || 0}
                    onChange={(e) => handleUpdateEntranceProperty('delay', parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>

                {/* 4.3 Disparador (Trigger) */}
                <div>
                  <label className="block text-[10.5px] font-bold text-gray-600 mb-1.5">
                    Disparador de la animación:
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'onScroll', label: 'Al Desplazar (Scroll)', icon: <Layers className="w-3 h-3" /> },
                      { id: 'onLoad', label: 'Al Cargar (Load)', icon: <Eye className="w-3 h-3" /> },
                      { id: 'onClick', label: 'Al Tocar (Click)', icon: <MousePointer className="w-3 h-3" /> }
                    ].map(trig => (
                      <button
                        key={trig.id}
                        type="button"
                        onClick={() => handleUpdateEntranceProperty('trigger', trig.id as AnimationTrigger)}
                        className={`p-2 rounded-xl text-center border-none cursor-pointer flex flex-col items-center justify-center space-y-1 transition-all ${
                          (currentEntrance.trigger || 'onScroll') === trig.id
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] text-gray-700 hover:text-gray-900'
                        }`}
                      >
                        {trig.icon}
                        <span className="text-[9px] font-bold leading-tight">{trig.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4.4 Repetición */}
                <div className="pt-1">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(currentEntrance.repeatOnScroll)}
                      onChange={(e) => handleUpdateEntranceProperty('repeatOnScroll', e.target.checked)}
                      className="rounded accent-blue-600 cursor-pointer w-3.5 h-3.5"
                    />
                    <span className="text-[10px] font-semibold text-gray-700">
                      Repetir cada vez que vuelva a entrar en pantalla
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECCIÓN B: ANIMACIÓN CONTINUA */}
        {activeSection === 'continuous' && (
          <div className="space-y-3.5 animate-fadeIn">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                Selecciona Efecto Continuo
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CONTINUOUS_ANIMATIONS.map(anim => {
                  const isSelected = (currentPermanent?.type || 'none') === anim.id;
                  return (
                    <button
                      key={anim.id}
                      type="button"
                      onClick={() => handleSelectContinuous(anim.id)}
                      className={`p-2.5 rounded-2xl text-left transition-all cursor-pointer border-none flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#EBEBEB] shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff] text-blue-700'
                          : 'bg-[#EBEBEB] shadow-[5px_5px_10px_#d1d1d1,-5px_-5px_10px_#ffffff] hover:shadow-[7px_7px_14px_#c8c8c8,-7px_-7px_14px_#ffffff] text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-blue-600 text-white' : 'bg-gray-200/80 text-gray-600'}`}>
                          {getContinuousIcon(anim.id)}
                        </div>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
                      </div>
                      <div>
                        <div className="font-bold text-[11px] leading-tight mb-0.5">{anim.name}</div>
                        <div className="text-[9.5px] text-gray-500 leading-tight line-clamp-1">{anim.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Controles de Configuración Continua */}
            {currentPermanent && currentPermanent.type !== 'none' && (
              <div className="p-3.5 rounded-2xl bg-[#EBEBEB] shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff] space-y-3.5 border border-white/50 animate-fadeIn">
                <div className="text-[10px] font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-1.5 border-b border-gray-300/60 pb-1.5">
                  <Activity className="w-3.5 h-3.5 text-blue-600" />
                  <span>Ajustes de Efecto Continuo ({currentPermanent.type})</span>
                </div>

                {/* Velocidad / Duración del ciclo */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10.5px] font-bold text-gray-600">Ciclo de Animación:</span>
                    <span className="text-[10.5px] font-mono font-bold text-blue-700">{currentPermanent.duration || 4.0}s</span>
                  </div>
                  <input
                    type="range"
                    min="1.0"
                    max="16.0"
                    step="0.5"
                    value={currentPermanent.duration || 4.0}
                    onChange={(e) => handleUpdateContinuousProperty('duration', parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-gray-500 mt-1">
                    <span>Rápido (1s)</span>
                    <span>Moderado (4s)</span>
                    <span>Delicado (16s)</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECCIÓN C: EFECTOS ESPECIALES */}
        {activeSection === 'special' && (
          <div className="space-y-3.5 animate-fadeIn">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                Efectos Ambientales e Interactivos
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SPECIAL_EFFECTS.map(spec => {
                  const isSelected = currentSpecial === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => handleSelectSpecial(spec.id)}
                      className={`p-2.5 rounded-2xl text-left transition-all cursor-pointer border-none flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#EBEBEB] shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff] text-amber-700'
                          : 'bg-[#EBEBEB] shadow-[5px_5px_10px_#d1d1d1,-5px_-5px_10px_#ffffff] hover:shadow-[7px_7px_14px_#c8c8c8,-7px_-7px_14px_#ffffff] text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-amber-600 text-white' : 'bg-gray-200/80 text-gray-600'}`}>
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />}
                      </div>
                      <div>
                        <div className="font-bold text-[11px] leading-tight mb-0.5">{spec.name}</div>
                        <div className="text-[9.5px] text-gray-500 leading-tight line-clamp-1">{spec.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EADDCE] text-[11px] text-gray-600 space-y-1">
              <div className="font-bold text-[#2D2A26] flex items-center space-x-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-amber-700" />
                <span>Sobre los efectos especiales:</span>
              </div>
              <p className="leading-relaxed">
                Los efectos ambientales se ejecutan en capas no intrusivas con aceleración gráfica y sin bloquear la interacción ni la música de fondo.
              </p>
            </div>
          </div>
        )}

      </div>

      {/* 3. Panel de Acciones fijas al fondo (Probar animación & Quitar animación) */}
      <div className="p-3.5 border-t border-gray-300/60 bg-[#EBEBEB] space-y-2 shrink-0">
        {/* Botón Principal: PROBAR ANIMACIÓN */}
        <button
          type="button"
          onClick={handlePlayPreview}
          className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer border-none shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] active:shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] ${
            isPlayingPreview
              ? 'bg-amber-600 text-white hover:bg-amber-700'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isPlayingPreview ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Detener Previsualización</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Probar Animación</span>
            </>
          )}
        </button>

        {/* Botón Secundario: QUITAR ANIMACIÓN */}
        {(currentEntrance || currentPermanent || currentSpecial !== 'none') && (
          <button
            type="button"
            onClick={handleRemoveAllAnimations}
            className="w-full py-2 px-3 rounded-xl font-semibold text-[11px] text-rose-700 hover:text-rose-800 bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] transition-all flex items-center justify-center space-x-1.5 cursor-pointer border-none"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Quitar Animación del Elemento</span>
          </button>
        )}
      </div>
    </div>
  );
};
