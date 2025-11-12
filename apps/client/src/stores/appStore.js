import { create } from 'zustand'

/**
 * Main application store
 */
export const useAppStore = create((set) => ({
  // Active tab in the center panel
  activeTab: 'modules',
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  // Left panel state
  leftPanelCollapsed: false,
  toggleLeftPanel: () => set((state) => ({ leftPanelCollapsed: !state.leftPanelCollapsed })),
  
  // Right panel state
  rightPanelCollapsed: false,
  toggleRightPanel: () => set((state) => ({ rightPanelCollapsed: !state.rightPanelCollapsed })),
  
  // Module suggestions from agent
  moduleSuggestions: {},
  setModuleSuggestions: (suggestions) => set({ moduleSuggestions: suggestions }),
  clearModuleSuggestions: () => set({ moduleSuggestions: {} }),
  
  // Selected module for focused view
  selectedModule: null,
  setSelectedModule: (moduleId) => set({ selectedModule: moduleId }),
}))

