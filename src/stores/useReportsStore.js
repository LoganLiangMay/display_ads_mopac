// Reports Store - Zustand store for report state management
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Reports Store
 * Manages generated reports, especially agent-generated ones
 */
export const useReportsStore = create(
  persist(
    (set, get) => ({
      // State
      currentReport: null,
      reportHistory: [],

      // Actions
      setCurrentReport: (report) => {
        set({ currentReport: report })
        // Add to history
        const history = [report, ...get().reportHistory].slice(0, 10) // Keep last 10
        set({ reportHistory: history })
      },

      clearCurrentReport: () => set({ currentReport: null }),

      reset: () => set({
        currentReport: null,
        reportHistory: []
      })
    }),
    {
      name: 'reports-store',
      partialize: (state) => ({
        reportHistory: state.reportHistory
        // Don't persist currentReport (it's temporary)
      })
    }
  )
)

