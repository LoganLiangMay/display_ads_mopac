// Page Transition Store
// Coordinates page transitions when content changes

import { create } from 'zustand'

/**
 * Page Transition Store
 * Manages when to trigger page transition animations
 */
export const usePageTransitionStore = create((set) => ({
  triggerTransition: () => {
    // This will be used to trigger transitions
    set({ transitionKey: Date.now() })
  }
}))

