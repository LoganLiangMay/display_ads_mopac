// Agent Store - Zustand store for agent chat state management
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Agent Store
 * Manages chat history, processing state, and recent actions
 * Persists chat history to localStorage
 */
export const useAgentStore = create(
  persist(
    (set, get) => ({
      // State
      messages: [],
      processing: false,
      recentActions: [],
      queuedJob: null, // { alerts: [], plan: [], waitingForApproval: boolean }

      // Actions
      addMessage: (message) => {
        const messages = [...get().messages, message]
        set({ messages })
      },

      updateMessages: (updater) => {
        const currentMessages = get().messages
        const updatedMessages = updater(currentMessages)
        set({ messages: updatedMessages })
      },

      setProcessing: (processing) => set({ processing }),

      addRecentAction: (action) => {
        const recentActions = [action, ...get().recentActions].slice(0, 10) // Keep last 10
        set({ recentActions })
      },

      clearMessages: () => set({ messages: [] }),

      setQueuedJob: (job) => set({ queuedJob: job }),

      clearQueuedJob: () => set({ queuedJob: null }),

      approveQueuedJob: () => {
        const job = get().queuedJob
        if (job) {
          set({ queuedJob: { ...job, waitingForApproval: false } })
        }
      },

      reset: () => set({
        messages: [],
        processing: false,
        recentActions: [],
        queuedJob: null
      })
    }),
    {
      name: 'agent-store',
      partialize: (state) => ({
        messages: state.messages,
        recentActions: state.recentActions
        // Don't persist processing state
      })
    }
  )
)

