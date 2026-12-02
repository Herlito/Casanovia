import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  LayoutTemplate,
  Layers,
  Type,
  Shapes,
  Frame,
  Image as ImageIcon,
  Sparkles,
  Clock,
  Music,
  UserCheck,
  MapPin,
  CalendarHeart,
  Wand2,
  Flower2,
  Search,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Loader2
} from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import { LeftToolCategory } from './ToolsPanel';
import { getPanelUiState, setPanelUiState } from '../lib/panelStateCache';

const LazyToolsPanel = React.lazy(() =>
  import('./ToolsPanel').then((m) => ({ default: m.ToolsPanel }))
);
const LazyTemplatesPanel = React.lazy(() =>
  import('./TemplatesPanel').then((m) => ({ default: m.TemplatesPanel }))
);
const LazyLayersPanel = React.lazy(() =>
  import('./LayersPanel').then((m) => ({ default: m.LayersPanel }))
);
const LazyAnimationPanel = React.lazy(() =>
  import('./AnimationPanel').then((m) => ({ default: m.AnimationPanel }))
);

interface ToolRailItem {
  id: LeftToolCategory;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ReactNode;
  searchable?: boolean;
}

interface ToolRailGroup {
  id: string;
  title: string;
  items: ToolRailItem[];
}

const TOOL_GROUPS: ToolRailGroup[] = [
  {
    id: 'design',
    title: 'Diseño',
    items: [
      {
        id: 'templates',
        label: 'Plantillas',
        shortLabel: 'Plantillas',
        description: 'Explora, aplica, importa o exporta plantillas de invitación',
        icon: <LayoutTemplate className="w-[18px] h-[18px]" />,
        searchable: true
      },
      {
        id: 'layers',
        label: 'Capas',
        shortLabel: 'Capas',
        description: 'Administra orden Z, visibilidad y bloqueo de cada elemento',
        icon: <Layers className="w-[18px] h-[18px]" />,
        searchable: true
      }
    ]
  },
  {
    id: 'elements',
    title: 'Elementos',
    items: [
      {
        id: 'text',
        label: 'Texto',
        shortLabel: 'Texto',
        description: 'Agrega títulos, subtítulos y tipografías del catálogo',
        icon: <Type className="w-[18px] h-[18px]" />,
        searchable: true
      },
      {
        id: 'shapes',
        label: 'Formas',
        shortLabel: 'Formas',
        description: 'Rectángulos, círculos, óvalos y líneas vectoriales',
        icon: <Shapes className="w-[18px] h-[18px]" />,
        searchable: true
      },
      {
        id: 'containers',
        label: 'Formas contenedor',
        shortLabel: 'Marcos',
        description: 'Contenedores con máscara para insertar fotografías',
        icon: <Frame className="w-[18px] h-[18px]" />,
        searchable: true
      },
      {
        id: 'image',
        label: 'Imagen',
        shortLabel: 'Imagen',
        description: 'Sube imágenes o reutiliza fotos ya insertadas',
        icon: <ImageIcon className="w-[18px] h-[18px]" />
      },
      {
        id: 'object',
        label: 'Objeto',
        shortLabel: 'Objeto',
        description: 'Gráficos vectoriales SVG editables en color y trazo',
        icon: <Sparkles className="w-[18px] h-[18px]" />
      }
    ]
  },
  {
    id: 'interactivity',
    title: 'Interactividad',
    items: [
      {
        id: 'countdown',
        label: 'Cuenta regresiva',
        shortLabel: 'Reloj',
        description: 'Contador dinámico hacia la fecha de la boda',
        icon: <Clock className="w-[18px] h-[18px]" />
      },
      {
        id: 'audio',
        label: 'Audio',
        shortLabel: 'Audio',
        description: 'Reproductor de música de fondo para la invitación',
        icon: <Music className="w-[18px] h-[18px]" />
      },
      {
        id: 'rsvp',
        label: 'Confirmación / RSVP',
        shortLabel: 'RSVP',
        description: 'Botón interactivo de confirmación de asistencia',
        icon: <UserCheck className="w-[18px] h-[18px]" />
      },
      {
        id: 'location',
        label: 'Ubicación',
        shortLabel: 'Mapa',
        description: 'Acceso directo a Google Maps o Waze de la recepción',
        icon: <MapPin className="w-[18px] h-[18px]" />
      },
      {
        id: 'event-details',
        label: 'Detalles del evento',
        shortLabel: 'Evento',
        description: 'Tarjetas y textos vinculados con los datos de la boda',
        icon: <CalendarHeart className="w-[18px] h-[18px]" />,
        searchable: true
      }
    ]
  },
  {
    id: 'effects',
    title: 'Efectos',
    items: [
      {
        id: 'animations',
        label: 'Animaciones',
        shortLabel: 'Animar',
        description: 'Animaciones de entrada, continuas y efectos especiales',
        icon: <Wand2 className="w-[18px] h-[18px]" />
      },
      {
        id: 'petals',
        label: 'Pétalos cayendo',
        shortLabel: 'Pétalos',
        description: 'Capa animada de pétalos configurables sobre el diseño',
        icon: <Flower2 className="w-[18px] h-[18px]" />
      }
    ]
  }
];

const ALL_ITEMS = TOOL_GROUPS.flatMap((g) => g.items);

export const LeftSidebar: React.FC = () => {
  const leftSidebarCollapsed = useEditorStore((state) => state.leftSidebarCollapsed);
  const setLeftSidebarCollapsed = useEditorStore((state) => state.setLeftSidebarCollapsed);

  const [activeCategory, setActiveCategory] = useState<LeftToolCategory>('text');
  const [railExpanded, setRailExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const drawerScrollRef = useRef<HTMLDivElement>(null);

  const activeMeta = ALL_ITEMS.find((item) => item.id === activeCategory) || ALL_ITEMS[0];
  const isDrawerOpen = !leftSidebarCollapsed;
  const drawerCacheKey = `left:${activeCategory}`;

  useEffect(() => {
    if (!isDrawerOpen) return;
    const saved = getPanelUiState(drawerCacheKey);
    setSearchQuery(saved.searchQuery || '');
    if (drawerScrollRef.current) {
      drawerScrollRef.current.scrollTop = typeof saved.scrollTop === 'number' ? saved.scrollTop : 0;
    }
  }, [drawerCacheKey, isDrawerOpen]);

  const handleSearchChange = (next: string) => {
    setSearchQuery(next);
    setPanelUiState(drawerCacheKey, { searchQuery: next });
  };

  const handleSelectRailItem = (item: ToolRailItem) => {
    if (activeCategory === item.id && !leftSidebarCollapsed) {
      setLeftSidebarCollapsed(true);
      return;
    }

    setActiveCategory(item.id);
    if (leftSidebarCollapsed) {
      setLeftSidebarCollapsed(false);
    }
  };

  return (
    <aside className="hidden md:flex h-full shrink-0 select-none">
      {/* ZONA B: Barra lateral principal izquierda (Rail permanente) */}
      <nav
        aria-label="Herramientas principales"
        className={`h-full bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-200 shrink-0 ${
          railExpanded ? 'w-[84px]' : 'w-[58px]'
        }`}
      >
        <div className="flex-1 overflow-y-auto wc-thin-scroll py-2 px-1.5 space-y-2.5">
          {TOOL_GROUPS.map((group, groupIdx) => (
            <div
              key={group.id}
              className={groupIdx > 0 ? 'pt-2 border-t border-slate-100' : ''}
            >
              {railExpanded && (
                <div className="px-1 pb-1 text-[9px] font-bold uppercase tracking-wider text-slate-400 text-center truncate">
                  {group.title}
                </div>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = activeCategory === item.id && !leftSidebarCollapsed;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectRailItem(item)}
                      title={!railExpanded ? `${item.label} — ${item.description}` : item.label}
                      aria-label={item.label}
                      aria-pressed={isActive}
                      className={`w-full flex flex-col items-center justify-center rounded-xl transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2534]/50 ${
                        railExpanded ? 'py-2 px-1 gap-1' : 'py-2.5 px-1'
                      } ${
                        isActive
                          ? 'wc-rail-active bg-[#F5EFF1] text-[#6A2534] font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      {railExpanded && (
                        <span className="text-[10px] leading-tight text-center truncate max-w-full px-0.5">
                          {item.shortLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="p-1.5 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={() => setRailExpanded((prev) => !prev)}
            className="w-full py-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center gap-1 transition-colors cursor-pointer"
            title={railExpanded ? 'Contraer etiquetas de barra' : 'Expandir etiquetas de barra'}
          >
            {railExpanded ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>
        </div>
      </nav>

      {/* ZONA C: Panel secundario de herramientas (desmontado cuando está oculto para liberar memoria) */}
      {isDrawerOpen && (
        <div className="h-full w-[276px] bg-white border-r border-slate-200 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-start justify-between gap-2 shrink-0 bg-white">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 truncate">{activeMeta.label}</h2>
              <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                {activeMeta.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLeftSidebarCollapsed(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              title="Ocultar panel de herramientas"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {activeMeta.searchable && (
            <div className="px-3 pt-2.5 pb-2 border-b border-slate-100 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={`Buscar en ${activeMeta.label.toLowerCase()}...`}
                  className="w-full h-8 pl-8 pr-7 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#6A2534]/50 outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title="Limpiar búsqueda"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div
            ref={drawerScrollRef}
            onScroll={(e) => setPanelUiState(drawerCacheKey, { scrollTop: e.currentTarget.scrollTop })}
            className="flex-1 overflow-y-auto wc-thin-scroll"
          >
            <Suspense
              fallback={
                <div className="h-full flex items-center justify-center p-6 text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              }
            >
              {activeCategory === 'templates' ? (
                <LazyTemplatesPanel searchQuery={searchQuery} cacheKey="left:templates" />
              ) : activeCategory === 'layers' ? (
                <LazyLayersPanel isMobile searchQuery={searchQuery} />
              ) : activeCategory === 'animations' ? (
                <div className="wc-animations h-full">
                  <LazyAnimationPanel />
                </div>
              ) : (
                <div className="p-3">
                  <LazyToolsPanel
                    activeCategory={activeCategory}
                    searchQuery={searchQuery}
                    onSelectSelectTool={() => {
                      setActiveCategory('select');
                      setLeftSidebarCollapsed(true);
                    }}
                  />
                </div>
              )}
            </Suspense>
          </div>
        </div>
      )}
    </aside>
  );
};
