import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { FONT_CATALOG, FontOption } from '../lib/fontCatalog';
import { loadGoogleFont, preloadFontList } from '../lib/fontLoader';
import { useEditorStore } from '../store/useEditorStore';
import { Search, Check, Type, ChevronDown } from 'lucide-react';

interface FontPickerProps {
  value: string;
  onChange: (font: string) => void;
  onCaseChange?: (textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize') => void;
  currentCase?: string;
}

const FontItem: React.FC<{ font: FontOption; isSelected: boolean; onSelect: () => void; isUsed?: boolean }> = ({
  font,
  isSelected,
  onSelect,
  isUsed = false
}) => {
  const itemRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const node = itemRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      loadGoogleFont(font.family, font.weights);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadGoogleFont(font.family, font.weights);
          observer.disconnect();
        }
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [font.family, font.weights]);

  const fallback = font.category === 'script' ? 'cursive' : font.category === 'serif' ? 'serif' : 'sans-serif';

  return (
    <button
      ref={itemRef}
      type="button"
      className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${
        isSelected ? 'bg-[#F5EFF1] text-[#6A2534] font-bold' : 'text-slate-800'
      }`}
      onClick={onSelect}
    >
      <div className="flex flex-col truncate pr-2">
        <div className="flex items-center gap-1.5">
          <span
            className="truncate text-base leading-snug"
            style={{ fontFamily: `"${font.family}", ${fallback}` }}
          >
            {font.name || font.family}
          </span>
          {isUsed && (
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 shrink-0">
              En uso
            </span>
          )}
        </div>
        <span
          className="text-xs text-slate-500 opacity-85 tracking-wide"
          style={{ fontFamily: `"${font.family}", ${fallback}` }}
        >
          Amor &amp; Felicidad 2026
        </span>
      </div>
      {isSelected && <Check className="w-4 h-4 text-[#6A2534] shrink-0 ml-2" />}
    </button>
  );
};

export const FontPicker: React.FC<FontPickerProps> = ({ value, onChange, onCaseChange, currentCase = 'none' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number; width: number; maxHeight: number }>({
    top: 0,
    left: 0,
    width: 280,
    maxHeight: 340
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const docVersion = useEditorStore((state) => state.docVersion);

  // Load active font immediately so the trigger button always renders with the true glyphs
  useEffect(() => {
    if (value) {
      loadGoogleFont(value);
    }
  }, [value]);

  const updateDropdownPosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(300, window.innerWidth - 16);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const top = rect.bottom + 6;
    const maxHeight = Math.max(200, Math.min(360, window.innerHeight - top - 12));
    setDropdownPos({ top, left, width, maxHeight });
  };

  useEffect(() => {
    if (!isOpen) return;
    updateDropdownPosition();
    window.addEventListener('resize', updateDropdownPosition);
    window.addEventListener('scroll', updateDropdownPosition, true);
    return () => {
      window.removeEventListener('resize', updateDropdownPosition);
      window.removeEventListener('scroll', updateDropdownPosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedInsideTrigger = containerRef.current?.contains(target);
      const clickedInsideDropdown = dropdownRef.current?.contains(target);
      if (!clickedInsideTrigger && !clickedInsideDropdown) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Extract fonts used across the design only when dropdown is open (zero background overhead)
  const usedFonts = useMemo(() => {
    if (!isOpen) return [] as string[];
    const set = new Set<string>();
    const elements = useEditorStore.getState().document?.pages?.[0]?.elements || [];
    elements.forEach((el: any) => {
      if (el.style?.fontFamily) set.add(el.style.fontFamily);
      if (el.style?.titleFontFamily) set.add(el.style.titleFontFamily);
      if (el.style?.numberFont) set.add(el.style.numberFont);
      if (el.style?.labelFont) set.add(el.style.labelFont);
      if (el.content?.fontFamily) set.add(el.content.fontFamily);
    });
    return Array.from(set).filter(Boolean);
  }, [isOpen, docVersion]);

  useEffect(() => {
    if (isOpen && usedFonts.length > 0) {
      preloadFontList(usedFonts);
    }
  }, [isOpen, usedFonts]);

  const filteredFonts = FONT_CATALOG.filter(f =>
    f.family.toLowerCase().includes(search.toLowerCase()) ||
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = async (family: string, weights?: number[]) => {
    await loadGoogleFont(family, weights);
    onChange(family);
    setIsOpen(false);
  };

  const handleCustomSearch = async () => {
    if (search && !FONT_CATALOG.find(f => f.family.toLowerCase() === search.toLowerCase())) {
      await loadGoogleFont(search);
      onChange(search);
      setIsOpen(false);
    }
  };

  const portalTarget =
    (typeof document !== 'undefined' &&
      ((containerRef.current?.closest('.wc-editor-root') as HTMLElement | null) || document.body)) ||
    null;

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="w-full h-7 bg-slate-50 border border-slate-200 rounded-md px-2.5 text-xs text-slate-900 text-left flex justify-between items-center hover:border-slate-300 hover:bg-white transition-colors cursor-pointer"
        onClick={() => {
          if (!isOpen) updateDropdownPosition();
          setIsOpen((prev) => !prev);
        }}
      >
        <span
          className="truncate text-xs font-semibold"
          style={{ fontFamily: value ? `"${value}", sans-serif` : 'Playfair Display, serif' }}
        >
          {value || 'Playfair Display'}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 ml-1 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && portalTarget && createPortal(
        <div
          ref={dropdownRef}
          onMouseDown={(e) => e.stopPropagation()}
          className="fixed z-[10050] bg-white border border-slate-200 rounded-xl shadow-[0_16px_40px_-8px_rgba(15,23,42,0.25)] overflow-hidden flex flex-col"
          style={{
            top: `${dropdownPos.top}px`,
            left: `${dropdownPos.left}px`,
            width: `${dropdownPos.width}px`,
            maxHeight: `${dropdownPos.maxHeight}px`
          }}
        >
          {/* Search bar */}
          <div className="p-2 border-b border-slate-200 flex items-center gap-2 bg-slate-50/80 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder="Buscar fuente..."
              className="flex-1 h-7 px-2 rounded-md text-xs bg-white text-slate-900 border border-slate-200 outline-none focus:border-[#6A2534]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCustomSearch();
                if (e.key === 'Escape') setIsOpen(false);
              }}
            />
          </div>

          {/* Font List with Calligraphy Previews */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 bg-white wc-thin-scroll">
            {/* Section: Fonts currently used in this design */}
            {!search && usedFonts.length > 0 && (
              <div>
                <div className="px-3 py-1.5 bg-slate-100/80 text-[10px] font-bold text-slate-600 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Type className="w-3 h-3 text-[#6A2534]" />
                    <span>Fuentes en este diseño</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-white text-slate-700 border border-slate-200 font-semibold">
                    {usedFonts.length}
                  </span>
                </div>
                {usedFonts.map((fontFamily) => {
                  const catalogEntry = FONT_CATALOG.find(f => f.family.toLowerCase() === fontFamily.toLowerCase());
                  const fontOption: FontOption = catalogEntry || {
                    name: fontFamily,
                    family: fontFamily,
                    category: 'sans-serif'
                  };
                  return (
                    <FontItem
                      key={`used-${fontFamily}`}
                      font={fontOption}
                      isSelected={value === fontFamily}
                      onSelect={() => handleSelect(fontFamily, fontOption.weights)}
                      isUsed={true}
                    />
                  );
                })}
                <div className="px-3 py-1.5 bg-slate-100/80 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  <span>Todas las fuentes</span>
                </div>
              </div>
            )}

            {filteredFonts.length > 0 ? (
              filteredFonts.map((font) => (
                <FontItem
                  key={font.family}
                  font={font}
                  isSelected={value === font.family}
                  onSelect={() => handleSelect(font.family, font.weights)}
                  isUsed={usedFonts.includes(font.family)}
                />
              ))
            ) : (
              <button
                type="button"
                className="w-full text-left px-3 py-3 text-xs text-slate-700 hover:bg-slate-50 font-sans cursor-pointer"
                onClick={handleCustomSearch}
              >
                Buscar &quot;{search}&quot; en Google Fonts
              </button>
            )}
          </div>

          {/* Text Case Transform Buttons */}
          {onCaseChange && (
            <div className="p-2 border-t border-slate-200 bg-slate-50 flex items-center justify-around gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onCaseChange('none')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  currentCase === 'none'
                    ? 'bg-[#6A2534] border-[#6A2534] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                title="Normal (Aa)"
              >
                Aa
              </button>
              <button
                type="button"
                onClick={() => onCaseChange('uppercase')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  currentCase === 'uppercase'
                    ? 'bg-[#6A2534] border-[#6A2534] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                title="MAYÚSCULAS (AA)"
              >
                AA
              </button>
              <button
                type="button"
                onClick={() => onCaseChange('lowercase')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  currentCase === 'lowercase'
                    ? 'bg-[#6A2534] border-[#6A2534] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                title="minúsculas (aa)"
              >
                aa
              </button>
              <button
                type="button"
                onClick={() => onCaseChange('capitalize')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  currentCase === 'capitalize'
                    ? 'bg-[#6A2534] border-[#6A2534] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                title="Capitalizar Cada Palabra (Áa)"
              >
                Áa
              </button>
            </div>
          )}
        </div>,
        portalTarget
      )}
    </div>
  );
};
