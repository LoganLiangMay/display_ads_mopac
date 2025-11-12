// Metrics Overview Component
// Shows aggregate metrics with comparison indicators

import { useMemo } from 'react'
import React from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { MetricCard } from '@/common/MetricCard'
import { formatCurrency, formatNumber, formatROAS } from '@/utils/format'
import { calculateMetricsWithComparison } from '@/utils/metrics'

export const MetricsOverview = React.memo(() => {
  const campaigns = useCampaignStore((state) => state.campaigns)
  
  const metrics = useMemo(() => {
    return calculateMetricsWithComparison(campaigns)
  }, [campaigns])
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <MetricCard
        label="Total Spend"
        value={formatCurrency(metrics.totalSpend.value)}
        change={metrics.totalSpend.change}
        trend={metrics.totalSpend.trend}
        period="vs last period"
      />
      
      <MetricCard
        label="Conversions"
        value={formatNumber(metrics.totalConversions.value)}
        change={metrics.totalConversions.change}
        trend={metrics.totalConversions.trend}
        period="vs last period"
      />
      
      <MetricCard
        label="ROAS"
        value={`${metrics.averageROAS.value.toFixed(1)}x`}
        change={metrics.averageROAS.change}
        trend={metrics.averageROAS.trend}
        period="vs last period"
      />
      
      <MetricCard
        label="Cost Per Acquisition"
        value={formatCurrency(metrics.costPerAcquisition.value)}
        change={metrics.costPerAcquisition.change}
        trend={metrics.costPerAcquisition.trend}
        period="vs last period"
      />
    </div>
  )
})

