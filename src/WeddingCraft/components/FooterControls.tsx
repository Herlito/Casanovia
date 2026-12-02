import React from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { ZoomIn, ZoomOut, Maximize, Magnet, Grid3X3 } from 'lucide-react';

export const FooterControls: React.FC = () => {
  const canvasW = useEditorStore((s) => s.document?.canvas?.width || 720);
  const canvasH = useEditorStore((s) => s.document?.canvas?.height || 980);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const magnetEnabled = useEditorStore((s) => s.magnetEnabled);
  const setMagnetEnabled = useEditorStore((s) => s.setMagnetEnabled);
  const gridEnabled = useEditorStore((s) => s.gridEnabled);
  const setGridEnabled = useEditorStore((s) => s.setGridEnabled);

  return (
    <div className="h-10 bg-white border-t border-slate-200 px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 select-none text-slate-700">
      {/* Dimensiones reales del documento */}
      <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-medium tabular-nums">
        <span>Lienzo:</span>
        <span className="font-semibold text-slate-800">
          {canvasW} × {canvasH} px
        </span>
      </div>

      {/* Controles de Zoom + Guías */}
      <div className="flex items-center gap-2 ml-auto sm:ml-0">
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg px-1.5 py-0.5 border border-slate-200">
          <button
            type="button"
            onClick={() => setZoom(Math.max(0.1, Number((zoom - 0.1).toFixed(2))))}
            className="p-1 hover:bg-white rounded text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title="Alejar zoom"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <span className="text-xs font-semibold text-slate-800 w-11 text-center tabular-nums">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={() => setZoom(Math.min(3, Number((zoom + 0.1).toFixed(2))))}
            className="p-1 hover:bg-white rounded text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title="Acercar zoom"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-3.5 bg-slate-300 mx-0.5" />

          <button
            type="button"
            onClick={() => setZoom(1)}
            className="px-1.5 py-0.5 hover:bg-white rounded text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center gap-1"
            title="Ajustar vista al 100%"
          >
            <Maximize className="w-3 h-3" />
            <span className="hidden md:inline">Ajustar</span>
          </button>
        </div>

        <div className="w-px h-4 bg-slate-200" />

        {/* Cuadrícula */}
        <button
          type="button"
          onClick={() => setGridEnabled(!gridEnabled)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            gridEnabled
              ? 'bg-[#F5EFF1] text-[#6A2534] border-[#6A2534]/30'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
          title="Mostrar / Ocultar Cuadrícula de referencia"
        >
          <Grid3X3 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Cuadrícula</span>
        </button>

        {/* Imán */}
        <button
          type="button"
          onClick={() => setMagnetEnabled(!magnetEnabled)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            magnetEnabled
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
          title="Imán (Ajuste inteligente a guías)"
        >
          <Magnet className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Imán</span>
        </button>
      </div>
    </div>
  );
};
