// Account Store - Zustand store for account context
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Account Store
 * Manages current account selection
 */
export const useAccountStore = create(
  persist(
    (set) => ({
      // State
      currentAccountId: '1', // Default to Acme Corp

      // Actions
      setCurrentAccount: (accountId) => set({ currentAccountId: accountId }),
      
      reset: () => set({ currentAccountId: '1' })
    }),
    {
      name: 'account-store',
    }
  )
)

