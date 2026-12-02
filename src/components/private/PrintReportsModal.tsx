import React from 'react';
import { X, Printer } from 'lucide-react';

export type PrintableReportType = 
  | 'invitados' 
  | 'protocolo' 
  | 'mesas' 
  | 'plano' 
  | 'cronograma' 
  | 'presupuesto' 
  | 'proveedores' 
  | 'guests' 
  | 'protocol' 
  | 'budget' 
  | 'timeline' 
  | 'vendors' 
  | 'tables';

export interface PrintReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialReport?: PrintableReportType;
  initialMode?: 'print' | 'pdf';
}

export const PrintReportsModal: React.FC<PrintReportsModalProps> = ({
  isOpen,
  onClose,
  initialReport = 'guests',
  initialMode = 'print',
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#EBEBEB] rounded-[2.5rem] p-6 max-w-md w-full shadow-[10px_10px_20px_#d1d1d1,-10px_-10px_20px_#ffffff]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-gray-700" />
            <h3 className="text-base font-bold text-gray-900">Reportes e Impresión</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] flex items-center justify-center text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-gray-600 mb-6">
          Reporte seleccionado: <span className="font-semibold text-gray-900 uppercase">{initialReport}</span> ({initialMode.toUpperCase()})
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-2xl bg-amber-600 text-white font-semibold shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-[#EBEBEB] text-gray-800 font-bold shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

