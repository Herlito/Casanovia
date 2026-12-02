import React, { useState } from 'react';
import { Download, CheckCircle2, Server, FileArchive, X, ExternalLink, Sparkles, AlertCircle } from 'lucide-react';

interface SubirWebModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubirWebModal: React.FC<SubirWebModalProps> = ({ isOpen, onClose }) => {
  const [downloadingFormat, setDownloadingFormat] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleDownload = async (filename: string, formatName: string) => {
    setDownloadingFormat(formatName);
    setDownloadSuccess(false);

    try {
      const response = await fetch(`/${filename}`, { method: 'GET' });
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setDownloadSuccess(true);
    } catch (err) {
      console.warn('Fallback a descarga directa por URL:', err);
      window.location.href = `/${filename}`;
      setDownloadSuccess(true);
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div 
        className="bg-[#EBEBEB] text-gray-900 rounded-[2.5rem] w-full max-w-xl p-5 sm:p-7 shadow-[10px_10px_20px_#d1d1d1,-10px_-10px_20px_#ffffff] border border-white/60 relative max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-[#EBEBEB] shadow-[5px_5px_10px_#d1d1d1,-5px_-5px_10px_#ffffff] active:shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] flex items-center justify-center text-gray-500 hover:text-gray-800 transition-all absolute top-5 right-5 cursor-pointer border-none"
          title="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-5 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] flex items-center justify-center text-emerald-700 shrink-0">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-gray-900">
              Despliegue a Casanovia.pe
            </h3>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
              Paquete optimizado para cPanel y localhost (9.3 MB)
            </p>
          </div>
        </div>

        {/* Feature summary card */}
        <div className="bg-[#EBEBEB] p-4 rounded-2xl shadow-[inset_5px_5px_10px_#d1d1d1,inset_-5px_-5px_10px_#ffffff] space-y-2 mb-5">
          <div className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Novedades incluidas en esta versión:</span>
          </div>
          <ul className="text-xs text-gray-700 space-y-1.5 pl-1">
            <li className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
              <span><strong>Librería de Animaciones WeddingCraft:</strong> Entradas (Fade, Zoom), continuas (Floating, Pulse, Sway) y efectos especiales (Pétalos, Destellos, Sobre con sello).</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
              <span><strong>Audio Proporcional y RSVP:</strong> Escalado visual del botón (50%-150%), colores independientes Play/Pause y botón interactivo de asistencia.</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
              <span><strong>Respaldo Limpio y Listo:</strong> Sin datos ficticios ni imágenes temporales. Listo para cPanel y localhost:3000.</span>
            </li>
          </ul>
        </div>

        {/* Download Buttons */}
        <div className="space-y-3 mb-6">
          <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
            Elige el formato de descarga:
          </div>

          {/* Primary TAR.GZ Button */}
          <button
            type="button"
            disabled={downloadingFormat !== null}
            onClick={() => handleDownload('Sistema_casanovia_completo.tar.gz', 'tar.gz')}
            className="w-full p-4 rounded-2xl bg-[#EBEBEB] shadow-[8px_8px_16px_#d1d1d1,-8px_-8px_16px_#ffffff] hover:shadow-[10px_10px_20px_#c8c8c8,-10px_-10px_20px_#ffffff] active:shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff] transition-all flex items-center justify-between group cursor-pointer border-none disabled:opacity-50"
          >
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#EBEBEB] shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] flex items-center justify-center text-emerald-700 shrink-0">
                <FileArchive className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="font-bold text-sm text-gray-900 group-hover:text-emerald-700 transition-colors">
                  Descargar Sistema Casanovia Completo (.tar.gz)
                </div>
                <div className="text-[11px] text-gray-500">
                  Sistema casanovia completo.tar.gz • 9.3 MB • Animaciones, Audio y RSVP
                </div>
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center space-x-1.5 shadow-xs">
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingFormat === 'tar.gz' ? 'Descargando...' : 'Descargar'}</span>
            </div>
          </button>

          {/* Secondary ZIP Button */}
          <button
            type="button"
            disabled={downloadingFormat !== null}
            onClick={() => handleDownload('casanovia-deploy.zip', 'zip')}
            className="w-full p-3.5 rounded-2xl bg-[#EBEBEB] shadow-[6px_6px_12px_#d1d1d1,-6px_-6px_12px_#ffffff] hover:shadow-[8px_8px_16px_#c8c8c8,-8px_-8px_16px_#ffffff] active:shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] transition-all flex items-center justify-between group cursor-pointer border-none disabled:opacity-50"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-teal-700 shrink-0">
                <FileArchive className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="font-bold text-xs text-gray-800">
                  Formato Alternativo .zip
                </div>
                <div className="text-[10px] text-gray-500">
                  casanovia-deploy.zip • 9.8 MB
                </div>
              </div>
            </div>
            <div className="px-3 py-1 rounded-xl bg-gray-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-xs">
              <Download className="w-3 h-3" />
              <span>{downloadingFormat === 'zip' ? 'Descargando...' : 'Descargar .zip'}</span>
            </div>
          </button>
        </div>

        {/* Success Alert */}
        {downloadSuccess && (
          <div className="mb-5 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center space-x-2 text-xs animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>¡Descarga iniciada con éxito! Revisa la carpeta de descargas de tu computadora.</span>
          </div>
        )}

        {/* Instructions */}
        <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EADDCE] text-xs text-gray-700 space-y-2">
          <div className="font-bold text-[#2D2A26] flex items-center space-x-1.5">
            <Server className="w-3.5 h-3.5 text-stone-600" />
            <span>Instrucciones para cPanel (casanovia.pe) y localhost:3000:</span>
          </div>
          <ol className="list-decimal pl-4 space-y-1 text-[11px] text-gray-600">
            <li>Abre el <strong>Administrador de archivos</strong> en tu cPanel de <code>casanovia.pe</code>.</li>
            <li>Entra a la carpeta de tu web (generalmente <strong><code>public_html/</code></strong>).</li>
            <li>Sube el archivo <code>Sistema casanovia completo.tar.gz</code>.</li>
            <li>Haz clic derecho sobre el archivo y selecciona <strong>Extraer (Extract)</strong> directamente allí.</li>
            <li>Abre <code>https://casanovia.pe</code> y presiona <strong>Ctrl + Shift + R</strong> para recargar sin caché.</li>
            <li>Para actualizar tu entorno local en <strong><code>localhost:3000</code></strong>, reemplaza la carpeta <code>src/</code> con la del archivo descargado y reinicia Vite.</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

