// Campaigns Page
// Displays all campaigns in a table with filtering and management options

import { useEffect, useState } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { CampaignTable } from './CampaignTable'
import { CreateCampaignModal } from './CreateCampaignModal'
import { Spinner } from '@/common/Spinner'
import { Alert } from '@/common/Alert'
import { Button } from '@/common/Button'

export const CampaignsPage = () => {
  const { campaigns, loading, error, setCampaigns, setLoading, setError } = useCampaignStore()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  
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
            <Button onClick={() => setIsCreateModalOpen(true)} variant="primary" size="sm">
              Create Campaign
            </Button>
          </div>
        </div>
      </div>
      
      {/* Campaigns Table */}
      <CampaignTable />
      
      {/* Create Campaign Modal */}
      <CreateCampaignModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  )
}

