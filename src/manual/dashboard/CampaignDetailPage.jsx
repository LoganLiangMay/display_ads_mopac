// Campaign Detail Page
// Shows detailed information about a single campaign

import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { Card } from '@/common/Card'
import { Button } from '@/common/Button'
import { Badge } from '@/common/Badge'
import { StateIndicator } from '@/common/StateIndicator'
import { Spinner } from '@/common/Spinner'
import { Alert } from '@/common/Alert'
import { EditCampaignModal } from './EditCampaignModal'
import { formatCurrency, formatNumber, formatPercentage, formatROAS } from '@/utils/format'
import { ArrowLeft } from 'lucide-react'

export const CampaignDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { campaigns, loading, error, setLoading, setError, updateSyncStatus } = useCampaignStore()
  const [editModalOpen, setEditModalOpen] = useState(false)
  
  const campaign = campaigns.find(c => c.id === id)
  
  useEffect(() => {
    if (!campaign && !loading) {
      fetchCampaign()
    }
  }, [id])
  
  const fetchCampaign = async () => {
    try {
      setLoading(true)
      setError(null)
      const fetchedCampaign = await campaignAPI.getById(id)
      useCampaignStore.getState().addCampaign({
        ...fetchedCampaign,
        _syncStatus: 'synced'
      })
    } catch (err) {
      setError(err)
      console.error('Failed to fetch campaign:', err)
    } finally {
      setLoading(false)
    }
  }
  
  const handleRetry = async () => {
    try {
      updateSyncStatus(id, 'syncing')
      await fetchCampaign()
      updateSyncStatus(id, 'synced')
    } catch (err) {
      updateSyncStatus(id, 'sync_failed')
    }
  }
  
  if (loading && !campaign) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner size="lg" />
      </div>
    )
  }
  
  if (error && !campaign) {
    return (
      <div className="p-8">
        <Alert variant="error" title="Error loading campaign">
          {error.message || 'Failed to load campaign. Please try again.'}
          <div className="mt-4 flex gap-2">
            <Button onClick={fetchCampaign} variant="primary" size="sm">
              Retry
            </Button>
            <Button onClick={() => navigate('/dashboard')} variant="secondary" size="sm">
              Back to Dashboard
            </Button>
          </div>
        </Alert>
      </div>
    )
  }
  
  if (!campaign) {
    return (
      <div className="p-8">
        <Alert variant="error" title="Campaign not found">
          The campaign you're looking for doesn't exist.
          <div className="mt-4">
            <Button onClick={() => navigate('/dashboard')} variant="primary" size="sm">
              Back to Dashboard
            </Button>
          </div>
        </Alert>
      </div>
    )
  }
  
  const statusVariantMap = {
    active: 'success',
    paused: 'warning',
    ended: 'neutral'
  }
  
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <Button
          onClick={() => navigate('/dashboard')}
          variant="ghost"
          size="sm"
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-neutral-900">{campaign.name}</h1>
              <StateIndicator
                status={campaign._syncStatus || 'synced'}
                onRetry={handleRetry}
              />
              <Badge variant={statusVariantMap[campaign.status] || 'neutral'}>
                {campaign.status?.charAt(0).toUpperCase() + campaign.status?.slice(1)}
              </Badge>
            </div>
            {campaign._createdBy === 'agent' && (
              <p className="text-sm text-neutral-500">🤖 Created by Agent</p>
            )}
          </div>
          <Button onClick={() => setEditModalOpen(true)} variant="primary" size="sm">
            Edit Campaign
          </Button>
        </div>
      </div>
      
      {/* Campaign Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Budget Information */}
        <Card>
          <h2 className="text-lg font-semibold text-neutral-900 mb-4">Budget</h2>
          <div className="space-y-2">
            {campaign.budget?.daily && (
              <div className="flex justify-between">
                <span className="text-neutral-600">Daily Budget:</span>
                <span className="font-medium">{formatCurrency(campaign.budget.daily)}</span>
              </div>
            )}
            {campaign.budget?.total && (
              <div className="flex justify-between">
                <span className="text-neutral-600">Total Budget:</span>
                <span className="font-medium">{formatCurrency(campaign.budget.total)}</span>
              </div>
            )}
          </div>
        </Card>
        
        {/* Performance Metrics */}
        <Card>
          <h2 className="text-lg font-semibold text-neutral-900 mb-4">Performance</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-neutral-600">Spend:</span>
              <span className="font-medium">{formatCurrency(campaign.spend || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Impressions:</span>
              <span className="font-medium">{formatNumber(campaign.impressions || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Clicks:</span>
              <span className="font-medium">{formatNumber(campaign.clicks || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">CTR:</span>
              <span className="font-medium">{formatPercentage(campaign.ctr || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">CPC:</span>
              <span className="font-medium">{formatCurrency(campaign.cpc || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">ROAS:</span>
              <span className="font-medium">{formatROAS(campaign.roas || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Conversions:</span>
              <span className="font-medium">{formatNumber(campaign.conversions || 0)}</span>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Edit Modal */}
      <EditCampaignModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        campaignId={id}
      />
    </div>
  )
}

