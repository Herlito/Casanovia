import { CanvasElement } from '../types';

export type ElementTransform = CanvasElement['transform'];

export type PetalPaletteType =
  | 'cerezo'
  | 'blancos'
  | 'rojos'
  | 'terracota'
  | 'dorados'
  | 'lavanda'
  | 'personalizado';

export type PetalShapeType = 'clasico' | 'rosa' | 'hoja' | 'corazon';

export type PetalWindDirection = 'normal' | 'left' | 'right' | 'calm';

export type PetalRepeatMode = 'infinite' | 'finite';

export interface FallingPetalsConfig {
  petalCount: number;
  fallSpeed: number;
  minSize: number;
  maxSize: number;
  windDirection: PetalWindDirection;
  windSpeed: number;
  swayAmplitude: number;
  rotationSpeed: number;
  flip3D: boolean;
  randomVariation: number;
  minOpacity: number;
  maxOpacity: number;
  repeatMode: PetalRepeatMode;
  durationSeconds: number;
  petalType: PetalPaletteType;
  petalShape: PetalShapeType;
  colors: string[];
}

export const PETAL_PALETTES: Record<Exclude<PetalPaletteType, 'personalizado'>, { label: string; colors: string[] }> = {
  cerezo: {
    label: 'Rosa Cerezo (Original)',
    colors: ['#ffb7c5', '#ff9eb5', '#ff809f', '#ffcce0', '#f48fb1'],
  },
  blancos: {
    label: 'Novia Marfil & Blanco',
    colors: ['#ffffff', '#fdfbf7', '#f7f2eb', '#efe6dd', '#f5ebe6'],
  },
  rojos: {
    label: 'Rosa Pasión & Carmesí',
    colors: ['#e11d48', '#be123c', '#f43f5e', '#9f1239', '#fda4af'],
  },
  terracota: {
    label: 'Otoño & Terracota',
    colors: ['#d97757', '#c85a32', '#e6957a', '#b84a27', '#f0b8a4'],
  },
  dorados: {
    label: 'Champagne & Dorado',
    colors: ['#e6c687', '#d4af37', '#f3e5ab', '#c5a059', '#faeed1'],
  },
  lavanda: {
    label: 'Lavanda & Lila',
    colors: ['#d8b4fe', '#c084fc', '#e9d5ff', '#a855f7', '#f3e8ff'],
  },
};

export const DEFAULT_FALLING_PETALS_CONFIG: FallingPetalsConfig = {
  petalCount: 60,
  fallSpeed: 1.0,
  minSize: 8,
  maxSize: 18,
  windDirection: 'normal',
  windSpeed: 1.0,
  swayAmplitude: 1.2,
  rotationSpeed: 1.0,
  flip3D: true,
  randomVariation: 1.0,
  minOpacity: 0.6,
  maxOpacity: 1.0,
  repeatMode: 'infinite',
  durationSeconds: 15,
  petalType: 'cerezo',
  petalShape: 'clasico',
  colors: [...PETAL_PALETTES.cerezo.colors],
};

export function normalizeFallingPetalsConfig(raw: any): FallingPetalsConfig {
  const src = raw && typeof raw === 'object' ? raw : {};
  const petalType: PetalPaletteType =
    src.petalType && (src.petalType === 'personalizado' || src.petalType in PETAL_PALETTES)
      ? src.petalType
      : DEFAULT_FALLING_PETALS_CONFIG.petalType;

  const defaultColors =
    petalType !== 'personalizado'
      ? PETAL_PALETTES[petalType].colors
      : DEFAULT_FALLING_PETALS_CONFIG.colors;

  const rawColors = Array.isArray(src.colors)
    ? src.colors.filter((c: any) => typeof c === 'string' && c.trim().length > 0)
    : [];

  const colors = rawColors.length > 0 ? rawColors : [...defaultColors];

  const minSize = Math.max(3, Math.min(60, Number.isFinite(Number(src.minSize)) ? Number(src.minSize) : DEFAULT_FALLING_PETALS_CONFIG.minSize));
  const maxSizeRaw = Number.isFinite(Number(src.maxSize)) ? Number(src.maxSize) : DEFAULT_FALLING_PETALS_CONFIG.maxSize;
  const maxSize = Math.max(minSize, Math.min(80, maxSizeRaw));

  const minOpacity = Math.max(0.05, Math.min(1, Number.isFinite(Number(src.minOpacity)) ? Number(src.minOpacity) : DEFAULT_FALLING_PETALS_CONFIG.minOpacity));
  const maxOpacityRaw = Number.isFinite(Number(src.maxOpacity)) ? Number(src.maxOpacity) : DEFAULT_FALLING_PETALS_CONFIG.maxOpacity;
  const maxOpacity = Math.max(minOpacity, Math.min(1, maxOpacityRaw));

  return {
    petalCount: Math.max(5, Math.min(250, Math.round(Number.isFinite(Number(src.petalCount)) ? Number(src.petalCount) : DEFAULT_FALLING_PETALS_CONFIG.petalCount))),
    fallSpeed: Math.max(0.2, Math.min(4.0, Number.isFinite(Number(src.fallSpeed)) ? Number(src.fallSpeed) : DEFAULT_FALLING_PETALS_CONFIG.fallSpeed)),
    minSize,
    maxSize,
    windDirection: ['normal', 'left', 'right', 'calm'].includes(src.windDirection)
      ? src.windDirection
      : DEFAULT_FALLING_PETALS_CONFIG.windDirection,
    windSpeed: Math.max(0, Math.min(4.0, Number.isFinite(Number(src.windSpeed)) ? Number(src.windSpeed) : DEFAULT_FALLING_PETALS_CONFIG.windSpeed)),
    swayAmplitude: Math.max(0, Math.min(4.0, Number.isFinite(Number(src.swayAmplitude)) ? Number(src.swayAmplitude) : DEFAULT_FALLING_PETALS_CONFIG.swayAmplitude)),
    rotationSpeed: Math.max(0, Math.min(4.0, Number.isFinite(Number(src.rotationSpeed)) ? Number(src.rotationSpeed) : DEFAULT_FALLING_PETALS_CONFIG.rotationSpeed)),
    flip3D: typeof src.flip3D === 'boolean' ? src.flip3D : DEFAULT_FALLING_PETALS_CONFIG.flip3D,
    randomVariation: Math.max(0, Math.min(2.5, Number.isFinite(Number(src.randomVariation)) ? Number(src.randomVariation) : DEFAULT_FALLING_PETALS_CONFIG.randomVariation)),
    minOpacity,
    maxOpacity,
    repeatMode: src.repeatMode === 'finite' ? 'finite' : 'infinite',
    durationSeconds: Math.max(2, Math.min(300, Number.isFinite(Number(src.durationSeconds)) ? Number(src.durationSeconds) : DEFAULT_FALLING_PETALS_CONFIG.durationSeconds)),
    petalType,
    petalShape: ['clasico', 'rosa', 'hoja', 'corazon'].includes(src.petalShape)
      ? src.petalShape
      : DEFAULT_FALLING_PETALS_CONFIG.petalShape,
    colors,
  };
}

/**
 * Enforces strict geometric constraints for the Falling Petals rectangular area:
 * 1. Never extends beyond the left edge of the canvas (x >= 0)
 * 2. Never exceeds the right edge of the canvas (x + width <= canvasWidth)
 * 3. Never exceeds the top or bottom edges of the canvas (y >= 0, y + height <= canvasHeight)
 * 4. Rotation is locked to 0 so the area remains a strict axis-aligned rectangle within the canvas.
 */
export function clampFallingPetalsTransform(
  transform: ElementTransform,
  canvasWidth: number,
  canvasHeight: number
): ElementTransform {
  const safeCanvasW = Math.max(40, Number.isFinite(canvasWidth) && canvasWidth > 0 ? canvasWidth : 800);
  const safeCanvasH = Math.max(40, Number.isFinite(canvasHeight) && canvasHeight > 0 ? canvasHeight : 1200);
  const minW = Math.min(40, safeCanvasW);
  const minH = Math.min(40, safeCanvasH);

  let width = Number.isFinite(transform.width) ? Math.round(transform.width) : safeCanvasW;
  let height = Number.isFinite(transform.height) ? Math.round(transform.height) : Math.min(600, safeCanvasH);

  width = Math.max(minW, Math.min(width, safeCanvasW));
  height = Math.max(minH, Math.min(height, safeCanvasH));

  let x = Number.isFinite(transform.x) ? Math.round(transform.x) : 0;
  let y = Number.isFinite(transform.y) ? Math.round(transform.y) : 0;

  x = Math.max(0, Math.min(x, safeCanvasW - width));
  y = Math.max(0, Math.min(y, safeCanvasH - height));

  return {
    ...transform,
    x,
    y,
    width,
    height,
    rotation: 0,
  };
}

export function drawPetalShape(
  ctx: CanvasRenderingContext2D,
  size: number,
  shape: PetalShapeType
): void {
  ctx.beginPath();
  if (shape === 'rosa') {
    // Rounded rose petal
    ctx.moveTo(0, -size * 0.5);
    ctx.bezierCurveTo(size * 0.7, -size * 0.6, size * 0.85, size * 0.35, 0, size * 0.65);
    ctx.bezierCurveTo(-size * 0.85, size * 0.35, -size * 0.7, -size * 0.6, 0, -size * 0.5);
  } else if (shape === 'hoja') {
    // Botanical pointed petal / leaf
    ctx.moveTo(0, -size * 0.6);
    ctx.quadraticCurveTo(size * 0.65, 0, 0, size * 0.75);
    ctx.quadraticCurveTo(-size * 0.65, 0, 0, -size * 0.6);
  } else if (shape === 'corazon') {
    // Delicate notched blossom petal
    ctx.moveTo(0, -size * 0.25);
    ctx.bezierCurveTo(size * 0.45, -size * 0.75, size * 0.95, -size * 0.05, 0, size * 0.75);
    ctx.bezierCurveTo(-size * 0.95, -size * 0.05, -size * 0.45, -size * 0.75, 0, -size * 0.25);
  } else {
    // Exact original Bézier curve from petalos.html ('clasico')
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(
      size / 2,
      -size / 2,
      size,
      size / 3,
      0,
      size
    );
    ctx.bezierCurveTo(
      -size,
      size / 3,
      -size / 2,
      -size / 2,
      0,
      0
    );
  }
  ctx.fill();
}

export class PetaloParticle {
  x = 0;
  y = 0;
  tamano = 10;
  velocidadY = 1.5;
  velocidadX = 0;
  angulo = 0;
  velocidadGiro = 0.01;
  oscilacion = 0.015;
  pasoOscilacion = 0;
  color = '#ffb7c5';
  opacidad = 0.8;

  constructor(
    areaWidth: number,
    areaHeight: number,
    config: FallingPetalsConfig,
    inicio = true
  ) {
    this.reiniciar(areaWidth, areaHeight, config, inicio);
  }

  reiniciar(
    areaWidth: number,
    areaHeight: number,
    config: FallingPetalsConfig,
    inicio = false
  ): void {
    const w = Math.max(1, areaWidth);
    const h = Math.max(1, areaHeight);
    const varFactor = config.randomVariation;

    this.x = Math.random() * w;
    this.y = inicio ? Math.random() * h : -20;

    // Original petalos.html: Math.random() * 10 + 8 (8px to 18px)
    const sizeSpan = Math.max(0, config.maxSize - config.minSize) * (0.5 + 0.5 * Math.min(1.5, varFactor));
    this.tamano = config.minSize + Math.random() * sizeSpan;

    // Original petalos.html: (Math.random() * 1.5 + 1)
    const baseVy = 1 + Math.random() * 1.5 * Math.max(0.15, varFactor);
    this.velocidadY = baseVy * config.fallSpeed;

    // Original petalos.html: (Math.random() * 1 - 0.5)
    const randomDrift = (Math.random() * 1 - 0.5) * Math.max(0.15, varFactor);
    let windBias = 0;
    if (config.windDirection === 'right') windBias = 0.65 * config.windSpeed;
    else if (config.windDirection === 'left') windBias = -0.65 * config.windSpeed;
    else if (config.windDirection === 'calm') windBias = 0;
    this.velocidadX =
      config.windDirection === 'calm'
        ? randomDrift * 0.25 * config.windSpeed
        : randomDrift * config.windSpeed + windBias;

    // Original petalos.html: angulo = Math.random() * Math.PI * 2
    this.angulo = Math.random() * Math.PI * 2;

    // Original petalos.html: velocidadGiro = Math.random() * 0.03 - 0.015
    const baseSpin = (Math.random() * 0.03 - 0.015) * Math.max(0.2, varFactor);
    this.velocidadGiro = baseSpin * config.rotationSpeed;

    // Original petalos.html: oscilacion = Math.random() * 0.02 + 0.01
    this.oscilacion = (Math.random() * 0.02 * Math.max(0.2, varFactor) + 0.01) * Math.max(0.2, config.fallSpeed);
    this.pasoOscilacion = Math.random() * Math.PI * 2;

    const palette = config.colors.length > 0 ? config.colors : DEFAULT_FALLING_PETALS_CONFIG.colors;
    this.color = palette[Math.floor(Math.random() * palette.length)];

    // Original petalos.html: opacidad = Math.random() * 0.4 + 0.6
    const opacitySpan = Math.max(0, config.maxOpacity - config.minOpacity);
    this.opacidad = config.minOpacity + Math.random() * opacitySpan;
  }

  actualizar(
    areaWidth: number,
    areaHeight: number,
    config: FallingPetalsConfig,
    allowRespawn = true
  ): void {
    this.pasoOscilacion += this.oscilacion;

    // Movimiento suave lateral como empujado por el viento (original: Math.sin(this.pasoOscilacion) * 1.2 + this.velocidadX)
    const sway = config.windDirection === 'calm' ? config.swayAmplitude * 0.35 : config.swayAmplitude;
    this.x += Math.sin(this.pasoOscilacion) * sway + this.velocidadX;
    this.y += this.velocidadY;
    this.angulo += this.velocidadGiro;

    // Si sale de la pantalla, vuelve arriba (o se detiene si la duración finita concluyó)
    if (
      this.y > areaHeight + 20 ||
      this.x > areaWidth + 20 ||
      this.x < -20
    ) {
      if (allowRespawn) {
        this.reiniciar(areaWidth, areaHeight, config, false);
      }
    }
  }

  dibujar(
    ctx: CanvasRenderingContext2D,
    config: FallingPetalsConfig,
    fadeMultiplier = 1
  ): void {
    const alpha = this.opacidad * fadeMultiplier;
    if (alpha <= 0.005) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angulo);

    // Efecto de giro 3D al caer (original: ctx.scale(1, Math.cos(this.pasoOscilacion * 1.5)))
    const scaleY = config.flip3D ? Math.cos(this.pasoOscilacion * 1.5) : 1;
    ctx.scale(1, scaleY);

    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = this.color;
    drawPetalShape(ctx, this.tamano, config.petalShape);
    ctx.restore();
  }
}

/**
 * Generates self-contained vanilla JS script for HTML export / preview modal
 * replicating the exact Petalo engine inside the bounded canvas.
 */
export function generateFallingPetalsScript(
  canvasId: string,
  rawConfig: any
): string {
  const cfg = normalizeFallingPetalsConfig(rawConfig);
  const serializedCfg = JSON.stringify(cfg);

  return `
(function() {
  var canvas = document.getElementById('${canvasId}');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var cfg = ${serializedCfg};
  var width = canvas.width;
  var height = canvas.height;
  var startTime = performance.now();

  function drawShape(c, size, shape) {
    c.beginPath();
    if (shape === 'rosa') {
      c.moveTo(0, -size * 0.5);
      c.bezierCurveTo(size * 0.7, -size * 0.6, size * 0.85, size * 0.35, 0, size * 0.65);
      c.bezierCurveTo(-size * 0.85, size * 0.35, -size * 0.7, -size * 0.6, 0, -size * 0.5);
    } else if (shape === 'hoja') {
      c.moveTo(0, -size * 0.6);
      c.quadraticCurveTo(size * 0.65, 0, 0, size * 0.75);
      c.quadraticCurveTo(-size * 0.65, 0, 0, -size * 0.6);
    } else if (shape === 'corazon') {
      c.moveTo(0, -size * 0.25);
      c.bezierCurveTo(size * 0.45, -size * 0.75, size * 0.95, -size * 0.05, 0, size * 0.75);
      c.bezierCurveTo(-size * 0.95, -size * 0.05, -size * 0.45, -size * 0.75, 0, -size * 0.25);
    } else {
      c.moveTo(0, 0);
      c.bezierCurveTo(size / 2, -size / 2, size, size / 3, 0, size);
      c.bezierCurveTo(-size, size / 3, -size / 2, -size / 2, 0, 0);
    }
    c.fill();
  }

  function Petalo(inicio) {
    this.reiniciar(inicio);
  }

  Petalo.prototype.reiniciar = function(inicio) {
    var varFactor = cfg.randomVariation;
    this.x = Math.random() * width;
    this.y = inicio ? Math.random() * height : -20;
    var sizeSpan = Math.max(0, cfg.maxSize - cfg.minSize) * (0.5 + 0.5 * Math.min(1.5, varFactor));
    this.tamano = cfg.minSize + Math.random() * sizeSpan;
    var baseVy = 1 + Math.random() * 1.5 * Math.max(0.15, varFactor);
    this.velocidadY = baseVy * cfg.fallSpeed;
    var randomDrift = (Math.random() * 1 - 0.5) * Math.max(0.15, varFactor);
    var windBias = 0;
    if (cfg.windDirection === 'right') windBias = 0.65 * cfg.windSpeed;
    else if (cfg.windDirection === 'left') windBias = -0.65 * cfg.windSpeed;
    this.velocidadX = cfg.windDirection === 'calm'
      ? randomDrift * 0.25 * cfg.windSpeed
      : randomDrift * cfg.windSpeed + windBias;
    this.angulo = Math.random() * Math.PI * 2;
    this.velocidadGiro = (Math.random() * 0.03 - 0.015) * Math.max(0.2, varFactor) * cfg.rotationSpeed;
    this.oscilacion = (Math.random() * 0.02 * Math.max(0.2, varFactor) + 0.01) * Math.max(0.2, cfg.fallSpeed);
    this.pasoOscilacion = Math.random() * Math.PI * 2;
    this.color = cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
    this.opacidad = cfg.minOpacity + Math.random() * Math.max(0, cfg.maxOpacity - cfg.minOpacity);
  };

  Petalo.prototype.actualizar = function(allowRespawn) {
    this.pasoOscilacion += this.oscilacion;
    var sway = cfg.windDirection === 'calm' ? cfg.swayAmplitude * 0.35 : cfg.swayAmplitude;
    this.x += Math.sin(this.pasoOscilacion) * sway + this.velocidadX;
    this.y += this.velocidadY;
    this.angulo += this.velocidadGiro;
    if (this.y > height + 20 || this.x > width + 20 || this.x < -20) {
      if (allowRespawn) this.reiniciar(false);
    }
  };

  Petalo.prototype.dibujar = function(fade) {
    var alpha = this.opacidad * fade;
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angulo);
    ctx.scale(1, cfg.flip3D ? Math.cos(this.pasoOscilacion * 1.5) : 1);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = this.color;
    drawShape(ctx, this.tamano, cfg.petalShape);
    ctx.restore();
  };

  var petalos = [];
  for (var i = 0; i < cfg.petalCount; i++) {
    petalos.push(new Petalo(true));
  }

  function animar(now) {
    ctx.clearRect(0, 0, width, height);
    var elapsedSec = (now - startTime) / 1000;
    var isFiniteDone = cfg.repeatMode === 'finite' && elapsedSec >= cfg.durationSeconds;
    var fade = 1;
    if (cfg.repeatMode === 'finite' && elapsedSec > cfg.durationSeconds - 1.5) {
      fade = Math.max(0, (cfg.durationSeconds - elapsedSec) / 1.5);
    }
    for (var j = 0; j < petalos.length; j++) {
      petalos[j].actualizar(!isFiniteDone);
      petalos[j].dibujar(fade);
    }
    if (!isFiniteDone || fade > 0) {
      requestAnimationFrame(animar);
    }
  }
  requestAnimationFrame(animar);
})();
`;
}
