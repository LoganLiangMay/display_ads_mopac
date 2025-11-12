// Campaigns Page
// Displays all campaigns in a table with filtering and management options

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { CampaignTable } from './CampaignTable'
import { LoadingState } from '@/common/LoadingState'
import { ServiceErrorMessage } from '@/common/ServiceErrorMessage'
import { EmptyState } from '@/common/EmptyState'
import { Button } from '@/common/Button'
import { ROUTES } from '@/constants/routes'

export const CampaignsPage = () => {
  const navigate = useNavigate()
  const { campaigns, loading, error, setCampaigns, setLoading, setError } = useCampaignStore()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  
  // Note: Data fetching is handled by AppLayout when account changes
  // CampaignsPage does not fetch data automatically to avoid duplicate API calls
  
  const fetchCampaigns = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await campaignAPI.getAll({ page: 1, limit: 50 })
      setCampaigns(response.campaigns || [], response.pagination)
    } catch (err) {
      setError(err)
      console.error('Failed to fetch campaigns:', err)
    } finally {
      setLoading(false)
    }
  }
  
  // Loading state
  if (loading && campaigns.length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <LoadingState service="Campaigns" />
      </div>
    )
  }
  
  // Error state
  if (error && campaigns.length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <ServiceErrorMessage service="Campaigns" error={error} onRetry={fetchCampaigns} />
      </div>
    )
  }
  
  // Empty state
  if (campaigns.length === 0 && !loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-2">Campaigns</h1>
          <p className="text-sm sm:text-base text-neutral-600">Manage and monitor all your marketing campaigns</p>
        </div>
        <EmptyState
          icon="🎯"
          title="No campaigns yet"
          description="Get started by creating your first campaign. You can create it manually or ask the AI agent to help you."
          action={{
            label: "Create Campaign",
            onClick: () => navigate(ROUTES.CAMPAIGN_BUILDER),
            variant: "primary"
          }}
        />
      </div>
    )
  }
  
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-2">Campaigns</h1>
            <p className="text-sm sm:text-base text-neutral-600">Manage and monitor all your marketing campaigns</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={fetchCampaigns} variant="secondary" size="sm">
              Refresh
            </Button>
            <Button onClick={() => navigate(ROUTES.CAMPAIGN_BUILDER)} variant="primary" size="sm">
              Create Campaign
            </Button>
          </div>
        </div>
      </div>
      
      {error && campaigns.length > 0 && (
        <div className="mb-4">
          <ServiceErrorMessage service="Campaigns" error={error} onRetry={fetchCampaigns} />
        </div>
      )}
      
      {/* Campaigns Table */}
      <CampaignTable />
    </div>
  )
}

