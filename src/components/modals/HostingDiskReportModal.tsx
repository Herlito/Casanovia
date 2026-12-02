import React, { useState, useEffect } from 'react';
import { 
  HardDrive, 
  X, 
  Layers, 
  Database, 
  Sparkles, 
  LayoutTemplate, 
  MapPin, 
  Users, 
  FileSpreadsheet, 
  Calendar, 
  CheckCircle2, 
  Info,
  Server,
  FileCode,
  Image as ImageIcon,
  Trash2,
  AlertTriangle,
  ShieldCheck,
  RotateCcw,
  History,
  FolderArchive
} from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { 
  fetchQuarantineAnalysis, 
  executeQuarantineAction, 
  fetchQuarantineHistory, 
  restoreQuarantineExecution 
} from '../../services/hostingStorage';

interface HostingDiskReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HostingDiskReportModal: React.FC<HostingDiskReportModalProps> = ({ isOpen, onClose }) => {
  const { weddings, isLevel1Admin, uploadedImages } = useWedding();
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [quarantineData, setQuarantineData] = useState<any>(null);
  const [isLoadingQuarantine, setIsLoadingQuarantine] = useState(false);
  const [quarantineHistory, setQuarantineHistory] = useState<any[]>([]);
  const [isExecutingQuarantine, setIsExecutingQuarantine] = useState(false);
  const [isRestoring, setIsRestoring] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ success: boolean; message: string } | null>(null);

  const [activeTab, setActiveTab] = useState<'resumen' | 'modulos' | 'eventos' | 'limpieza' | 'quarentena'>('resumen');
  const [quarantineSubTab, setQuarantineSubTab] = useState<'escaneo' | 'historial'>('escaneo');

  const fetchAnalysis = async () => {
    setIsLoadingAnalysis(true);
    try {
      const data = await import('../../services/hostingStorage').then(m => m.analyzeHostingSpace());
      if (data && data.success) {
        setAnalysisData(data);
      }
    } catch (e) {
      console.error('Error fetching hosting analysis:', e);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const loadQuarantineData = async () => {
    setIsLoadingQuarantine(true);
    setActionMessage(null);
    try {
      const [analysis, history] = await Promise.all([
        fetchQuarantineAnalysis(),
        fetchQuarantineHistory()
      ]);
      if (analysis && analysis.success) {
        setQuarantineData(analysis);
      }
      if (Array.isArray(history)) {
        setQuarantineHistory(history);
      }
    } catch (e) {
      console.error('Error loading quarantine data:', e);
    } finally {
      setIsLoadingQuarantine(false);
    }
  };

  const handleExecuteQuarantine = async () => {
    if (!quarantineData || !quarantineData.orphaned || quarantineData.orphaned.length === 0) return;

    const count = quarantineData.orphaned.length;
    const confirmed = window.confirm(
      `⚠️ ATENCIÓN: Estás a punto de trasladar ${count} archivos huérfanos a la carpeta de cuarentena 'tacho/'.\n\n- Ningún archivo activo ni registro de base de datos será afectado.\n- Podrás revertir esta acción en cualquier momento desde el historial.\n\n¿Deseas proceder con la cuarentena segura?`
    );
    if (!confirmed) return;

    setIsExecutingQuarantine(true);
    setActionMessage(null);
    try {
      const res = await executeQuarantineAction();
      setActionMessage({
        success: res.success,
        message: res.message || res.error || 'Operación completada.'
      });
      if (res.success) {
        loadQuarantineData();
      }
    } catch (e) {
      setActionMessage({ success: false, message: 'Error de conexión al ejecutar la cuarentena.' });
    } finally {
      setIsExecutingQuarantine(false);
    }
  };

  const handleRestoreExecution = async (execId: string) => {
    const confirmed = window.confirm(
      `¿Estás seguro de que deseas restaurar todos los archivos de la ejecución ${execId} desde 'tacho/' a sus ubicaciones originales?`
    );
    if (!confirmed) return;

    setIsRestoring(execId);
    setActionMessage(null);
    try {
      const res = await restoreQuarantineExecution(execId);
      setActionMessage({
        success: res.success,
        message: res.message || res.error || 'Restauración completada.'
      });
      if (res.success) {
        loadQuarantineData();
      }
    } catch (e) {
      setActionMessage({ success: false, message: 'Error al restaurar los archivos.' });
    } finally {
      setIsRestoring(null);
    }
  };

  useEffect(() => {
    if (isOpen && isLevel1Admin) {
      fetchAnalysis();
      loadQuarantineData();
    }
  }, [isOpen, isLevel1Admin]);

  if (!isOpen || !isLevel1Admin) return null;

  const totalSubirWebMB = analysisData ? (analysisData.summary.totalSize / (1024 * 1024)).toFixed(2) : '29.13';
  const coreCleanSystemMB = 7.20;

  const breakdown = analysisData?.summary?.breakdown || [
    { label: '/assets/ (Frontend)', formatted: '26.70 MB', icon: 'layers' },
    { label: '/api/data/ (DB & JSONs)', formatted: '2.26 MB', icon: 'database' },
    { label: '/fonts/ (Tipografías)', formatted: '122.5 KB', icon: 'type' }
  ];

  const modulesList = [
    { name: 'WeddingCraft Studio & Motor Gráfico', description: 'Editor visual de invitaciones y motor Canvas', size: '1.42 MB', percentage: 19.7, color: 'bg-pink-500', icon: LayoutTemplate },
    { name: 'Panel de Control & Gestión (Dashboard)', description: 'Cronograma protocolar, presupuesto y tareas', size: '1.25 MB', percentage: 17.3, color: 'bg-purple-500', icon: Calendar },
    { name: 'Diseñador de Planos & Generador PDF', description: 'Diseñador interactivo de mesas y exportador jsPDF', size: '0.85 MB', percentage: 11.8, color: 'bg-rose-500', icon: MapPin },
    { name: 'Backend PHP & Motor SQLite', description: 'APIs RESTful, driver PDO y persistencia local', size: '2.26 MB', percentage: 31.4, color: 'bg-blue-500', icon: Server },
    { name: 'Módulo de Invitados, Accesos & RSVP', description: 'Confirmaciones y validación de entrada QR', size: '0.05 MB', percentage: 0.7, color: 'bg-emerald-500', icon: Users },
    { name: 'Planes, Tarifario & Pasarela de Pagos', description: 'Packs de contratación y comprobantes', size: '0.08 MB', percentage: 1.1, color: 'bg-amber-500', icon: FileSpreadsheet },
    { name: 'Librerías Core & Estilos Tailwind', description: 'Framework React SPA e iconos Lucide', size: '1.29 MB', percentage: 18.0, color: 'bg-gray-600', icon: FileCode }
  ];

  const eventsDetails = weddings.map((w) => {
    const rawJson = JSON.stringify(w);
    const byteSize = new Blob([rawJson]).size;
    const kbSize = (byteSize / 1024).toFixed(2);
    return {
      id: w.id,
      coupleNames: w.coupleNames || w.settings?.coupleNames || 'Sin Nombre',
      kbSize: parseFloat(kbSize),
      formattedSize: `${kbSize} KB`,
      guestsCount: (w.guests || []).length,
      tablesCount: (w.tables || []).length,
      vendorsCount: (w.vendors || []).length,
      tasksCount: (w.tasks || []).length,
    };
  }).sort((a, b) => b.kbSize - a.kbSize);

  const totalEventsKB = eventsDetails.reduce((acc, ev) => acc + ev.kbSize, 0).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#EBEBEB] rounded-[2rem] sm:rounded-[2.5rem] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-[12px_12px_24px_#1a1a1a,-12px_-12px_24px_#333333] border border-gray-300/60 overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-gray-300/70 flex items-center justify-between bg-[#EBEBEB] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#EBEBEB] shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] text-blue-600 flex items-center justify-center shrink-0">
              <HardDrive className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-xl font-bold text-gray-900 leading-tight">
                Reporte de Espacio & Depuración Segura
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-500 font-medium">
                Auditoría de disco y gestión de cuarentena (casanovia.pe)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#EBEBEB] shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] hover:shadow-[4px_4px_8px_#c8c8c8,-4px_-4px_8px_#ffffff] active:shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center text-gray-500 hover:text-gray-900 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-4 sm:px-6 pt-3 pb-1 bg-[#EBEBEB] shrink-0">
          <div className="flex bg-[#EBEBEB] rounded-2xl p-1 gap-1 shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={() => setActiveTab('resumen')}
              className={`flex-1 min-w-[90px] py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'resumen'
                  ? 'bg-[#EBEBEB] text-blue-700 shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff]'
                  : 'text-gray-600 hover:text-gray-900 bg-transparent'
              }`}
            >
              1. Resumen
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('modulos')}
              className={`flex-1 min-w-[90px] py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'modulos'
                  ? 'bg-[#EBEBEB] text-blue-700 shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff]'
                  : 'text-gray-600 hover:text-gray-900 bg-transparent'
              }`}
            >
              2. Módulos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('eventos')}
              className={`flex-1 min-w-[90px] py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'eventos'
                  ? 'bg-[#EBEBEB] text-blue-700 shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff]'
                  : 'text-gray-600 hover:text-gray-900 bg-transparent'
              }`}
            >
              3. Eventos ({weddings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('quarentena')}
              className={`flex-1 min-w-[120px] py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'quarentena'
                  ? 'bg-rose-50 text-rose-700 shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff]'
                  : 'text-rose-600/70 hover:text-rose-700 bg-transparent'
              }`}
            >
              🛡️ Depuración Segura (Tacho)
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-gray-800">
          
          {/* TAB 1: RESUMEN DE CARPETAS & SISTEMA BASE */}
          {activeTab === 'resumen' && (
            <div className="space-y-4">
              <div className="bg-[#EBEBEB] rounded-2xl p-4 sm:p-5 shadow-[inset_4px_4px_8px_#d1d1d1,inset_-4px_-4px_8px_#ffffff] border border-blue-200/60 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                    <span className="text-xs sm:text-sm font-extrabold text-blue-900 uppercase tracking-wide">
                      ¿Cuánto ocupa el sistema limpio?
                    </span>
                  </div>
                  <span className="font-mono text-base sm:text-xl font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-xl shadow-xs">
                    ~ {coreCleanSystemMB.toFixed(2)} MB
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-gray-600 leading-relaxed">
                  El sistema base de Casanovia (React SPA + Backend PHP + SQLite) ocupa solo <strong>7.20 Megabytes</strong>, permitiendo un rendimiento óptimo.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {breakdown.map((item: any, idx: number) => {
                  const Icon = item.icon === 'layers' ? Layers : (item.icon === 'database' ? Database : FileCode);
                  return (
                    <div key={idx} className="bg-[#EBEBEB] p-4 rounded-2xl shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-xs font-bold text-gray-900 flex items-center gap-1.5">
                          <Icon className="w-4 h-4 text-blue-600" />
                          {item.label}
                        </span>
                        <span className="font-mono text-xs font-black text-blue-800">{item.formatted}</span>
                      </div>
                    </div>
                  );
                })}

                <div className="bg-[#EBEBEB] p-4 rounded-2xl shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-xs font-bold text-gray-900 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-rose-600" />
                      /uploads/ (Galería Novios)
                    </span>
                    <span className="font-mono text-xs font-black text-rose-800">
                      {uploadedImages.length > 0 ? `${uploadedImages.length} fotos subidas` : '1.0 KB'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#EBEBEB] p-3.5 rounded-2xl shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] flex items-center justify-between flex-wrap gap-2 text-xs">
                <span className="font-bold text-gray-700">Espacio Total Ocupado en Hosting:</span>
                <span className="font-mono text-sm font-black text-gray-900">{totalSubirWebMB} MB</span>
              </div>
            </div>
          )}

          {/* TAB 2: PESO POR MÓDULOS */}
          {activeTab === 'modulos' && (
            <div className="space-y-3">
              <p className="text-xs text-gray-600">Distribución del peso en disco del código compilado:</p>
              <div className="space-y-2.5">
                {modulesList.map((mod, idx) => {
                  const Icon = mod.icon;
                  return (
                    <div key={idx} className="bg-[#EBEBEB] p-3.5 rounded-2xl shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2.5 truncate">
                          <div className="w-8 h-8 rounded-xl bg-[#EBEBEB] shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4 text-gray-700" />
                          </div>
                          <div className="truncate">
                            <h4 className="font-bold text-xs text-gray-900 truncate">{mod.name}</h4>
                            <p className="text-[10px] text-gray-500 truncate">{mod.description}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-black text-gray-900 shrink-0 ml-2">{mod.size}</span>
                      </div>
                      <div className="w-full bg-gray-300/60 rounded-full h-1.5 overflow-hidden">
                        <div className={`h-full ${mod.color} rounded-full`} style={{ width: `${mod.percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: ESPACIO POR EVENTO */}
          {activeTab === 'eventos' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center flex-wrap gap-2 text-xs border-b border-gray-300/70 pb-2">
                <span className="font-bold text-gray-800">Total Eventos: <span className="text-rose-700 font-black">{weddings.length}</span></span>
                <span className="text-gray-600 font-medium">Espacio DB: <strong className="font-mono text-gray-900">{totalEventsKB} KB</strong></span>
              </div>
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {eventsDetails.map((ev, i) => (
                  <div key={ev.id} className="bg-[#EBEBEB] p-3 rounded-2xl shadow-[3px_3px_6px_#d1d1d1,-3px_-3px_6px_#ffffff] flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                        <h4 className="font-bold text-xs text-gray-900 truncate">{ev.coupleNames}</h4>
                      </div>
                      <div className="text-[10px] text-gray-500 flex flex-wrap gap-x-3 pl-7">
                        <span>👥 {ev.guestsCount} invitados</span>
                        <span>🪑 {ev.tablesCount} mesas</span>
                        <span>📋 {ev.tasksCount} tareas</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-xs font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg block">{ev.formattedSize}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: DEPURACIÓN SEGURA (TACHO) */}
          {activeTab === 'quarentena' && (
            <div className="space-y-4">
              {/* Sub-nav */}
              <div className="flex bg-[#EBEBEB] rounded-xl p-1 gap-1 shadow-[inset_2px_2px_4px_#d1d1d1,inset_-2px_-2px_4px_#ffffff]">
                <button
                  type="button"
                  onClick={() => setQuarantineSubTab('escaneo')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    quarantineSubTab === 'escaneo' ? 'bg-[#EBEBEB] text-blue-700 shadow-[2px_2px_4px_#d1d1d1,-2px_-2px_4px_#ffffff]' : 'text-gray-600'
                  }`}
                >
                  🔍 Escaneo & Candidatos
                </button>
                <button
                  type="button"
                  onClick={() => setQuarantineSubTab('historial')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    quarantineSubTab === 'historial' ? 'bg-[#EBEBEB] text-blue-700 shadow-[2px_2px_4px_#d1d1d1,-2px_-2px_4px_#ffffff]' : 'text-gray-600'
                  }`}
                >
                  📜 Historial & Rollback ({quarantineHistory.length})
                </button>
              </div>

              {actionMessage && (
                <div className={`p-3.5 rounded-2xl border flex items-center gap-3 text-xs font-bold ${actionMessage.success ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'}`}>
                  {actionMessage.success ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
                  <span>{actionMessage.message}</span>
                </div>
              )}

              {quarantineSubTab === 'escaneo' && (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-3.5 rounded-2xl border border-blue-100 flex items-start space-x-3">
                    <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs text-blue-900 leading-relaxed">
                      <p className="font-bold">Garantía de Seguridad Estricta:</p>
                      <p className="text-[11px] text-blue-800">
                        La depuración analiza todas las fuentes de datos (SQLite, JSONs, WeddingCraft). Los archivos huérfanos se trasladan a <code className="bg-white/80 px-1 py-0.5 rounded font-mono">tacho/</code> sin eliminarse. Los archivos de estado incierto nunca se mueven automáticamente.
                      </p>
                    </div>
                  </div>

                  {isLoadingQuarantine ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-3">
                      <div className="w-8 h-8 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                      <span className="text-xs text-gray-500 font-medium">Cruzando referencias en la base de datos y servidor...</span>
                    </div>
                  ) : !quarantineData ? (
                    <div className="text-center py-8">
                      <button onClick={loadQuarantineData} className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl cursor-pointer">Iniciar Análisis Seguro</button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-[#EBEBEB] p-3 rounded-2xl shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] text-center">
                          <span className="text-[10px] font-bold text-gray-500 block uppercase">Escaneados</span>
                          <span className="text-base font-black text-gray-900 font-mono">{quarantineData.stats?.total_scanned || 0}</span>
                        </div>
                        <div className="bg-[#EBEBEB] p-3 rounded-2xl shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] text-center">
                          <span className="text-[10px] font-bold text-emerald-600 block uppercase">Activos (Seguros)</span>
                          <span className="text-base font-black text-emerald-700 font-mono">{quarantineData.stats?.active_count || 0}</span>
                        </div>
                        <div className="bg-[#EBEBEB] p-3 rounded-2xl shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] text-center">
                          <span className="text-[10px] font-bold text-rose-600 block uppercase">Huérfanos</span>
                          <span className="text-base font-black text-rose-700 font-mono">{quarantineData.stats?.orphaned_count || 0}</span>
                        </div>
                        <div className="bg-[#EBEBEB] p-3 rounded-2xl shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] text-center">
                          <span className="text-[10px] font-bold text-amber-600 block uppercase">Ahorro Tacho</span>
                          <span className="text-xs font-black text-amber-700 font-mono mt-1 block">{quarantineData.stats?.orphaned_size_formatted || '0 B'}</span>
                        </div>
                      </div>

                      {/* Orphaned List */}
                      <div className="bg-[#EBEBEB] rounded-2xl p-4 shadow-[inset_3px_3px_6px_#d1d1d1,inset_-3px_-3px_6px_#ffffff] space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-xs text-gray-900 flex items-center gap-1.5">
                            <FolderArchive className="w-4 h-4 text-rose-600" />
                            Archivos Huérfanos Identificados ({quarantineData.orphaned?.length || 0})
                          </h4>
                          <button onClick={loadQuarantineData} className="text-[10px] text-blue-600 font-bold underline cursor-pointer">Actualizar Escaneo</button>
                        </div>

                        {quarantineData.orphaned?.length > 0 ? (
                          <div className="max-h-[160px] overflow-y-auto pr-1 space-y-1.5">
                            {quarantineData.orphaned.map((f: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center py-1.5 px-3 bg-[#EBEBEB] rounded-xl shadow-[2px_2px_4px_#d1d1d1,-2px_-2px_4px_#ffffff] text-[11px]">
                                <span className="font-mono text-gray-700 truncate max-w-[70%]">{f.relative_path}</span>
                                <span className="font-bold text-gray-500 shrink-0 font-mono">{f.formatted_size}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-emerald-600 font-medium italic text-center py-4">
                            ✓ No se encontraron archivos huérfanos. ¡Todo el almacenamiento está optimizado!
                          </p>
                        )}
                      </div>

                      {/* Action Button */}
                      <div className="pt-2">
                        <button
                          type="button"
                          disabled={isExecutingQuarantine || !quarantineData.orphaned || quarantineData.orphaned.length === 0}
                          onClick={handleExecuteQuarantine}
                          className={`w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            isExecutingQuarantine || !quarantineData.orphaned || quarantineData.orphaned.length === 0
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg'
                          }`}
                        >
                          {isExecutingQuarantine ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Trasladando a Cuarentena...</span>
                            </>
                          ) : (
                            <>
                              <Trash2 className="w-4 h-4" />
                              <span>Trasladar Huérfanos a Tacho (Cuarentena Segura)</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {quarantineSubTab === 'historial' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-800">Historial de Ejecuciones de Cuarentena</span>
                    <button onClick={loadQuarantineData} className="text-[10px] text-blue-600 font-bold underline cursor-pointer">Actualizar</button>
                  </div>

                  {quarantineHistory.length > 0 ? (
                    <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                      {quarantineHistory.map((h: any, idx: number) => (
                        <div key={idx} className="bg-[#EBEBEB] p-4 rounded-2xl shadow-[4px_4px_8px_#d1d1d1,-4px_-4px_8px_#ffffff] space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-xs font-bold text-blue-800">ID: {h.execution_id}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${h.status === 'RESTORED' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                              {h.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-gray-600 flex justify-between items-center">
                            <span>📅 {new Date(h.timestamp).toLocaleString()}</span>
                            <span>📦 {h.moved_files?.length || 0} archivos en tacho</span>
                          </div>
                          {h.status !== 'RESTORED' && (
                            <div className="pt-2 flex justify-end">
                              <button
                                type="button"
                                disabled={isRestoring === h.execution_id}
                                onClick={() => handleRestoreExecution(h.execution_id)}
                                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                              >
                                {isRestoring === h.execution_id ? (
                                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                )}
                                <span>Revertir / Restaurar Ejecución</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500 text-xs italic">
                      No hay ejecuciones de depuración registradas en el historial.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-gray-300/70 bg-[#EBEBEB] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            Cerrar Reporte
          </button>
        </div>

      </div>
    </div>
  );
};
