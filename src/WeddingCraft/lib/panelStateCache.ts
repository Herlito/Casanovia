/**
 * Lightweight in-memory state cache preserving panel scroll positions,
 * filters, and sub-tab selections across controlled unmounting of inactive panels.
 */

export interface CachedPanelUiState {
  scrollTop?: number;
  searchQuery?: string;
  activeSubTab?: string;
  expandedSections?: Record<string, boolean>;
}

const panelStateMap = new Map<string, CachedPanelUiState>();

export function getPanelUiState(panelKey: string): CachedPanelUiState {
  return panelStateMap.get(panelKey) || {};
}

export function setPanelUiState(panelKey: string, partial: CachedPanelUiState): void {
  const prev = panelStateMap.get(panelKey) || {};
  panelStateMap.set(panelKey, { ...prev, ...partial });
}

export function clearAllPanelUiState(): void {
  panelStateMap.clear();
}
