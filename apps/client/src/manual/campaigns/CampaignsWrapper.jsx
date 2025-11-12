// Campaigns Wrapper
// Integrates apps/campaigns into the unified client
// Shares auth + global state, isolates local UI state

import { useEffect } from 'react'
import { useAccountStore } from '@/stores/useAccountStore'
import { useLocation, useNavigate } from 'react-router-dom'
// Import from campaigns using alias
import AgenticCampaignManagerModule from '@campaigns/AgenticCampaignManagerModule'
import ErrorBoundary from '@campaigns/components/ErrorBoundary'
import { Toaster } from '@campaigns/components/ui/sonner'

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
 * - Uses unified client's router context (no nested router)
 */
export const CampaignsWrapper = () => {
  const { currentAccountId } = useAccountStore()
  const location = useLocation()
  const navigate = useNavigate()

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
        {/* Campaigns module uses unified client's router context */}
        <div className="app">
          <AgenticCampaignManagerModule
            context={undefined}
            isActive={true}
          />
          {/* Campaigns' toast notifications */}
          <Toaster />
        </div>
      </ErrorBoundary>
    </div>
  )
}

