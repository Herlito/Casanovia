/**
 * WeddingCraft Animation Engine
 * Motor independiente de animaciones para invitaciones de boda CASANOVIA.
 * 
 * Cumple con:
 * - Aceleración por hardware (transform, opacity)
 * - Compatibilidad absoluta con transformaciones base del lienzo (scale, rotate, translate)
 * - Soporte para triggers: onLoad, onScroll (IntersectionObserver), onClick
 * - Previsualización limpia sin alterar coordenadas ni crear objetos duplicados
 * - Soporte de prefers-reduced-motion
 */

import { AnimationConfig, AnimationTrigger } from '../types';

// ==========================================
// 1. DEFINICIONES DE TIPOS Y CATÁLOGO VISUAL
// ==========================================

export interface AnimationDefinition {
  id: string;
  name: string;
  description: string;
  category: 'entrance' | 'continuous' | 'special';
  defaultDuration: number;
  defaultDelay: number;
  iconName?: string;
}

export const ENTRANCE_ANIMATIONS: AnimationDefinition[] = [
  { id: 'none', name: 'Ninguna', description: 'Sin animación de entrada', category: 'entrance', defaultDuration: 0, defaultDelay: 0 },
  { id: 'fadeIn', name: 'Fade In', description: 'Aparición suave y gradual', category: 'entrance', defaultDuration: 1.0, defaultDelay: 0 },
  { id: 'fadeUp', name: 'Fade Up', description: 'Deslizamiento suave desde abajo', category: 'entrance', defaultDuration: 1.0, defaultDelay: 0 },
  { id: 'fadeDown', name: 'Fade Down', description: 'Aparición elegante desde arriba', category: 'entrance', defaultDuration: 1.0, defaultDelay: 0 },
  { id: 'fadeLeft', name: 'Fade Left', description: 'Entrada sutil desde la izquierda', category: 'entrance', defaultDuration: 1.0, defaultDelay: 0 },
  { id: 'fadeRight', name: 'Fade Right', description: 'Entrada sutil desde la derecha', category: 'entrance', defaultDuration: 1.0, defaultDelay: 0 },
  { id: 'zoomIn', name: 'Zoom In', description: 'Aparición con escala creciente', category: 'entrance', defaultDuration: 1.0, defaultDelay: 0 },
  { id: 'zoomOut', name: 'Zoom Out', description: 'Aparición con escala decreciente', category: 'entrance', defaultDuration: 1.0, defaultDelay: 0 },
];

export const CONTINUOUS_ANIMATIONS: AnimationDefinition[] = [
  { id: 'none', name: 'Ninguna', description: 'Sin animación continua', category: 'continuous', defaultDuration: 0, defaultDelay: 0 },
  { id: 'floating', name: 'Floating', description: 'Flotación romántica y suave', category: 'continuous', defaultDuration: 4.0, defaultDelay: 0 },
  { id: 'pulse', name: 'Pulse', description: 'Pulso delicado y sutil', category: 'continuous', defaultDuration: 2.5, defaultDelay: 0 },
  { id: 'sway', name: 'Sway', description: 'Bamboleo elegante y armónico', category: 'continuous', defaultDuration: 4.0, defaultDelay: 0 },
  { id: 'gentleRotate', name: 'Gentle Rotate', description: 'Rotación oscilante muy lenta', category: 'continuous', defaultDuration: 12.0, defaultDelay: 0 },
];

export const SPECIAL_EFFECTS: AnimationDefinition[] = [
  { id: 'none', name: 'Ninguno', description: 'Sin efecto especial', category: 'special', defaultDuration: 0, defaultDelay: 0 },
  { id: 'petals', name: 'Pétalos de Rosas', description: 'Lluvia delicada de pétalos románticos', category: 'special', defaultDuration: 8.0, defaultDelay: 0 },
  { id: 'sparkles', name: 'Destellos', description: 'Brillos dorados que titilan suavemente', category: 'special', defaultDuration: 3.0, defaultDelay: 0 },
  { id: 'particles', name: 'Partículas Flotantes', description: 'Polvo de hadas flotante de luz', category: 'special', defaultDuration: 6.0, defaultDelay: 0 },
  { id: 'envelope', name: 'Apertura de Sobre', description: 'Experiencia interactiva con sobre de gala', category: 'special', defaultDuration: 1.5, defaultDelay: 0 },
  { id: 'waxSeal', name: 'Sello de Cera', description: 'Sello de lacre que se rompe al pulsar', category: 'special', defaultDuration: 0.8, defaultDelay: 0 },
];

// Opciones rápidas de configuración según el prompt
export const DURATION_PRESETS = [
  { label: 'Rápida (0.6s)', value: 0.6 },
  { label: 'Normal (1.0s)', value: 1.0 },
  { label: 'Suave / Lenta (1.8s)', value: 1.8 }
];

export const DELAY_PRESETS = [
  { label: '0 seg', value: 0 },
  { label: '0.2 seg', value: 0.2 },
  { label: '0.4 seg', value: 0.4 },
  { label: '0.8 seg', value: 0.8 }
];

// ==========================================
// 2. INYECCIÓN DINÁMICA DE CSS KEYFRAMES
// ==========================================

const STYLE_ELEMENT_ID = 'weddingcraft-animation-engine-styles';

export const injectAnimationStyles = () => {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ELEMENT_ID;
  styleEl.innerHTML = `
    /* WeddingCraft Animation Keyframes - GPU Accelerated */
    @keyframes wc-fadeIn {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }

    @keyframes wc-fadeUp {
      0% {
        opacity: 0;
        transform: translateY(28px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes wc-fadeDown {
      0% {
        opacity: 0;
        transform: translateY(-28px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes wc-fadeLeft {
      0% {
        opacity: 0;
        transform: translateX(-28px);
      }
      100% {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @keyframes wc-fadeRight {
      0% {
        opacity: 0;
        transform: translateX(28px);
      }
      100% {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @keyframes wc-zoomIn {
      0% {
        opacity: 0;
        transform: scale(0.88);
      }
      100% {
        opacity: 1;
        transform: scale(1);
      }
    }

    @keyframes wc-zoomOut {
      0% {
        opacity: 0;
        transform: scale(1.12);
      }
      100% {
        opacity: 1;
        transform: scale(1);
      }
    }

    /* Continuous Animations */
    @keyframes wc-floating {
      0% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-8px);
      }
      100% {
        transform: translateY(0px);
      }
    }

    @keyframes wc-pulse {
      0% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.03);
      }
      100% {
        transform: scale(0.98);
      }
    }

    @keyframes wc-sway {
      0% {
        transform: rotate(0deg);
      }
      25% {
        transform: rotate(2deg);
      }
      75% {
        transform: rotate(-2deg);
      }
      100% {
        transform: rotate(0deg);
      }
    }

    @keyframes wc-gentleRotate {
      0% {
        transform: rotate(0deg);
      }
      50% {
        transform: rotate(4deg);
      }
      100% {
        transform: rotate(0deg);
      }
    }

    /* Envelope & Petals Utility */
    @keyframes wc-petalDrift {
      0% {
        transform: translate3d(0, -20px, 0) rotate(0deg);
        opacity: 0;
      }
      15% {
        opacity: 0.85;
      }
      85% {
        opacity: 0.85;
      }
      100% {
        transform: translate3d(80px, 105vh, 0) rotate(360deg);
        opacity: 0;
      }
    }

    @keyframes wc-sparkleShine {
      0%, 100% {
        opacity: 0.2;
        transform: scale(0.6);
      }
      50% {
        opacity: 1;
        transform: scale(1.1);
      }
    }

    /* Wrapper classes */
    .wc-anim-inner, .wc-anim-entrance, .wc-anim-permanent {
      width: 100%;
      height: 100%;
      transform-origin: center center;
      will-change: transform, opacity;
    }

    @media (prefers-reduced-motion: reduce) {
      .wc-anim-inner {
        animation: none !important;
        transition: none !important;
        opacity: 1 !important;
        transform: none !important;
      }
    }
  `;
  document.head.appendChild(styleEl);
};

// ==========================================
// 3. GENERADOR DE ESTILOS CSS PARA ELEMENTOS
// ==========================================

export interface AnimationStyleOptions {
  entrance?: AnimationConfig;
  permanent?: AnimationConfig;
  isTriggered: boolean;
  isPreview?: boolean;
  isPublishedDocument?: boolean;
}

export interface SeparateAnimationStyles {
  entranceStyle: React.CSSProperties;
  permanentStyle: React.CSSProperties;
}

/**
 * Genera estilos separados para la capa de Entrada y la capa Permanente/Continua.
 * Esto evita conflictos de la propiedad CSS transform entre ambas animaciones.
 */
export const getSeparateAnimationStyles = ({
  entrance,
  permanent,
  isTriggered,
  isPreview = false,
  isPublishedDocument = false
}: AnimationStyleOptions): SeparateAnimationStyles => {
  injectAnimationStyles();

  const isReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  if (isReducedMotion && !isPublishedDocument) {
    return {
      entranceStyle: { width: '100%', height: '100%', opacity: 1 },
      permanentStyle: { width: '100%', height: '100%' }
    };
  }

  const hasEntrance = Boolean(entrance && entrance.type && entrance.type !== 'none');
  const hasPermanent = Boolean(permanent && permanent.type && permanent.type !== 'none');

  let entranceStyle: React.CSSProperties = { width: '100%', height: '100%', transformOrigin: 'center center' };
  let permanentStyle: React.CSSProperties = { width: '100%', height: '100%', transformOrigin: 'center center' };

  // 1. Estilo de Animación de ENTRADA
  if (hasEntrance) {
    if (isTriggered || isPreview) {
      const keyframeName = `wc-${entrance!.type}`;
      const duration = entrance!.duration || 1.0;
      const delay = entrance!.delay || 0;
      const easing = entrance!.easing || 'cubic-bezier(0.16, 1, 0.3, 1)';
      const iteration = entrance!.infinite ? 'infinite' : '1';

      entranceStyle.animation = `${keyframeName} ${duration}s ${easing} ${delay}s ${iteration} both`;
    } else {
      // Elemento oculto antes del disparo (scroll/click)
      entranceStyle.opacity = 0;
      entranceStyle.pointerEvents = 'none';
    }
  }

  // 2. Estilo de Animación CONTINUA / PERMANENTE
  if (hasPermanent && (isTriggered || isPreview || !hasEntrance)) {
    const keyframeName = `wc-${permanent!.type}`;
    const duration = permanent!.duration || 4.0;
    // Si hay animación de entrada, el retraso del permanente inicia tras terminar la entrada
    const delay = hasEntrance ? ((entrance?.duration || 1.0) + (entrance?.delay || 0)) : (permanent!.delay || 0);
    const easing = permanent!.easing || 'ease-in-out';
    const direction = permanent!.direction || 'normal';

    permanentStyle.animation = `${keyframeName} ${duration}s ${easing} ${delay}s infinite ${direction}`;
  }

  return {
    entranceStyle,
    permanentStyle
  };
};

/**
 * Genera el estilo inline para el contenedor interno (.wc-anim-inner)
 * Mantenido para retrocompatibilidad.
 */
export const getElementAnimationStyles = ({
  entrance,
  permanent,
  isTriggered,
  isPreview = false,
  isPublishedDocument = false
}: AnimationStyleOptions): React.CSSProperties => {
  const { entranceStyle, permanentStyle } = getSeparateAnimationStyles({
    entrance,
    permanent,
    isTriggered,
    isPreview,
    isPublishedDocument
  });

  if (entranceStyle.opacity === 0) {
    return entranceStyle;
  }

  const animParts: string[] = [];
  if (entranceStyle.animation) animParts.push(entranceStyle.animation as string);
  if (permanentStyle.animation) animParts.push(permanentStyle.animation as string);

  return {
    width: '100%',
    height: '100%',
    transformOrigin: 'center center',
    animation: animParts.length > 0 ? animParts.join(', ') : undefined
  };
};

// ==========================================
// 4. MOTOR DE PREVISUALIZACIÓN EN EL CANVAS
// ==========================================

export interface PreviewController {
  stop: () => void;
}

/**
 * Ejecuta una previsualización interactiva directamente en el editor.
 * Si se encuentra un nodo Konva correspondiente, realiza un tween temporal y suave
 * recuperando exactamente sus propiedades originales al terminar.
 */
export const playCanvasPreview = (
  konvaNode: any,
  config: { entrance?: AnimationConfig; permanent?: AnimationConfig },
  onComplete?: () => void
): PreviewController => {
  if (!konvaNode) {
    if (onComplete) onComplete();
    return { stop: () => {} };
  }

  const origOpacity = konvaNode.opacity() ?? 1;
  const origX = konvaNode.x();
  const origY = konvaNode.y();
  const origScaleX = konvaNode.scaleX() ?? 1;
  const origScaleY = konvaNode.scaleY() ?? 1;
  const origRotation = konvaNode.rotation() ?? 0;

  let isCancelled = false;
  let activeAnimationId: number | null = null;
  let activeTimeoutId: any = null;
  let pausedAt: number | null = null;
  let phase: 'entrance' | 'continuous' | 'hold' = 'entrance';
  let startTime = 0;
  let continuousStartTime = 0;

  const restoreOriginals = () => {
    isCancelled = true;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibility);
    }
    if (activeAnimationId) cancelAnimationFrame(activeAnimationId);
    if (activeTimeoutId) clearTimeout(activeTimeoutId);
    konvaNode.opacity(origOpacity);
    konvaNode.x(origX);
    konvaNode.y(origY);
    konvaNode.scaleX(origScaleX);
    konvaNode.scaleY(origScaleY);
    konvaNode.rotation(origRotation);
    konvaNode.getLayer()?.batchDraw();
  };

  const entrance = config.entrance;
  const permanent = config.permanent;

  const entranceType = entrance?.type && entrance.type !== 'none' ? entrance.type : null;
  const permanentType = permanent?.type && permanent.type !== 'none' ? permanent.type : null;

  const durationMs = Math.max(300, (entrance?.duration || 1.0) * 1000);
  const delayMs = Math.max(0, (entrance?.delay || 0) * 1000);
  const continuousDuration = Math.max(1000, (permanent?.duration || 4.0) * 1000);

  startTime = performance.now() + delayMs;

  const continuousTick = (cNow: number) => {
    if (isCancelled) return;
    if (typeof document !== 'undefined' && document.hidden) {
      activeAnimationId = null;
      return;
    }
    const cElapsed = (cNow - continuousStartTime) % continuousDuration;
    const cNorm = (cElapsed / continuousDuration) * Math.PI * 2;

    if (permanentType === 'floating') {
      konvaNode.y(origY - Math.sin(cNorm) * 8);
    } else if (permanentType === 'pulse') {
      const s = 1 + Math.sin(cNorm) * 0.03;
      konvaNode.scaleX(origScaleX * s);
      konvaNode.scaleY(origScaleY * s);
    } else if (permanentType === 'sway') {
      konvaNode.rotation(origRotation + Math.sin(cNorm) * 2);
    } else if (permanentType === 'gentleRotate') {
      konvaNode.rotation(origRotation + Math.sin(cNorm) * 3);
    }

    konvaNode.getLayer()?.batchDraw();

    if (cNow - continuousStartTime < continuousDuration * 1.5) {
      activeAnimationId = requestAnimationFrame(continuousTick);
    } else {
      restoreOriginals();
      if (onComplete) onComplete();
    }
  };

  const tick = (now: number) => {
    if (isCancelled) return;
    if (typeof document !== 'undefined' && document.hidden) {
      activeAnimationId = null;
      return;
    }

    if (now < startTime) {
      // En retraso, ocultar si es entrada
      if (entranceType) {
        konvaNode.opacity(0);
        konvaNode.getLayer()?.batchDraw();
      }
      activeAnimationId = requestAnimationFrame(tick);
      return;
    }

    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);

    // Easing suave: cubic-bezier(0.16, 1, 0.3, 1) aproximado con quintic out
    const easeOut = 1 - Math.pow(1 - progress, 4);

    if (entranceType) {
      konvaNode.opacity(origOpacity * easeOut);

      if (entranceType === 'fadeUp') {
        konvaNode.y(origY + 28 * (1 - easeOut));
      } else if (entranceType === 'fadeDown') {
        konvaNode.y(origY - 28 * (1 - easeOut));
      } else if (entranceType === 'fadeLeft') {
        konvaNode.x(origX - 28 * (1 - easeOut));
      } else if (entranceType === 'fadeRight') {
        konvaNode.x(origX + 28 * (1 - easeOut));
      } else if (entranceType === 'zoomIn') {
        const s = 0.88 + 0.12 * easeOut;
        konvaNode.scaleX(origScaleX * s);
        konvaNode.scaleY(origScaleY * s);
      } else if (entranceType === 'zoomOut') {
        const s = 1.12 - 0.12 * easeOut;
        konvaNode.scaleX(origScaleX * s);
        konvaNode.scaleY(origScaleY * s);
      }
    }

    konvaNode.getLayer()?.batchDraw();

    if (progress < 1) {
      activeAnimationId = requestAnimationFrame(tick);
    } else {
      // Entrada completada
      if (permanentType) {
        phase = 'continuous';
        continuousStartTime = performance.now();
        activeAnimationId = requestAnimationFrame(continuousTick);
      } else {
        phase = 'hold';
        activeTimeoutId = setTimeout(() => {
          restoreOriginals();
          if (onComplete) onComplete();
        }, 1200);
      }
    }
  };

  function handleVisibility() {
    if (isCancelled) return;
    if (document.hidden) {
      if (activeAnimationId) {
        cancelAnimationFrame(activeAnimationId);
        activeAnimationId = null;
      }
      if (pausedAt === null) pausedAt = performance.now();
    } else if (pausedAt !== null) {
      const pauseDelta = performance.now() - pausedAt;
      pausedAt = null;
      startTime += pauseDelta;
      continuousStartTime += pauseDelta;
      if (phase === 'entrance' && !activeAnimationId) {
        activeAnimationId = requestAnimationFrame(tick);
      } else if (phase === 'continuous' && !activeAnimationId) {
        activeAnimationId = requestAnimationFrame(continuousTick);
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibility);
  }

  if (typeof document === 'undefined' || !document.hidden) {
    activeAnimationId = requestAnimationFrame(tick);
  } else {
    pausedAt = performance.now();
  }

  return {
    stop: restoreOriginals
  };
};
