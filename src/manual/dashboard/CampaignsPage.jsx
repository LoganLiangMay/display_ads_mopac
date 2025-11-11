// Campaigns Page
// Displays all campaigns in a table with filtering and management options

import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { CampaignTable } from './CampaignTable'
import { Spinner } from '@/common/Spinner'
import { Alert } from '@/common/Alert'
import { Button } from '@/common/Button'
import { ROUTES } from '@/constants/routes'

export const CampaignsPage = () => {
  const navigate = useNavigate()
  const { campaigns, loading, error, setCampaigns, setLoading, setError } = useCampaignStore()
  
  useEffect(() => {
    // Small delay to ensure MSW is ready
    const timer = setTimeout(() => {
      fetchCampaigns()
    }, 100)
    return () => clearTimeout(timer)
  }, [])
  
  const fetchCampaigns = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await campaignAPI.getAll()
      setCampaigns(response.campaigns || [])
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
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-neutral-600">Loading campaigns...</p>
        </div>
      </div>
    )
  }
  
  // Error state
  if (error && campaigns.length === 0) {
    return (
      <div className="p-8">
        <Alert variant="error" title="Error loading data">
          {error.message || 'Failed to load campaigns. Please try again.'}
          {error.details && (
            <div className="mt-2 text-sm text-neutral-600">
              {error.details.originalError && (
                <div>Details: {error.details.originalError}</div>
              )}
              {error.details.preview && (
                <div className="mt-1 font-mono text-xs bg-neutral-100 p-2 rounded">
                  {error.details.preview}
                </div>
              )}
            </div>
          )}
          <div className="mt-4">
            <Button onClick={fetchCampaigns} variant="primary" size="sm">
              Retry
            </Button>
          </div>
        </Alert>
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
      
      {/* Campaigns Table */}
      <CampaignTable />
    </div>
  )
}

