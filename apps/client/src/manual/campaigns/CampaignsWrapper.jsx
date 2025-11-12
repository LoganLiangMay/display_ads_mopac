// Campaigns Wrapper
// Integrates apps/campaigns into the unified client
// Shares auth + global state, isolates local UI state

import { useEffect } from 'react'
import { useAccountStore } from '@/stores/useAccountStore'
// Import from campaigns using alias
import ErrorBoundary from '@campaigns/components/ErrorBoundary'
import { Toaster } from '@campaigns/components/ui/sonner'
import ConnectedHeader from '@campaigns/components/layout/ConnectedHeader'
import { CampaignsRouterAdapter } from './CampaignsRouterAdapter'
import { CampaignsNavigationProvider } from './CampaignsNavigationProvider'

/**
 * CampaignsWrapper Component
 * 
 * Wraps the campaigns app within the unified client.
 * 
 * Features:
 * - Shares auth context (via localStorage token)
 * - Shares account context (via useAccountStore)
 * - Isolates local UI state (via campaigns' internal state management)
 * - Renders within unified client's AppLayout
 * - Uses unified client's router context with nested routes
 */
export const CampaignsWrapper = () => {
  const { currentAccountId } = useAccountStore()

  // Sync account ID for campaigns backend via headers
  // The API client will automatically include X-Account-Id header
  useEffect(() => {
    // Account ID is already available via useAccountStore
    // Campaigns' API client will read it from the unified client's API setup
    // No action needed here - the proxy/API client handles it
  }, [currentAccountId])

  return (
    <div className="h-full w-full">
      <ErrorBoundary>
        <CampaignsNavigationProvider>
          {/* Campaigns module structure - matches AgenticCampaignManagerModule */}
          <div className="agentic-campaign-manager-module min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Campaigns header */}
            <ConnectedHeader
              adeContext={undefined}
              showSearch={false}
              showNotifications={true}
              showThemeToggle={true}
            />
            {/* Campaigns routes adapter - handles nested routing */}
            <CampaignsRouterAdapter />
            {/* Campaigns' toast notifications */}
            <Toaster />
          </div>
        </CampaignsNavigationProvider>
      </ErrorBoundary>
    </div>
  )
}

