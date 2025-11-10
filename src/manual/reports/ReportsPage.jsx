// Reports Page
// Generate and view performance reports

import { useState, useEffect } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { reportsAPI } from '@/api/reports'
import { Card } from '@/common/Card'
import { Button } from '@/common/Button'
import { Input } from '@/common/Input'
import { Spinner } from '@/common/Spinner'
import { Alert } from '@/common/Alert'
import { formatCurrency, formatNumber, formatROAS, formatPercentage } from '@/utils/format'

export const ReportsPage = () => {
  const { campaigns } = useCampaignStore()
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [report, setReport] = useState(null)
  
  // Set default date range (last 30 days)
  useEffect(() => {
    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 30)
    setEndDate(end.toISOString().split('T')[0])
    setStartDate(start.toISOString().split('T')[0])
  }, [])
  
  const handleGenerate = async () => {
    if (!startDate || !endDate) {
      setError({ message: 'Please select both start and end dates' })
      return
    }
    
    if (new Date(startDate) > new Date(endDate)) {
      setError({ message: 'Start date must be before end date' })
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      const reportData = await reportsAPI.generate({
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString()
      })
      setReport(reportData)
    } catch (err) {
      setError(err)
      console.error('Failed to generate report:', err)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Reports</h1>
        <p className="text-neutral-600">Generate performance reports for your campaigns</p>
      </div>
      
      {/* Report Generator */}
      <Card className="mb-8">
        <h2 className="text-lg font-semibold text-neutral-900 mb-4">Generate Report</h2>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>
        
        {error && (
          <Alert variant="error" className="mb-4">
            {error.message || 'Failed to generate report'}
          </Alert>
        )}
        
        <Button onClick={handleGenerate} variant="primary" loading={loading}>
          Generate Report
        </Button>
      </Card>
      
      {/* Report Display */}
      {loading && (
        <div className="flex items-center justify-center p-12">
          <Spinner size="lg" />
          <span className="ml-3 text-neutral-600">Generating report...</span>
        </div>
      )}
      
      {report && (
        <div className="space-y-6">
          {/* Aggregate Metrics */}
          <Card>
            <h2 className="text-lg font-semibold text-neutral-900 mb-4">Aggregate Metrics</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <div className="text-sm text-neutral-600">Total Spend</div>
                <div className="text-xl font-bold text-neutral-900">
                  {formatCurrency(report.metrics?.totalSpend || 0)}
                </div>
              </div>
              <div>
                <div className="text-sm text-neutral-600">Conversions</div>
                <div className="text-xl font-bold text-neutral-900">
                  {formatNumber(report.metrics?.totalConversions || 0)}
                </div>
              </div>
              <div>
                <div className="text-sm text-neutral-600">Avg ROAS</div>
                <div className="text-xl font-bold text-neutral-900">
                  {formatROAS(report.metrics?.averageROAS || 0)}
                </div>
              </div>
              <div>
                <div className="text-sm text-neutral-600">Avg CTR</div>
                <div className="text-xl font-bold text-neutral-900">
                  {formatPercentage(report.metrics?.averageCTR || 0)}
                </div>
              </div>
              <div>
                <div className="text-sm text-neutral-600">Avg CPC</div>
                <div className="text-xl font-bold text-neutral-900">
                  {formatCurrency(report.metrics?.averageCPC || 0)}
                </div>
              </div>
            </div>
          </Card>
          
          {/* Top Campaigns */}
          {report.topCampaigns && report.topCampaigns.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-neutral-900 mb-4">Top 5 Performing Campaigns</h2>
              <div className="space-y-2">
                {report.topCampaigns.map((campaign, index) => (
                  <div key={campaign.id || index} className="flex items-center justify-between p-3 bg-neutral-50 rounded-md">
                    <div>
                      <div className="font-medium text-neutral-900">{campaign.name}</div>
                      <div className="text-sm text-neutral-600">
                        Spend: {formatCurrency(campaign.spend || 0)} | ROAS: {formatROAS(campaign.roas || 0)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
          
          {/* Bottom Campaigns */}
          {report.bottomCampaigns && report.bottomCampaigns.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-neutral-900 mb-4">Bottom 5 Performing Campaigns</h2>
              <div className="space-y-2">
                {report.bottomCampaigns.map((campaign, index) => (
                  <div key={campaign.id || index} className="flex items-center justify-between p-3 bg-neutral-50 rounded-md">
                    <div>
                      <div className="font-medium text-neutral-900">{campaign.name}</div>
                      <div className="text-sm text-neutral-600">
                        Spend: {formatCurrency(campaign.spend || 0)} | ROAS: {formatROAS(campaign.roas || 0)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

