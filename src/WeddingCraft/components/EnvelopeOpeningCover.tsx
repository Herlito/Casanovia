import React, { useState } from 'react';
import { Mail, Heart, Sparkles, ChevronDown } from 'lucide-react';

export interface EnvelopeOpeningCoverProps {
  coupleNames?: [string, string];
  eventDate?: string;
  onOpen?: () => void;
}

export const EnvelopeOpeningCover: React.FC<EnvelopeOpeningCoverProps> = ({
  coupleNames,
  eventDate,
  onOpen
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    if (onOpen) onOpen();

    // Después de la animación de solapa y deslizamiento, retirar la cubierta
    setTimeout(() => {
      setIsDismissed(true);
    }, 1400);
  };

  if (isDismissed) return null;

  const names = coupleNames && coupleNames.length >= 2 
    ? `${coupleNames[0]} & ${coupleNames[1]}` 
    : 'Nuestra Boda';

  return (
    <div 
      className={`fixed inset-0 z-[9998] flex items-center justify-center bg-black/60 backdrop-blur-md transition-opacity duration-700 ${
        isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div 
        className={`relative w-[92vw] max-w-md aspect-[4/3] rounded-3xl bg-[#FAF8F5] shadow-2xl border border-stone-200/80 p-6 flex flex-col items-center justify-between transition-transform duration-700 ${
          isOpen ? 'scale-90 translate-y-8' : 'scale-100 translate-y-0'
        }`}
      >
        {/* Solapa decorativa superior */}
        <div 
          className={`absolute -top-6 left-1/2 -translate-x-1/2 w-32 h-12 bg-[#F3EDE4] border-t border-x border-stone-300 rounded-t-full flex items-center justify-center transition-transform duration-500 origin-bottom ${
            isOpen ? 'rotate-180 -translate-y-2 opacity-0' : 'rotate-0'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-600/70" />
        </div>

        {/* Encabezado del sobre */}
        <div className="text-center pt-3 space-y-1">
          <p className="text-[10px] uppercase font-bold tracking-widest text-amber-800/80">
            Invitación de Boda
          </p>
          <h2 className="font-serif-display text-2xl font-bold text-gray-900 tracking-wide">
            {names}
          </h2>
          {eventDate && (
            <p className="text-xs text-gray-500 font-medium">
              {eventDate}
            </p>
          )}
        </div>

        {/* Sello de Cera / Botón interactivo central */}
        <button
          type="button"
          onClick={handleOpen}
          className={`relative my-auto w-20 h-20 rounded-full bg-gradient-to-br from-rose-700 via-rose-800 to-rose-950 text-amber-100 shadow-[0_8px_20px_rgba(190,18,60,0.45)] hover:shadow-[0_10px_25px_rgba(190,18,60,0.6)] active:scale-95 flex flex-col items-center justify-center cursor-pointer border-2 border-amber-200/40 transition-all duration-300 group ${
            isOpen ? 'scale-125 opacity-0' : 'scale-100 opacity-100 animate-pulse'
          }`}
          title="Toca para abrir la invitación"
        >
          <Heart className="w-7 h-7 fill-amber-200/80 text-amber-100 group-hover:scale-110 transition-transform" />
          <span className="text-[8px] font-bold uppercase tracking-wider text-amber-200 mt-0.5">
            Abrir
          </span>
        </button>

        {/* Instrucción inferior */}
        <div className="text-center pb-2">
          <p className="text-[11px] font-semibold text-gray-500 flex items-center justify-center space-x-1">
            <span>Toca el sello para abrir la invitación</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 animate-bounce" />
          </p>
        </div>
      </div>
    </div>
  );
};
