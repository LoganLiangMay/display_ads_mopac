// Dashboard Page
// Main dashboard page that displays campaigns and metrics

import { useEffect, useState } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { MetricsOverview } from './MetricsOverview'
import { CampaignTable } from './CampaignTable'
import { CreateCampaignModal } from './CreateCampaignModal'
import { Spinner } from '@/common/Spinner'
import { Alert } from '@/common/Alert'
import { Button } from '@/common/Button'

export const DashboardPage = () => {
  const { campaigns, loading, error, setCampaigns, setLoading, setError } = useCampaignStore()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  
  useEffect(() => {
    fetchCampaigns()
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
        <Alert variant="error" title="Error loading campaigns">
          {error.message || 'Failed to load campaigns. Please try again.'}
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
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Dashboard</h1>
        <p className="text-neutral-600">Manage your marketing campaigns</p>
      </div>
      
      {/* Metrics Overview */}
      <MetricsOverview />
      
      {/* Campaigns Table */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-neutral-900">Campaigns</h2>
          <div className="flex gap-2">
            <Button onClick={fetchCampaigns} variant="secondary" size="sm">
              Refresh
            </Button>
            <Button onClick={() => setIsCreateModalOpen(true)} variant="primary" size="sm">
              Create Campaign
            </Button>
          </div>
        </div>
        <CampaignTable />
      </div>
      
      {/* Create Campaign Modal */}
      <CreateCampaignModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  )
}

