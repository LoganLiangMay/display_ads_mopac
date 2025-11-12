// Ad Fraud Page
// Display ad fraud detection results

import { useEffect, useState } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { adFraudAPI } from '@/api/adFraud'
import { useServiceData } from '@/hooks/useServiceData'
import { Card } from '@/common/Card'
import { Badge } from '@/common/Badge'
import { ServiceErrorMessage } from '@/common/ServiceErrorMessage'
import { EmptyState } from '@/common/EmptyState'
import { LoadingState } from '@/common/LoadingState'
import { DataFreshness } from '@/common/DataFreshness'
import { formatCurrency, formatNumber } from '@/utils/format'
import { Shield } from 'lucide-react'

export const AdFraudPage = () => {
  const { campaigns } = useCampaignStore()
  const { data, isLoading, error, refetch, lastUpdated, isRefetching, cachedData, isStale } = useServiceData(
    'ad-fraud',
    '/api/ad-fraud/list'
  )
  
  // Use fraud data from API response, or generate from campaigns as fallback
  const fraudData = data?.fraudData || (cachedData?.fraudData) || []
  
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
  
  // Show error with cached data fallback
  if (error && !cachedData) {
    return (
      <div className="p-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-primary-500" />
            <h1 className="text-3xl font-bold text-neutral-900">Ad Fraud Detection</h1>
          </div>
          <p className="text-neutral-600">Monitor and detect suspicious activity in your campaigns</p>
        </div>
        <ServiceErrorMessage service="Ad Fraud" error={error} onRetry={refetch} />
      </div>
    )
  }
  
  // Show loading state
  if (isLoading && !cachedData) {
    return (
      <div className="p-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-primary-500" />
            <h1 className="text-3xl font-bold text-neutral-900">Ad Fraud Detection</h1>
          </div>
          <p className="text-neutral-600">Monitor and detect suspicious activity in your campaigns</p>
        </div>
        <LoadingState service="Ad Fraud Detection" />
      </div>
    )
  }
  
  // Show empty state
  if (fraudData.length === 0) {
    return (
      <div className="p-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-primary-500" />
            <h1 className="text-3xl font-bold text-neutral-900">Ad Fraud Detection</h1>
          </div>
          <p className="text-neutral-600">Monitor and detect suspicious activity in your campaigns</p>
        </div>
        <EmptyState
          icon="🛡️"
          title="No suspicious activity detected"
          description="Excellent! We're monitoring your campaigns 24/7 and haven't detected any fraudulent clicks or impressions."
        />
      </div>
    )
  }
  
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-8 h-8 text-primary-500" />
              <h1 className="text-3xl font-bold text-neutral-900">Ad Fraud Detection</h1>
            </div>
            <p className="text-neutral-600">Monitor and detect suspicious activity in your campaigns</p>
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
          <ServiceErrorMessage service="Ad Fraud" error={error} onRetry={refetch} />
        </div>
      )}
      
      {fraudData.length > 0 && (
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

