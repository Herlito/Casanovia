import React, { useEffect, useMemo, useRef } from 'react';
import { CanvasElement } from '../types';
import {
  normalizeFallingPetalsConfig,
  PetaloParticle,
} from '../lib/fallingPetalsEngine';

interface DOMFallingPetalsProps {
  element: CanvasElement;
  width?: number;
  height?: number;
}

export const DOMFallingPetals: React.FC<DOMFallingPetalsProps> = ({
  element,
  width,
  height,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const areaWidth = Math.max(1, Math.round(width ?? element.transform.width));
  const areaHeight = Math.max(1, Math.round(height ?? element.transform.height));
  const config = useMemo(() => normalizeFallingPetalsConfig(element.content), [element.content]);
  const configKey = useMemo(() => JSON.stringify(config), [config]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentConfig = config;
    canvas.width = areaWidth;
    canvas.height = areaHeight;

    const petalos: PetaloParticle[] = [];
    for (let i = 0; i < currentConfig.petalCount; i++) {
      petalos.push(new PetaloParticle(areaWidth, areaHeight, currentConfig, true));
    }

    let animationFrameId = 0;
    let startTime = performance.now();
    let pausedAt: number | null = null;
    let isTabHidden = typeof document !== 'undefined' ? document.hidden : false;
    let isInViewport = true;
    let isDisposed = false;

    const shouldRun = () => !isDisposed && !isTabHidden && isInViewport;

    const pauseLoop = () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
      if (pausedAt === null) {
        pausedAt = performance.now();
      }
    };

    const resumeLoop = () => {
      if (!shouldRun() || animationFrameId) return;
      if (pausedAt !== null) {
        startTime += performance.now() - pausedAt;
        pausedAt = null;
      }
      animationFrameId = window.requestAnimationFrame(animar);
    };

    const animar = (now: number) => {
      if (!shouldRun()) {
        animationFrameId = 0;
        return;
      }

      ctx.clearRect(0, 0, areaWidth, areaHeight);

      const elapsedSec = (now - startTime) / 1000;
      const isFiniteDone =
        currentConfig.repeatMode === 'finite' &&
        elapsedSec >= currentConfig.durationSeconds;

      let fadeMultiplier = 1;
      if (
        currentConfig.repeatMode === 'finite' &&
        elapsedSec > currentConfig.durationSeconds - 1.5
      ) {
        fadeMultiplier = Math.max(
          0,
          (currentConfig.durationSeconds - elapsedSec) / 1.5
        );
      }

      for (let i = 0; i < petalos.length; i++) {
        petalos[i].actualizar(
          areaWidth,
          areaHeight,
          currentConfig,
          !isFiniteDone
        );
        petalos[i].dibujar(ctx, currentConfig, fadeMultiplier);
      }

      if (!isFiniteDone || fadeMultiplier > 0) {
        animationFrameId = window.requestAnimationFrame(animar);
      } else {
        animationFrameId = 0;
      }
    };

    const handleVisibility = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        pauseLoop();
      } else {
        resumeLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    let observer: IntersectionObserver | null = null;
    if (container && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          isInViewport = visible;
          if (!visible) {
            pauseLoop();
          } else {
            resumeLoop();
          }
        },
        { threshold: 0.01 }
      );
      observer.observe(container);
    }

    if (shouldRun()) {
      animationFrameId = window.requestAnimationFrame(animar);
    }

    return () => {
      isDisposed = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (observer) observer.disconnect();
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [areaWidth, areaHeight, configKey]);

  return (
    <div
      ref={containerRef}
      data-falling-petals-area={element.id}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        clipPath: 'inset(0px)',
        WebkitClipPath: 'inset(0px)',
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        width={areaWidth}
        height={areaHeight}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
