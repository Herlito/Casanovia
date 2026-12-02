import React, { useEffect, useState } from 'react';
import { Toolbar } from './Toolbar';
import { LeftSidebar } from './LeftSidebar';
import { FooterControls } from './FooterControls';
import { RightSidebar, RightInspectorTab } from './RightSidebar';
import { MobileNavigation } from './MobileNavigation';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { CanvasStage } from './CanvasStage';
import { useEditorStore } from '../store/useEditorStore';
import { set } from 'idb-keyval';
import { fetchPublishedDesignFromHosting } from '../../services/hostingStorage';
import { EventDataAdapter } from '../adapter/EventDataAdapter';
import { WeddingDesignDocument } from '../types';
import { X } from 'lucide-react';
import { exportToHTML } from '../lib/exportHTML';
import { SaveTemplateModal } from './SaveTemplateModal';
import { FloatingPropertiesToolbar } from './FloatingPropertiesToolbar';
import { createDefaultWebInvitationDocument, reflowCanvasElements } from '../lib/defaultWebTemplate';
import { RESTORED_MASTER_TEMPLATES } from '../data/masterTemplates';
import { isValidDraftDocument } from '../lib/canvasElementUtils';
import { WeddingCraftErrorBoundary } from './WeddingCraftErrorBoundary';
import { normalizeToCanonicalSlug } from '../../hooks/useSyncedInvitationDesign';
import { clearEditorImageCache } from '../lib/imageMemoryManager';
import {
  getInitialTemplateSummaries,
  releaseTemplateDocsFromMemory,
  releaseTemplateThumbnailsFromMemory
} from '../lib/templateStorageLazy';
import { clearAllPanelUiState } from '../lib/panelStateCache';

interface WeddingCraftEditorProps {
  externalAPI: any;
  onClose: () => void;
  initialDocument?: WeddingDesignDocument;
}

export const WeddingCraftEditor: React.FC<WeddingCraftEditorProps> = ({ externalAPI, onClose, initialDocument }) => {
  const setEventData = useEditorStore((state) => state.setEventData);
  const initializeDocument = useEditorStore((state) => state.initializeDocument);
  const isPreviewModalOpen = useEditorStore((state) => state.isPreviewModalOpen);
  const setRightSidebarCollapsed = useEditorStore((state) => state.setRightSidebarCollapsed);
  const activeEventId = useEditorStore((state) => state.eventData?.eventId);

  useKeyboardShortcuts();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRightTab, setActiveRightTab] = useState<RightInspectorTab>('properties');

  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalStyle;
      // Free transient display image proxies & panel caches when exiting WeddingCraft Design
      clearEditorImageCache();
      releaseTemplateThumbnailsFromMemory();
      releaseTemplateDocsFromMemory();
      clearAllPanelUiState();
    };
  }, []);

  const externalAPIRef = React.useRef(externalAPI);
  externalAPIRef.current = externalAPI;
  const initialDocumentRef = React.useRef(initialDocument);
  initialDocumentRef.current = initialDocument;

  // Background update for event data when externalAPI changes without reinitializing the canvas document
  useEffect(() => {
    if (!isLoading && externalAPI) {
      const adapter = new EventDataAdapter(externalAPI);
      adapter.getCurrentEvent().then((eventData) => {
        if (eventData) {
          setEventData(eventData);
        }
      }).catch(() => {});
    }
  }, [externalAPI, isLoading, setEventData]);

  useEffect(() => {
    let isCancelled = false;

    const init = async () => {
      try {
        setIsLoading(true);
        // 1. Adapter initialization
        const adapter = new EventDataAdapter(externalAPIRef.current);
        const eventData = await adapter.getCurrentEvent();

        if (isCancelled) return;

        // 2. Set Read-Only Parent Data
        setEventData(eventData);

        // 3. Init local document - Load if document is empty OR belongs to a different event
        const currentDoc = useEditorStore.getState().document;
        const hasElements = currentDoc?.pages?.[0]?.elements?.length > 0;
        const isDifferentEvent = currentDoc?.parentEventId && currentDoc.parentEventId !== eventData.eventId;

        if (!hasElements || isDifferentEvent) {
          if (initialDocumentRef.current) {
            initializeDocument(initialDocumentRef.current);
          } else {
            // Lazy initialization: load ONLY lightweight template metadata summaries at startup.
            // Full template documents and thumbnails load on demand when the Templates panel opens.
            getInitialTemplateSummaries().then((summaries) => {
              if (!isCancelled && summaries.length > 0) {
                useEditorStore.setState((prev) =>
                  prev.templates.length === 0 ? { templates: summaries } : prev
                );
              }
            }).catch(() => {});

            const loadOfficialWeddingTemplate = () => {
              const matchingMaster = RESTORED_MASTER_TEMPLATES.find(
                m => m.document?.parentEventId === eventData.eventId ||
                     (eventData.coupleNames && m.name.toLowerCase().includes(eventData.coupleNames[0]?.toLowerCase() || ''))
              );
              if (matchingMaster?.document && isValidDraftDocument(matchingMaster.document)) {
                initializeDocument(matchingMaster.document);
                return;
              }

              const defaultDoc = createDefaultWebInvitationDocument({
                eventId: eventData.eventId,
                coupleNames: eventData.coupleNames,
                eventDate: eventData.eventDate,
                venueName: eventData.venueName,
                venueAddress: eventData.venueAddress,
                romanticQuote: eventData.romanticQuote,
              });
              initializeDocument(defaultDoc);
            };

            let remoteDesign: any = null;
            try {
              const canonicalSlug = normalizeToCanonicalSlug(eventData.eventId);
              remoteDesign = await fetchPublishedDesignFromHosting(canonicalSlug);
            } catch {
              console.info('[WeddingCraft] No remote design found on hosting, falling back to official template.');
            }

            if (remoteDesign && isValidDraftDocument(remoteDesign)) {
              if (remoteDesign.canvas) {
                if (remoteDesign.canvas.backgroundColor === '#FAF8F5') {
                  remoteDesign.canvas.backgroundColor = '#EBEBEB';
                }
                if (remoteDesign.canvas.width === 375) {
                  remoteDesign.canvas.width = 720;
                  if (remoteDesign.pages?.[0]?.elements) {
                    remoteDesign.pages[0].elements = reflowCanvasElements(remoteDesign.pages[0].elements, 720, 375);
                  }
                }
              }
              initializeDocument(remoteDesign);
            } else {
              loadOfficialWeddingTemplate();
            }
          }
        }

        if (isCancelled) return;
        setIsLoading(false);
      } catch (err: any) {
        if (!isCancelled) {
          setError(err.message || 'Error inicializando el editor visual.');
          setIsLoading(false);
        }
      }
    };

    init();

    return () => {
      isCancelled = true;
    };
  }, []);

  const handleRequestClose = () => {
    const state = useEditorStore.getState();

    if (state.hasUnsavedChanges()) {
      const shouldSave = window.confirm(
        "Hay cambios sin guardar en tu diseño.\n\n¿Deseas guardarlos antes de salir?\n\n• Aceptar: Guardar y Salir\n• Cancelar: Salir sin guardar"
      );
      if (shouldSave) {
        if (state.currentTemplateId && state.currentTemplateName) {
          state.directSaveCurrentTemplate().then(() => onClose());
        } else if (state.eventData?.eventId) {
          state.publishDesign().then(() => onClose());
        } else {
          state.openSaveModal('save_as');
          return;
        }
        return;
      }
    }

    const currentElements = state.document?.pages?.[0]?.elements;
    if (state.eventData?.eventId && currentElements && currentElements.length > 0 && isValidDraftDocument(state.document)) {
      const eventId = state.eventData.eventId;
      const draftKey = `wedding_design_draft_${eventId}`;
      set(draftKey, state.document).catch(() => {});
    }
    onClose();
  };

  const openInspectorTab = (tab: RightInspectorTab) => {
    setActiveRightTab(tab);
    setRightSidebarCollapsed(false);
  };

  if (isLoading) {
    return (
      <div
        data-wc-theme="casanovia-studio"
        className="fixed inset-0 z-[9999] wc-editor-root bg-[#F3F5F8] flex flex-col items-center justify-center"
      >
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-200 border-t-[#6A2534] mb-4"></div>
        <p className="text-slate-600 font-semibold text-sm">Inicializando WeddingCraft Design...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        data-wc-theme="casanovia-studio"
        className="fixed inset-0 z-[9999] wc-editor-root bg-[#F3F5F8] flex flex-col items-center justify-center p-8 text-center"
      >
        <p className="text-rose-600 font-bold mb-2">Error de Integración</p>
        <p className="text-slate-600 text-sm max-w-md">{error}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
        >
          Cerrar Editor
        </button>
      </div>
    );
  }

  return (
    <div
      data-wc-theme="casanovia-studio"
      className="fixed inset-0 z-[9999] bg-[#F3F5F8] flex flex-col wc-editor-root font-sans text-slate-900"
    >
      {/* ZONA A: Barra superior global */}
      <Toolbar onClose={handleRequestClose} />

      {/* Cuerpo principal: Zonas B+C (Izquierda), D (Centro + Barras Contextuales), E (Derecha) */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        <LeftSidebar />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <WeddingCraftErrorBoundary eventId={activeEventId}>
            <FloatingPropertiesToolbar
              onOpenProperties={() => openInspectorTab('properties')}
              onOpenAnimations={() => openInspectorTab('animations')}
            />
            <CanvasStage onOpenProperties={() => openInspectorTab('properties')} />
            <FooterControls />
          </WeddingCraftErrorBoundary>
        </div>

        <div className="hidden md:flex h-full shrink-0">
          <RightSidebar
            activeTab={activeRightTab}
            onTabChange={setActiveRightTab}
          />
        </div>
      </div>

      <MobileNavigation />
      <SaveTemplateModal />

      {/* Preview Modal */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-[10000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 md:p-8">
          <div className="bg-white rounded-2xl shadow-2xl w-full h-full max-w-md md:max-w-4xl flex flex-col overflow-hidden relative border border-slate-200">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
              <h3 className="font-bold text-slate-900 text-sm">Previsualización de Invitación</h3>
              <button
                type="button"
                onClick={() => useEditorStore.getState().setPreviewModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="flex-1 bg-slate-100 flex items-center justify-center relative overflow-hidden">
              <iframe
                srcDoc={exportToHTML(useEditorStore.getState().document, useEditorStore.getState().eventData)}
                className="w-full h-full border-none"
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
