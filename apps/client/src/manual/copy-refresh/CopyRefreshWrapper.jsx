// Copy Refresh Wrapper
// Integrates apps/copy-refresh/frontend into the unified client
// Shares auth + global state, isolates local UI state

import { useEffect } from 'react'
import { useAccountStore } from '@/stores/useAccountStore'
// Import copy-refresh styles
import '../../../../copy-refresh/frontend/src/index.css'
// Import from copy-refresh frontend using alias
// Note: These are TypeScript files, Vite should handle them
import { AppProvider } from '@copy-refresh/contexts/AppContext'
import AppRouter from '@copy-refresh/components/AppRouter'
import { Toaster } from '@copy-refresh/components/ui/sonner'

/**
 * CopyRefreshWrapper Component
 * 
 * Wraps the copy-refresh frontend app within the unified client.
 * 
 * Features:
 * - Shares auth context (via localStorage token)
 * - Shares account context (via useAccountStore)
 * - Isolates local UI state (via copy-refresh's AppContext)
 * - Renders within unified client's AppLayout
 */
export const CopyRefreshWrapper = () => {
  const { currentAccountId } = useAccountStore()

  // Sync account ID to copy-refresh backend via headers
  // The API client will automatically include X-Account-Id header
  useEffect(() => {
    // Account ID is already available via useAccountStore
    // Copy-refresh's API client will read it from the unified client's API setup
    // No action needed here - the proxy/API client handles it
  }, [currentAccountId])

  return (
    <div className="h-full w-full overflow-hidden">
      {/* Copy-refresh's AppProvider manages local UI state */}
      <AppProvider>
        {/* Copy-refresh's AppRouter handles internal routing */}
        <div className="flex h-full w-full overflow-hidden bg-gray-50">
          <main className="flex-1 min-w-0 overflow-hidden">
            <AppRouter />
          </main>
        </div>
        {/* Copy-refresh's toast notifications */}
        <Toaster />
      </AppProvider>
    </div>
  )
}

