import React, { useState, useEffect } from 'react';
import { WeddingTable } from '../../types';
import { X, Trash2, Check, Users } from 'lucide-react';

export interface TableModalProps {
  isOpen: boolean;
  onClose: () => void;
  tableToEdit?: WeddingTable | null;
  initialTable?: WeddingTable | null;
  onSave?: (data: any) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}

export const TableModal: React.FC<TableModalProps> = ({
  isOpen,
  onClose,
  tableToEdit,
  initialTable,
  onSave,
  onDelete,
}) => {
  const currentTable = tableToEdit || initialTable;
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState(10);
  const [shape, setShape] = useState<'round' | 'rectangular' | 'imperial' | 'square'>('round');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentTable) {
      setName(currentTable.name || '');
      setCapacity(currentTable.capacity || 10);
      setShape(currentTable.shape || 'round');
    } else {
      setName('');
      setCapacity(10);
      setShape('round');
    }
  }, [currentTable, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    try {
      await onSave?.({
        ...(currentTable || {}),
        name: name.trim(),
        capacity: Number(capacity) || 10,
        shape,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsSubmitting(true);
    try {
      await onDelete();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#EBEBEB] rounded-[2.5rem] p-6 max-w-md w-full shadow-[10px_10px_20px_#d1d1d1,-10px_-10px_20px_#ffffff]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-700" />
            <h3 className="text-base font-bold text-gray-900">
              {currentTable ? 'Editar Mesa' : 'Nueva Mesa'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
              Nombre de la Mesa
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Mesa 1, Mesa de Honor"
              required
              className="w-full bg-[#EBEBEB] text-gray-800 px-4 py-2.5 rounded-2xl shadow-[inset_5px_5px_10px_#d1d1d1,inset_-5px_-5px_10px_#ffffff] outline-none text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                Capacidad
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full bg-[#EBEBEB] text-gray-800 px-4 py-2.5 rounded-2xl shadow-[inset_5px_5px_10px_#d1d1d1,inset_-5px_-5px_10px_#ffffff] outline-none text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                Forma
              </label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value as any)}
                className="w-full bg-[#EBEBEB] text-gray-800 px-3 py-2.5 rounded-2xl shadow-[inset_5px_5px_10px_#d1d1d1,inset_-5px_-5px_10px_#ffffff] outline-none text-sm"
              >
                <option value="round">Redonda</option>
                <option value="rectangular">Rectangular</option>
                <option value="imperial">Imperial</option>
                <option value="square">Cuadrada</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {currentTable && onDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isSubmitting}
                className="p-2.5 rounded-2xl bg-[#EBEBEB] text-rose-600 shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] hover:text-rose-700 cursor-pointer"
                title="Eliminar Mesa"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : <div />}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-2xl bg-[#EBEBEB] text-gray-700 font-semibold shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !name.trim()}
                className="px-5 py-2 rounded-2xl bg-amber-600 text-white font-semibold shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                Guardar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

