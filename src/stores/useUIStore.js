// UI Store - Zustand store for UI state management
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * UI Store
 * Manages active tab, sidebar state, and other UI preferences
 * Persists to localStorage
 */
export const useUIStore = create(
  persist(
    (set) => ({
      // State
      activeTab: 'dashboard',
      sidebarOpen: true,
      agentSidebarOpen: true,

      // Actions
      setActiveTab: (tab) => set({ activeTab: tab }),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setAgentSidebarOpen: (open) => set({ agentSidebarOpen: open }),

      toggleAgentSidebar: () => set((state) => ({ agentSidebarOpen: !state.agentSidebarOpen })),

      reset: () => set({
        activeTab: 'dashboard',
        sidebarOpen: true,
        agentSidebarOpen: true
      })
    }),
    {
      name: 'ui-store'
    }
  )
)

