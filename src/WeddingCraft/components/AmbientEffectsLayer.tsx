import React, { useMemo } from 'react';

export interface AmbientEffectsLayerProps {
  effect: 'none' | 'petals' | 'sparkles' | 'particles';
  count?: number;
}

export const AmbientEffectsLayer: React.FC<AmbientEffectsLayerProps> = ({
  effect,
  count = 16
}) => {
  if (!effect || effect === 'none') return null;

  // Generar datos estables para las partículas
  const items = useMemo(() => {
    const arr = [];
    const num = Math.min(24, Math.max(8, count));
    for (let i = 0; i < num; i++) {
      arr.push({
        id: i,
        left: Math.random() * 100, // porcentaje
        duration: 5 + Math.random() * 6, // segundos
        delay: Math.random() * 5, // segundos
        size: effect === 'petals' ? 14 + Math.random() * 12 : 6 + Math.random() * 8,
        rotate: Math.random() * 360,
        opacity: 0.5 + Math.random() * 0.4
      });
    }
    return arr;
  }, [effect, count]);

  return (
    <div 
      className="absolute inset-0 pointer-events-none overflow-hidden z-20"
      aria-hidden="true"
    >
      {items.map(item => {
        if (effect === 'petals') {
          return (
            <div
              key={item.id}
              className="absolute pointer-events-none select-none"
              style={{
                left: `${item.left}%`,
                top: '-20px',
                width: `${item.size}px`,
                height: `${item.size * 1.3}px`,
                animation: `wc-petalDrift ${item.duration}s linear infinite`,
                animationDelay: `${item.delay}s`,
                opacity: item.opacity,
                transform: `rotate(${item.rotate}deg)`
              }}
            >
              {/* Pétalo SVG estilizado */}
              <svg viewBox="0 0 30 40" fill="none" className="w-full h-full drop-shadow-xs">
                <path
                  d="M15 0 C25 8, 30 22, 22 35 C15 42, 5 35, 2 24 C-1 12, 5 4, 15 0 Z"
                  fill="#F472B6"
                  fillOpacity="0.82"
                />
              </svg>
            </div>
          );
        }

        if (effect === 'sparkles') {
          return (
            <div
              key={item.id}
              className="absolute pointer-events-none select-none"
              style={{
                left: `${item.left}%`,
                top: `${(item.id * 100) / items.length}%`,
                width: `${item.size}px`,
                height: `${item.size}px`,
                animation: `wc-sparkleShine ${item.duration * 0.5}s ease-in-out infinite`,
                animationDelay: `${item.delay}s`,
                opacity: item.opacity
              }}
            >
              <svg viewBox="0 0 24 24" fill="#F59E0B" className="w-full h-full drop-shadow-xs">
                <path d="M12 0L14 9L23 12L14 15L12 24L10 15L1 12L10 9L12 0Z" />
              </svg>
            </div>
          );
        }

        if (effect === 'particles') {
          return (
            <div
              key={item.id}
              className="absolute pointer-events-none select-none rounded-full bg-amber-200/80 shadow-[0_0_8px_rgba(251,191,36,0.6)]"
              style={{
                left: `${item.left}%`,
                top: '-10px',
                width: `${item.size}px`,
                height: `${item.size}px`,
                animation: `wc-petalDrift ${item.duration * 1.2}s linear infinite`,
                animationDelay: `${item.delay}s`,
                opacity: item.opacity
              }}
            />
          );
        }

        return null;
      })}
    </div>
  );
};
