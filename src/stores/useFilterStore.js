// Filter Store - Zustand store for filter state management
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Filter Store
 * Manages filters (date range, status, sort), persists (except search)
 * Search term is NOT persisted (cleared on page reload)
 */
export const useFilterStore = create(
  persist(
    (set) => ({
      // State
      dateRange: {
        startDate: null,
        endDate: null
      },
      status: 'all', // 'all', 'active', 'paused', 'ended'
      sortBy: 'spend', // 'spend', 'name', 'roas', 'ctr'
      sortOrder: 'desc', // 'asc', 'desc'
      searchTerm: '', // NOT persisted

      // Actions
      setDateRange: (startDate, endDate) => set({ dateRange: { startDate, endDate } }),

      setStatus: (status) => set({ status }),

      setSortBy: (sortBy) => set({ sortBy }),

      setSortOrder: (sortOrder) => set({ sortOrder }),

      setSearchTerm: (searchTerm) => set({ searchTerm }),

      resetFilters: () => set({
        dateRange: { startDate: null, endDate: null },
        status: 'all',
        sortBy: 'spend',
        sortOrder: 'desc',
        searchTerm: '' // Clear search on reset
      }),

      reset: () => set({
        dateRange: { startDate: null, endDate: null },
        status: 'all',
        sortBy: 'spend',
        sortOrder: 'desc',
        searchTerm: ''
      })
    }),
    {
      name: 'filter-store',
      partialize: (state) => ({
        dateRange: state.dateRange,
        status: state.status,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder
        // searchTerm is NOT persisted
      })
    }
  )
)

