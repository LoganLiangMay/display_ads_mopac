// Metrics Overview Component
// Shows aggregate metrics (total spend, conversions, ROAS, etc.)

import { useMemo } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { Card } from '@/common/Card'
import { formatCurrency, formatNumber, formatROAS } from '@/utils/format'

export const MetricsOverview = () => {
  const campaigns = useCampaignStore((state) => state.campaigns)
  
  const metrics = useMemo(() => {
    const totalSpend = campaigns.reduce((sum, c) => sum + (c.spend || 0), 0)
    const totalConversions = campaigns.reduce((sum, c) => sum + (c.conversions || 0), 0)
    const totalImpressions = campaigns.reduce((sum, c) => sum + (c.impressions || 0), 0)
    const totalClicks = campaigns.reduce((sum, c) => sum + (c.clicks || 0), 0)
    
    // Calculate weighted average ROAS
    const totalRevenue = campaigns.reduce((sum, c) => {
      const revenue = (c.spend || 0) * (c.roas || 0)
      return sum + revenue
    }, 0)
    const averageROAS = totalSpend > 0 ? totalRevenue / totalSpend : 0
    
    // Calculate average CTR
    const averageCTR = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0
    
    // Count active campaigns
    const activeCampaigns = campaigns.filter(c => c.status === 'active').length
    
    return {
      totalSpend,
      totalConversions,
      averageROAS,
      averageCTR,
      activeCampaigns,
      totalCampaigns: campaigns.length
    }
  }, [campaigns])
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <div className="text-sm text-neutral-600 mb-1">Total Spend</div>
        <div className="text-2xl font-bold text-neutral-900">
          {formatCurrency(metrics.totalSpend)}
        </div>
      </Card>
      
      <Card>
        <div className="text-sm text-neutral-600 mb-1">Total Conversions</div>
        <div className="text-2xl font-bold text-neutral-900">
          {formatNumber(metrics.totalConversions)}
        </div>
      </Card>
      
      <Card>
        <div className="text-sm text-neutral-600 mb-1">Average ROAS</div>
        <div className="text-2xl font-bold text-neutral-900">
          {formatROAS(metrics.averageROAS)}
        </div>
      </Card>
      
      <Card>
        <div className="text-sm text-neutral-600 mb-1">Active Campaigns</div>
        <div className="text-2xl font-bold text-neutral-900">
          {metrics.activeCampaigns} / {metrics.totalCampaigns}
        </div>
      </Card>
    </div>
  )
}

