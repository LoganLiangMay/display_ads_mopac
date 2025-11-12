// Logs Store - Zustand store for activity logs state management
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Logs Store
 * Manages activity logs, filtering, and undo functionality
 */
export const useLogsStore = create(
  persist(
    (set, get) => ({
      // State
      logs: [],
      loading: false,
      error: null,
      filters: {
        actor: 'all', // 'all', 'agent', 'user', 'system'
        action: 'all', // 'all', 'campaign_paused', 'budget_changed', etc.
        startDate: null,
        endDate: null,
        searchTerm: ''
      },
      readLogIds: [], // Track which logs have been read

      // Actions
      setLogs: (logs) => set({ logs }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),

      /**
       * Fetch logs from API
       */
      fetchLogs: async (apiCall) => {
        set({ loading: true, error: null })
        try {
          const response = await apiCall()
          const fetchedLogs = response.logs || []
          set({ logs: fetchedLogs })
        } catch (err) {
          set({ error: err })
        } finally {
          set({ loading: false })
        }
      },

      /**
       * Set filters
       */
      setFilters: (filters) => {
        set((state) => ({
          filters: { ...state.filters, ...filters }
        }))
      },

      /**
       * Clear all filters
       */
      clearFilters: () => {
        set({
          filters: {
            actor: 'all',
            action: 'all',
            startDate: null,
            endDate: null,
            searchTerm: ''
          }
        })
      },

      /**
       * Filter logs based on current filters
       */
      getFilteredLogs: () => {
        const { logs, filters } = get()
        let filtered = [...logs]

        // Filter by actor
        if (filters.actor !== 'all') {
          filtered = filtered.filter(log => log.actor === filters.actor)
        }

        // Filter by action
        if (filters.action !== 'all') {
          filtered = filtered.filter(log => log.action === filters.action)
        }

        // Filter by date range
        if (filters.startDate) {
          filtered = filtered.filter(log => new Date(log.timestamp) >= new Date(filters.startDate))
        }
        if (filters.endDate) {
          filtered = filtered.filter(log => new Date(log.timestamp) <= new Date(filters.endDate))
        }

        // Filter by search term
        if (filters.searchTerm) {
          const searchLower = filters.searchTerm.toLowerCase()
          filtered = filtered.filter(log => {
            const subjectName = log.subject?.name?.toLowerCase() || ''
            const reasoning = log.reasoning?.why?.toLowerCase() || ''
            const action = log.action?.toLowerCase() || ''
            return subjectName.includes(searchLower) || 
                   reasoning.includes(searchLower) || 
                   action.includes(searchLower)
          })
        }

        // Sort by timestamp (newest first)
        return filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      },

      /**
       * Mark log as read
       */
      markAsRead: (logId) => {
        set((state) => ({
          readLogIds: [...new Set([...state.readLogIds, logId])]
        }))
      },

      /**
       * Mark all logs as read
       */
      markAllAsRead: () => {
        const { logs } = get()
        const allIds = logs.map(log => log.id)
        set({ readLogIds: allIds })
      },

      /**
       * Undo a log action
       */
      undoAction: async (logId, apiCall) => {
        try {
          await apiCall()
          // Mark as undone
          set((state) => ({
            logs: state.logs.map(log =>
              log.id === logId
                ? { ...log, undoneAt: new Date().toISOString(), undoneBy: 'user' }
                : log
            )
          }))
        } catch (err) {
          throw err
        }
      },

      reset: () => set({
        logs: [],
        loading: false,
        error: null,
        filters: {
          actor: 'all',
          action: 'all',
          startDate: null,
          endDate: null,
          searchTerm: ''
        },
        readLogIds: []
      })
    }),
    {
      name: 'logs-store',
      partialize: (state) => ({
        readLogIds: state.readLogIds,
        filters: {
          ...state.filters,
          searchTerm: '' // Don't persist search term
        }
      })
    }
  )
)

