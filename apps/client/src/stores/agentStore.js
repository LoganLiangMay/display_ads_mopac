import { create } from 'zustand'

/**
 * Agent chat store
 */
export const useAgentStore = create((set) => ({
  // Chat history
  messages: [],
  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, { ...message, timestamp: Date.now() }] 
  })),
  clearMessages: () => set({ messages: [] }),
  
  // Current request state
  currentRequest: '',
  setCurrentRequest: (request) => set({ currentRequest: request }),
  
  // Agent status
  loading: false,
  setLoading: (loading) => set({ loading }),
  
  error: null,
  setError: (error) => set({ error }),
  
  status: null,
  setStatus: (status) => set({ status }),
  
  // Current job
  jobId: null,
  setJobId: (jobId) => set({ jobId }),
}))

