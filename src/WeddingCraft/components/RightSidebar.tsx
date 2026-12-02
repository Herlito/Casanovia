import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  Library,
  LayoutTemplate,
  Wand2,
  Settings2,
  Palette,
  Layers,
  ChevronRight,
  ChevronLeft,
  Loader2
} from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import { getPanelUiState, setPanelUiState } from '../lib/panelStateCache';

const LazyPropertiesPanel = React.lazy(() =>
  import('./PropertiesPanel').then((m) => ({ default: m.PropertiesPanel }))
);
const LazyAnimationPanel = React.lazy(() =>
  import('./AnimationPanel').then((m) => ({ default: m.AnimationPanel }))
);
const LazyThemeSelector = React.lazy(() =>
  import('./ThemeSelector').then((m) => ({ default: m.ThemeSelector }))
);
const LazyLayersPanel = React.lazy(() =>
  import('./LayersPanel').then((m) => ({ default: m.LayersPanel }))
);
const LazyTemplatesPanel = React.lazy(() =>
  import('./TemplatesPanel').then((m) => ({ default: m.TemplatesPanel }))
);
const LazyLibraryPanel = React.lazy(() =>
  import('./LibraryPanel').then((m) => ({ default: m.LibraryPanel }))
);

export type RightInspectorTab =
  | 'properties'
  | 'animations'
  | 'themes'
  | 'layers'
  | 'templates'
  | 'library';

interface RightSidebarProps {
  isMobile?: boolean;
  activeTab?: RightInspectorTab;
  onTabChange?: (tab: RightInspectorTab) => void;
}

const INSPECTOR_TABS: {
  id: RightInspectorTab;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}[] = [
  { id: 'properties', label: 'Propiedades', shortLabel: 'Props', icon: <Settings2 className="w-3.5 h-3.5" /> },
  { id: 'animations', label: 'Animar', shortLabel: 'Animar', icon: <Wand2 className="w-3.5 h-3.5" /> },
  { id: 'themes', label: 'Estilos', shortLabel: 'Estilos', icon: <Palette className="w-3.5 h-3.5" /> },
  { id: 'layers', label: 'Capas', shortLabel: 'Capas', icon: <Layers className="w-3.5 h-3.5" /> },
  { id: 'templates', label: 'Plantillas', shortLabel: 'Plant.', icon: <LayoutTemplate className="w-3.5 h-3.5" /> },
  { id: 'library', label: 'Librería', shortLabel: 'Librería', icon: <Library className="w-3.5 h-3.5" /> }
];

const PanelFallback = () => (
  <div className="h-full flex items-center justify-center p-6 text-slate-400">
    <Loader2 className="w-4 h-4 animate-spin" />
  </div>
);

export const RightSidebar: React.FC<RightSidebarProps> = ({
  isMobile,
  activeTab: controlledTab,
  onTabChange
}) => {
  const [internalTab, setInternalTab] = useState<RightInspectorTab>('properties');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: RightInspectorTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  const rightSidebarCollapsed = useEditorStore((state) => state.rightSidebarCollapsed);
  const setRightSidebarCollapsed = useEditorStore((state) => state.setRightSidebarCollapsed);
  const isCollapsedDesktop = !isMobile && rightSidebarCollapsed;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const panelCacheKey = `right:${activeTab}`;

  // Restore scroll position when switching tabs or re-expanding inspector
  useEffect(() => {
    if (isCollapsedDesktop) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const saved = getPanelUiState(panelCacheKey);
    container.scrollTop = typeof saved.scrollTop === 'number' ? saved.scrollTop : 0;
  }, [panelCacheKey, isCollapsedDesktop]);

  const renderActivePanel = () => {
    switch (activeTab) {
      case 'properties':
        return <LazyPropertiesPanel />;
      case 'animations':
        return (
          <div className="wc-animations h-full">
            <LazyAnimationPanel />
          </div>
        );
      case 'themes':
        return <LazyThemeSelector />;
      case 'layers':
        return <LazyLayersPanel isMobile />;
      case 'templates':
        return <LazyTemplatesPanel cacheKey="right:templates" />;
      case 'library':
        return <LazyLibraryPanel />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full shrink-0">
      {/* Narrow expand strip when desktop inspector is collapsed */}
      {isCollapsedDesktop && (
        <div className="hidden md:flex flex-col h-full items-center py-3 px-1.5 bg-white border-l border-slate-200 w-[44px] shrink-0">
          <button
            type="button"
            onClick={() => setRightSidebarCollapsed(false)}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 hover:text-slate-900 transition-colors flex flex-col items-center gap-2 cursor-pointer"
            title="Expandir inspector de propiedades"
          >
            <ChevronLeft className="w-4 h-4" />
            <Settings2 className="w-4 h-4 text-[#6A2534]" />
            <span className="text-[9px] font-bold text-slate-500 [writing-mode:vertical-rl] tracking-wider">
              INSPECTOR
            </span>
          </button>
        </div>
      )}

      {/* Controlled unmounting: inactive tabs and collapsed inspector are unmounted to free RAM/DOM */}
      {!isCollapsedDesktop && (
        <aside
          aria-label="Panel derecho de propiedades"
          className={`flex flex-col h-full wc-right-sidebar overflow-hidden bg-white ${
            isMobile ? 'w-full' : 'w-80 border-l border-slate-200'
          }`}
        >
          {/* 6 Inspector Tabs Header */}
          <div className="border-b border-slate-200 bg-slate-50/70 shrink-0 px-1.5 pt-1.5 pb-1 flex items-center gap-1">
            <div className="flex-1 grid grid-cols-6 gap-0.5">
              {INSPECTOR_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    title={tab.label}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#6A2534] border border-slate-200 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-white/60 border border-transparent'
                    }`}
                  >
                    {tab.icon}
                    <span className="truncate max-w-full leading-none">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {!isMobile && (
              <button
                type="button"
                onClick={() => setRightSidebarCollapsed(true)}
                className="p-1.5 hover:bg-slate-200/60 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shrink-0"
                title="Ocultar inspector para ampliar el lienzo"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Active Tab Content (lazy-loaded + scroll state preserved across tab switches) */}
          <div
            ref={scrollContainerRef}
            onScroll={(e) => setPanelUiState(panelCacheKey, { scrollTop: e.currentTarget.scrollTop })}
            className="flex-1 overflow-y-auto wc-thin-scroll relative bg-white"
          >
            <Suspense fallback={<PanelFallback />}>
              {renderActivePanel()}
            </Suspense>
          </div>
        </aside>
      )}
    </div>
  );
};
