import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Music } from 'lucide-react';
import { CanvasElement } from '../types';

interface DOMAudioPlayerProps {
  element: CanvasElement;
}

export const DOMAudioPlayer: React.FC<DOMAudioPlayerProps> = ({ element }) => {
  const content = element.content || {};
  const style = element.style || {};
  const transform = element.transform || { width: 250, height: 60 };
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(
    typeof content.volume === 'number' ? content.volume / 100 : (typeof style.volume === 'number' ? style.volume / 100 : 0.8)
  );

  const audioUrl = content.src || content.audioUrl || content.url || '';
  const title = content.title ?? 'Música de Fondo';
  const autoPlay = Boolean(content.autoPlay ?? style.autoPlay ?? false);

  // Proportional sizing based on object height/width
  const objH = transform.height || 60;
  const userButtonScale = typeof style.buttonSizeScale === 'number' ? style.buttonSizeScale : 1;
  // Button size scales with object height, keeping a 1:1 circular aspect ratio
  const btnSize = Math.max(24, Math.round((objH - 12) * userButtonScale));
  const iconSize = Math.max(12, Math.round(btnSize * 0.48));

  // Styling properties
  const showBackground = style.showBackground !== false;
  const rawBgColor = style.backgroundColor || style.fill || '#EBEBEB';
  const containerOpacity = (typeof style.containerOpacity === 'number' ? style.containerOpacity : (typeof style.opacity === 'number' ? style.opacity * 100 : 100)) / 100;
  
  const playButtonColor = style.playButtonColor || style.accentColor || '#3B82F6';
  const pauseButtonColor = style.pauseButtonColor || style.playButtonColor || style.accentColor || '#EF4444';
  const playIconColor = style.playIconColor || '#FFFFFF';
  const pauseIconColor = style.pauseIconColor || '#FFFFFF';
  const iconColor = style.iconColor || style.color || style.titleColor || '#2D3748';
  
  const buttonBorderRadius = style.buttonBorderRadius !== undefined 
    ? `${style.buttonBorderRadius}px` 
    : '9999px';
  const borderRadius = style.borderRadius !== undefined ? `${style.borderRadius}px` : '9999px';

  // Title properties
  const showTitle = style.showTitle !== false;
  const titleColor = style.titleColor || iconColor;
  const titleFontFamily = style.titleFontFamily || style.fontFamily || 'Montserrat, sans-serif';
  const titleFontSize = style.titleFontSize || Math.max(11, Math.min(22, Math.round(objH * 0.22)));
  const titleFontWeight = style.fontWeight || 'bold';
  const titleAlign = style.titleAlign || style.align || 'left';

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
  }, [volume]);

  // Autoplay attempt on mount or when audio URL changes
  useEffect(() => {
    if (!audioUrl || !audioRef.current) return;

    const audio = audioRef.current;
    audio.volume = volume;

    if (autoPlay) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch((err) => {
            console.info('[DOMAudioPlayer] Autoplay blocked by browser policy:', err);
            setIsPlaying(false);
          });
      }
    }

    return () => {
      audio.pause();
    };
  }, [audioUrl, autoPlay]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current || !audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn('[DOMAudioPlayer] Manual play error:', err);
          setIsPlaying(false);
        });
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;

    const nextMuted = !isMuted;
    audioRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
      if (val === 0) {
        setIsMuted(true);
        audioRef.current.muted = true;
      } else if (isMuted) {
        setIsMuted(false);
        audioRef.current.muted = false;
      }
    }
  };

  return (
    <div
      className="w-full h-full flex items-center justify-between px-3 py-1.5 transition-all select-none box-border overflow-hidden"
      style={{
        backgroundColor: showBackground ? rawBgColor : 'transparent',
        opacity: containerOpacity,
        borderRadius: borderRadius,
        boxShadow: showBackground ? '6px 6px 12px #d1d1d1, -6px -6px 12px #ffffff' : 'none',
        pointerEvents: 'auto'
      }}
    >
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="auto"
          loop
          onEnded={() => setIsPlaying(false)}
        />
      )}

      {/* Botón Play / Pause proporcional */}
      <button
        type="button"
        onClick={togglePlay}
        className="flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95 shadow-md cursor-pointer"
        style={{
          width: `${btnSize}px`,
          height: `${btnSize}px`,
          borderRadius: buttonBorderRadius,
          backgroundColor: isPlaying ? pauseButtonColor : playButtonColor,
          color: isPlaying ? pauseIconColor : playIconColor
        }}
        title={isPlaying ? 'Pausar Música' : 'Reproducir Música'}
      >
        {isPlaying ? (
          <Pause style={{ width: `${iconSize}px`, height: `${iconSize}px`, fill: pauseIconColor }} />
        ) : (
          <Play style={{ width: `${iconSize}px`, height: `${iconSize}px`, fill: playIconColor, marginLeft: `${Math.round(iconSize * 0.1)}px` }} />
        )}
      </button>

      {/* Info & Animación de Sonido */}
      <div className="flex-1 mx-3 overflow-hidden flex flex-col justify-center min-w-0" style={{ textAlign: titleAlign as any }}>
        {showTitle && (
          <div className="flex items-center space-x-1.5 overflow-hidden" style={{ justifyContent: titleAlign === 'center' ? 'center' : titleAlign === 'right' ? 'flex-end' : 'flex-start' }}>
            <Music className="w-3.5 h-3.5 shrink-0" style={{ color: iconColor }} />
            <span
              className="truncate tracking-wide"
              style={{
                color: titleColor,
                fontFamily: titleFontFamily,
                fontSize: `${titleFontSize}px`,
                fontWeight: titleFontWeight as any
              }}
            >
              {title}
            </span>
          </div>
        )}

        {/* Indicador de Ecualizador Animado cuando reproduce */}
        <div className="flex items-center space-x-1 mt-1 h-3" style={{ justifyContent: titleAlign === 'center' ? 'center' : titleAlign === 'right' ? 'flex-end' : 'flex-start' }}>
          {[40, 80, 50, 100, 60, 90, 45, 75].map((h, i) => (
            <span
              key={i}
              className={`w-1 rounded-full transition-all duration-300 ${
                isPlaying ? 'animate-pulse' : ''
              }`}
              style={{
                height: isPlaying ? `${Math.max(4, (h * 12) / 100)}px` : '3px',
                backgroundColor: isPlaying ? playButtonColor : iconColor,
                opacity: isPlaying ? 0.85 : 0.3
              }}
            />
          ))}
        </div>
      </div>

      {/* Control de Volumen y Mute */}
      <div className="flex items-center space-x-1.5 shrink-0">
        <button
          type="button"
          onClick={toggleMute}
          className="p-1 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
          style={{ color: iconColor }}
          title={isMuted ? 'Activar Sonido' : 'Silenciar'}
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="w-14 h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-black/10"
          style={{
            accentColor: playButtonColor
          }}
          title={`Volumen: ${Math.round((isMuted ? 0 : volume) * 100)}%`}
        />
      </div>
    </div>
  );
};
