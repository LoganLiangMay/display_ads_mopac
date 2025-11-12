// Copy Refresh Page
// Optimize ad copy for campaigns

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { copyRefreshAPI } from '@/api/copyRefresh'
import { campaignAPI } from '@/api/campaigns'
import { useServiceData } from '@/hooks/useServiceData'
import { ENDPOINTS } from '@/api/endpoints'
import { Card } from '@/common/Card'
import { Button } from '@/common/Button'
import { Badge } from '@/common/Badge'
import { ServiceErrorMessage } from '@/common/ServiceErrorMessage'
import { EmptyState } from '@/common/EmptyState'
import { LoadingState } from '@/common/LoadingState'
import { DataFreshness } from '@/common/DataFreshness'
import { formatCurrency } from '@/utils/format'
import { toast } from '@/common/Toast'
import { ROUTES } from '@/constants/routes'

export const CopyRefreshPage = () => {
  const navigate = useNavigate()
  const { campaigns, updateCampaign } = useCampaignStore()
  const { data, isLoading, error, refetch, lastUpdated, isRefetching, cachedData, isStale } = useServiceData(
    'copy-refresh',
    ENDPOINTS.COPY_REFRESH_LIST
  )
  const [selectedCampaign, setSelectedCampaign] = useState(null)
  const [variants, setVariants] = useState(null)
  const [optimizing, setOptimizing] = useState(false)
  
  // Use campaigns from store (filtered by account)
  const activeCampaigns = campaigns.filter(c => c.status === 'active')
  
  const handleOptimize = async (campaignId) => {
    setOptimizing(true)
    setError(null)
    
    try {
      const result = await copyRefreshAPI.optimize(campaignId)
      setSelectedCampaign(campaignId)
      setVariants(result.variants || [])
    } catch (err) {
      setError(err)
      toast.error('Failed to optimize copy')
      console.error('Failed to optimize copy:', err)
    } finally {
      setOptimizing(false)
    }
  }
  
  const handleApplyVariant = async (variant) => {
    if (!selectedCampaign) return
    
    try {
      await campaignAPI.update(selectedCampaign, {
        copy: variant.copy
      })
      
      updateCampaign(selectedCampaign, {
        copy: variant.copy
      })
      
      toast.success('Copy updated successfully')
      setVariants(null)
      setSelectedCampaign(null)
    } catch (err) {
      toast.error('Failed to apply copy variant')
      console.error('Failed to apply variant:', err)
    }
  }
  
  // Show error with cached data fallback
  if (error && !cachedData) {
    return (
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Copy Refresh</h1>
          <p className="text-neutral-600">Optimize ad copy for better performance</p>
        </div>
        <ServiceErrorMessage service="Copy Refresh" error={error} onRetry={refetch} />
      </div>
    )
  }
  
  // Show loading state
  if (isLoading && !cachedData) {
    return (
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Copy Refresh</h1>
          <p className="text-neutral-600">Optimize ad copy for better performance</p>
        </div>
        <LoadingState service="Copy Refresh" />
      </div>
    )
  }
  
  // Show empty state
  if (activeCampaigns.length === 0) {
    return (
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Copy Refresh</h1>
          <p className="text-neutral-600">Optimize ad copy for better performance</p>
        </div>
        <EmptyState
          icon="✍️"
          title="No campaigns need optimization"
          description="Great! All your campaigns are performing well. We'll notify you when copy optimization opportunities arise."
          action={{
            label: "View All Campaigns",
            onClick: () => navigate(ROUTES.CAMPAIGNS),
            variant: "primary"
          }}
        />
      </div>
    )
  }
  
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Copy Refresh</h1>
            <p className="text-neutral-600">Optimize ad copy for better performance</p>
          </div>
          <DataFreshness
            lastUpdated={lastUpdated}
            onRefresh={refetch}
            isRefreshing={isRefetching}
          />
        </div>
        {isStale && cachedData && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm text-yellow-800">
              ⚠️ Showing cached data. Data may be outdated.
            </p>
          </div>
        )}
      </div>
      
      {error && cachedData && (
        <div className="mb-4">
          <ServiceErrorMessage service="Copy Refresh" error={error} onRetry={refetch} />
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Campaign List */}
          <Card>
            <h2 className="text-lg font-semibold text-neutral-900 mb-4">Active Campaigns</h2>
            <div className="space-y-2">
              {activeCampaigns.length === 0 ? (
                <p className="text-neutral-500 text-sm">No active campaigns</p>
              ) : (
                activeCampaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className={`p-3 rounded-md border transition-colors ${
                      selectedCampaign === campaign.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-neutral-900">{campaign.name}</div>
                        <div className="text-sm text-neutral-600">
                          Spend: {formatCurrency(campaign.spend || 0)} | ROAS: {campaign.roas?.toFixed(2)}x
                        </div>
                      </div>
                      <Button
                        onClick={() => handleOptimize(campaign.id)}
                        variant="primary"
                        size="sm"
                        loading={optimizing && selectedCampaign === campaign.id}
                      >
                        Optimize
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

        
        {/* Variants Display */}
        <Card>
            <h2 className="text-lg font-semibold text-neutral-900 mb-4">Optimized Variants</h2>
            {!variants ? (
              <div className="text-center py-12 text-neutral-500">
                <p className="text-sm">Select a campaign and click "Optimize" to see variants</p>
              </div>
            ) : (
              <div className="space-y-4">
                {variants.map((variant, index) => (
                  <div key={variant.id || index} className="border border-neutral-200 rounded-md p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="info">Variant {index + 1}</Badge>
                        <span className="text-sm text-neutral-600">
                          Score: {variant.score}%
                        </span>
                      </div>
                      <Button
                        onClick={() => handleApplyVariant(variant)}
                        variant="primary"
                        size="sm"
                      >
                        Apply
                      </Button>
                    </div>
                    <div className="bg-neutral-50 rounded p-3 text-sm text-neutral-700">
                      {variant.copy}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
      </div>
    </div>
  )
}

