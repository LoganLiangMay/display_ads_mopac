// Ad Fraud Page
// Display ad fraud detection results

import { useEffect, useState } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { adFraudAPI } from '@/api/adFraud'
import { Card } from '@/common/Card'
import { Badge } from '@/common/Badge'
import { Spinner } from '@/common/Spinner'
import { Alert } from '@/common/Alert'
import { formatCurrency, formatNumber } from '@/utils/format'
import { Shield, AlertTriangle } from 'lucide-react'

export const AdFraudPage = () => {
  const { campaigns, loading, setLoading, error, setError } = useCampaignStore()
  const [fraudData, setFraudData] = useState([])
  const [fraudLoading, setFraudLoading] = useState(false)
  
  useEffect(() => {
    fetchFraudData()
  }, [])
  
  const fetchFraudData = async () => {
    setFraudLoading(true)
    setError(null)
    
    try {
      // Mock fraud data for MVP - in production, this would come from API
      const mockFraudData = campaigns.map(campaign => ({
        campaignId: campaign.id,
        campaignName: campaign.name,
        suspiciousClicks: Math.floor((campaign.clicks || 0) * 0.05),
        suspiciousSpend: (campaign.spend || 0) * 0.05,
        riskLevel: campaign.spend > 1000 ? 'medium' : 'low',
        lastAnalyzed: new Date().toISOString()
      }))
      
      setFraudData(mockFraudData)
    } catch (err) {
      setError(err)
      console.error('Failed to fetch fraud data:', err)
    } finally {
      setFraudLoading(false)
    }
  }
  
  const getRiskBadgeVariant = (riskLevel) => {
    switch (riskLevel) {
      case 'high':
        return 'error'
      case 'medium':
        return 'warning'
      case 'low':
        return 'success'
      default:
        return 'neutral'
    }
  }
  
  if (fraudLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner size="lg" />
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="p-8">
        <Alert variant="error" title="Error loading fraud data">
          {error.message || 'Failed to load fraud detection data'}
        </Alert>
      </div>
    )
  }
  
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-8 h-8 text-primary-500" />
          <h1 className="text-3xl font-bold text-neutral-900">Ad Fraud Detection</h1>
        </div>
        <p className="text-neutral-600">Monitor and detect suspicious activity in your campaigns</p>
      </div>
      
      {fraudData.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-neutral-400" />
            <p className="text-neutral-500">No fraud data available</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {fraudData.map((fraud) => (
            <Card key={fraud.campaignId}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-neutral-900">{fraud.campaignName}</h3>
                    <Badge variant={getRiskBadgeVariant(fraud.riskLevel)}>
                      {fraud.riskLevel?.toUpperCase() || 'UNKNOWN'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-neutral-600">Suspicious Clicks</div>
                      <div className="font-medium text-neutral-900">
                        {formatNumber(fraud.suspiciousClicks || 0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-600">Suspicious Spend</div>
                      <div className="font-medium text-neutral-900">
                        {formatCurrency(fraud.suspiciousSpend || 0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-600">Risk Level</div>
                      <div className="font-medium text-neutral-900 capitalize">
                        {fraud.riskLevel || 'Unknown'}
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-600">Last Analyzed</div>
                      <div className="font-medium text-neutral-900">
                        {fraud.lastAnalyzed
                          ? new Date(fraud.lastAnalyzed).toLocaleDateString()
                          : 'Never'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

