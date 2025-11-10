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
      columnOrders: {}, // { tableId: [columnIds] }
      savedViews: [], // Array of saved view objects
      currentView: null, // Current active view

      // Actions
      setActiveTab: (tab) => set({ activeTab: tab }),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setAgentSidebarOpen: (open) => set({ agentSidebarOpen: open }),

      toggleAgentSidebar: () => set((state) => ({ agentSidebarOpen: !state.agentSidebarOpen })),

      setColumnOrder: (tableId, order) => {
        set((state) => ({
          columnOrders: {
            ...state.columnOrders,
            [tableId]: order
          }
        }))
      },

      // Saved views management
      saveView: (name, config) => {
        const newView = {
          id: `view_${Date.now()}`,
          name,
          config,
          createdAt: new Date().toISOString()
        }
        set((state) => ({
          savedViews: [...state.savedViews, newView],
          currentView: newView
        }))
        return newView
      },

      loadView: (viewId) => {
        const view = get().savedViews.find(v => v.id === viewId)
        if (view) {
          set({ currentView: view })
          return view
        }
        return null
      },

      deleteView: (viewId) => {
        set((state) => {
          const newViews = state.savedViews.filter(v => v.id !== viewId)
          const newCurrentView = state.currentView?.id === viewId ? null : state.currentView
          return {
            savedViews: newViews,
            currentView: newCurrentView
          }
        })
      },

      reset: () => set({
        activeTab: 'dashboard',
        sidebarOpen: true,
        agentSidebarOpen: true,
        columnOrders: {},
        savedViews: [],
        currentView: null
      })
    }),
    {
      name: 'ui-store'
    }
  )
)

