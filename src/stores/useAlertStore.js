// Alert Store - Zustand store for alert state management
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Alert Store
 * Manages alerts array, loading state, error state
 * Persists dismissed alerts to localStorage
 */
export const useAlertStore = create(
  persist(
    (set, get) => ({
      // State
      alerts: [],
      loading: false,
      error: null,
      dismissedAlertIds: [],

      // Actions
      /**
       * Fetch alerts from API
       * Filters out dismissed alerts
       */
      fetchAlerts: async () => {
        set({ loading: true, error: null })
        try {
          // This will be called from the API function
          // For now, just set loading to false
          set({ loading: false })
        } catch (err) {
          set({ error: err, loading: false })
        }
      },

      /**
       * Set alerts (called after API fetch)
       */
      setAlerts: (alerts) => {
        const dismissedIds = get().dismissedAlertIds
        // Filter out dismissed alerts
        const activeAlerts = alerts.filter(alert => !dismissedIds.includes(alert.id))
        set({ alerts: activeAlerts })
      },

      /**
       * Dismiss an alert
       * Adds alert ID to dismissed list and removes from alerts array
       */
      dismissAlert: (alertId) => {
        const dismissedIds = [...get().dismissedAlertIds, alertId]
        const alerts = get().alerts.filter(alert => alert.id !== alertId)
        set({ 
          alerts,
          dismissedAlertIds: dismissedIds
        })
      },

      /**
       * Execute alert action
       * This will be handled by the component calling the API
       * Store just tracks that action was executed
       */
      executeAlert: (alertId) => {
        // Alert execution is handled by API call
        // This function can be used to update alert state if needed
        // For now, we'll just remove the alert after execution
        get().dismissAlert(alertId)
      },

      /**
       * Set loading state
       */
      setLoading: (loading) => set({ loading }),

      /**
       * Set error state
       */
      setError: (error) => set({ error }),

      /**
       * Reset store
       */
      reset: () => set({
        alerts: [],
        loading: false,
        error: null,
        dismissedAlertIds: []
      })
    }),
    {
      name: 'alert-store',
      // Only persist dismissedAlertIds, not the full alerts array
      partialize: (state) => ({ dismissedAlertIds: state.dismissedAlertIds })
    }
  )
)

