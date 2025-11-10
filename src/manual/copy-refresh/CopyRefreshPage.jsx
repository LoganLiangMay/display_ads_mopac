// Copy Refresh Page
// Optimize ad copy for campaigns

import { useEffect, useState } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { copyRefreshAPI } from '@/api/copyRefresh'
import { campaignAPI } from '@/api/campaigns'
import { Card } from '@/common/Card'
import { Button } from '@/common/Button'
import { Spinner } from '@/common/Spinner'
import { Alert } from '@/common/Alert'
import { Badge } from '@/common/Badge'
import { formatCurrency } from '@/utils/format'
import { toast } from '@/common/Toast'

export const CopyRefreshPage = () => {
  const { campaigns, loading, setLoading, error, setError, updateCampaign } = useCampaignStore()
  const [selectedCampaign, setSelectedCampaign] = useState(null)
  const [variants, setVariants] = useState(null)
  const [optimizing, setOptimizing] = useState(false)
  
  useEffect(() => {
    // Filter campaigns that have copy (for MVP, show all active campaigns)
    // In production, this would filter by copy performance
  }, [])
  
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
  
  const activeCampaigns = campaigns.filter(c => c.status === 'active')
  
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Copy Refresh</h1>
        <p className="text-neutral-600">Optimize ad copy for better performance</p>
      </div>
      
      {loading && activeCampaigns.length === 0 ? (
        <div className="flex items-center justify-center p-12">
          <Spinner size="lg" />
        </div>
      ) : error && activeCampaigns.length === 0 ? (
        <Alert variant="error" title="Error loading campaigns">
          {error.message || 'Failed to load campaigns'}
        </Alert>
      ) : (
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
      )}
    </div>
  )
}

