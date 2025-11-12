// Reports Page
// Generate and view performance reports

import { useState, useEffect } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { useReportsStore } from '@/stores/useReportsStore'
import { reportsAPI } from '@/api/reports'
import { useServiceData } from '@/hooks/useServiceData'
import { Card } from '@/common/Card'
import { Button } from '@/common/Button'
import { Input } from '@/common/Input'
import { Alert } from '@/common/Alert'
import { Badge } from '@/common/Badge'
import { StreamingContent } from '@/common/StreamingContent'
import { ServiceErrorMessage } from '@/common/ServiceErrorMessage'
import { EmptyState } from '@/common/EmptyState'
import { LoadingState } from '@/common/LoadingState'
import { DataFreshness } from '@/common/DataFreshness'
import { formatCurrency, formatNumber, formatROAS, formatPercentage } from '@/utils/format'

export const ReportsPage = () => {
  const { campaigns } = useCampaignStore()
  const { currentReport, clearCurrentReport } = useReportsStore()
  const { data: reportsList, isLoading: isLoadingReports, error: reportsError, refetch: refetchReports, lastUpdated, isRefetching, cachedData, isStale } = useServiceData(
    'reports',
    '/api/reports',
    { enabled: false } // Don't auto-fetch, reports are generated on demand
  )
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [report, setReport] = useState(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [showGenerateModal, setShowGenerateModal] = useState(false)
  
  // Set default date range (last 30 days)
  useEffect(() => {
    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 30)
    setEndDate(end.toISOString().split('T')[0])
    setStartDate(start.toISOString().split('T')[0])
  }, [])
  
  // Load agent-generated report if available
  useEffect(() => {
    console.log('ReportsPage: currentReport changed', currentReport)
    if (currentReport) {
      console.log('ReportsPage: Loading report', currentReport)
      console.log('ReportsPage: Report structure check:', {
        hasStartDate: !!currentReport.startDate,
        hasEndDate: !!currentReport.endDate,
        hasMetrics: !!currentReport.metrics,
        hasTopCampaigns: !!currentReport.topCampaigns,
        hasBottomCampaigns: !!currentReport.bottomCampaigns
      })
      
      // Set dates from report
      if (currentReport.startDate) {
        setStartDate(new Date(currentReport.startDate).toISOString().split('T')[0])
      }
      if (currentReport.endDate) {
        setEndDate(new Date(currentReport.endDate).toISOString().split('T')[0])
      }
      
      // Start streaming animation
      setIsStreaming(true)
      setReport(currentReport)
      
      // Stop streaming after animation completes
      setTimeout(() => {
        setIsStreaming(false)
      }, 2000) // 2 seconds for streaming animation
    } else {
      console.log('ReportsPage: No currentReport, clearing report state')
      // Don't clear report if we're just mounting - only clear if currentReport was explicitly cleared
    }
  }, [currentReport])
  
  // Also check currentReport on mount in case we're already on Reports page
  useEffect(() => {
    const checkCurrentReport = () => {
      if (currentReport && !report) {
        console.log('ReportsPage: Mounted with currentReport, loading it')
        setReport(currentReport)
        if (currentReport.startDate) {
          setStartDate(new Date(currentReport.startDate).toISOString().split('T')[0])
        }
        if (currentReport.endDate) {
          setEndDate(new Date(currentReport.endDate).toISOString().split('T')[0])
        }
        setIsStreaming(true)
        setTimeout(() => setIsStreaming(false), 2000)
      }
    }
    // Check immediately
    checkCurrentReport()
    // Also check after a short delay in case state hasn't propagated yet
    const timer = setTimeout(checkCurrentReport, 100)
    return () => clearTimeout(timer)
  }, []) // Only run on mount
  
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
      
      // Start streaming animation
      setIsStreaming(true)
      setReport(reportData)
      
      // Stop streaming after animation completes
      setTimeout(() => {
        setIsStreaming(false)
      }, 2000) // 2 seconds for streaming animation
    } catch (err) {
      setError(err)
      console.error('Failed to generate report:', err)
    } finally {
      setLoading(false)
    }
  }
  
  // Show empty state if no report and not generating
  const hasNoReports = !report && !loading && !currentReport
  
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Reports</h1>
            <p className="text-neutral-600">Generate performance reports for your campaigns</p>
          </div>
          {report && (
            <DataFreshness
              lastUpdated={lastUpdated}
              onRefresh={() => {
                if (startDate && endDate) {
                  handleGenerate()
                }
              }}
              isRefreshing={loading}
            />
          )}
        </div>
      </div>
      
      {/* Empty state */}
      {hasNoReports && (
        <EmptyState
          icon="📊"
          title="No reports yet"
          description="Generate your first performance report to track campaign metrics and identify optimization opportunities."
          action={{
            label: "Generate Report",
            onClick: () => setShowGenerateModal(true),
            variant: "primary"
          }}
        />
      )}
      
      {/* Show report generator if empty or if user wants to generate */}
      {(!hasNoReports || showGenerateModal) && (
        <>
      {/* Report Generator */}
      <Card className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-neutral-900">Generate Report</h2>
          {report && report.generatedBy === 'agent' && (
            <Badge variant="info">🤖 Generated by Agent</Badge>
          )}
        </div>
        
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
      
      {!loading && !report && currentReport && (
        <Alert variant="info" className="mb-4">
          Loading report data...
        </Alert>
      )}
      
      {report && (
        <StreamingContent
          sections={[
            // Section 1: Aggregate Metrics (appears first)
            <Card key="metrics">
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
            </Card>,
            // Section 2: Top Campaigns (appears second)
            report.topCampaigns && report.topCampaigns.length > 0 && (
              <Card key="top">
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
            ),
            // Section 3: Bottom Campaigns (appears third)
            report.bottomCampaigns && report.bottomCampaigns.length > 0 && (
              <Card key="bottom">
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
            )
          ].filter(Boolean)}
          delayBetweenSections={300}
          initialDelay={200}
        />
      )}
        </>
      )}
    </div>
  )
}

