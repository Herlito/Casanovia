import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';

export interface ColorPickerWithImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialHex?: string;
  onColorChange?: (hex: string) => void;
  colorName?: string;
}

export const ColorPickerWithImageModal: React.FC<ColorPickerWithImageModalProps> = ({
  isOpen,
  onClose,
  initialHex = '#D4AF37',
  onColorChange,
  colorName = 'Color',
}) => {
  const [selectedColor, setSelectedColor] = useState(initialHex);

  useEffect(() => {
    if (initialHex) setSelectedColor(initialHex);
  }, [initialHex, isOpen]);

  if (!isOpen) return null;

  const handleApply = () => {
    onColorChange?.(selectedColor);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-[#EBEBEB] w-full max-w-sm rounded-[2rem] p-6 shadow-[10px_10px_20px_#d1d1d1,-10px_-10px_20px_#ffffff] flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800">Seleccionar {colorName}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3">
          <input
            type="color"
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
            className="w-24 h-24 rounded-2xl cursor-pointer bg-transparent border-0"
          />
          <input
            type="text"
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
            className="w-full text-center py-2 px-3 bg-[#EBEBEB] rounded-xl text-sm font-mono shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] outline-none text-gray-800"
          />
        </div>

        <div className="flex justify-end gap-2 mt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-amber-600 text-white shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] active:shadow-[inset_2px_2px_4px_#b45309] flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
};

