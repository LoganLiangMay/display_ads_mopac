import { create } from 'zustand'

/**
 * Module execution store
 */
export const useModuleStore = create((set) => ({
  // Module execution states
  moduleStates: {},
  
  setModuleLoading: (moduleId, loading) => set((state) => ({
    moduleStates: {
      ...state.moduleStates,
      [moduleId]: {
        ...state.moduleStates[moduleId],
        loading,
      }
    }
  })),
  
  setModuleError: (moduleId, error) => set((state) => ({
    moduleStates: {
      ...state.moduleStates,
      [moduleId]: {
        ...state.moduleStates[moduleId],
        error,
        loading: false,
      }
    }
  })),
  
  setModuleResponse: (moduleId, response) => set((state) => ({
    moduleStates: {
      ...state.moduleStates,
      [moduleId]: {
        ...state.moduleStates[moduleId],
        response,
        error: null,
        loading: false,
      }
    }
  })),
  
  clearModuleState: (moduleId) => set((state) => {
    const newStates = { ...state.moduleStates }
    delete newStates[moduleId]
    return { moduleStates: newStates }
  }),
  
  clearAllModuleStates: () => set({ moduleStates: {} }),
}))

