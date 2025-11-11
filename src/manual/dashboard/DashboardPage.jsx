// Dashboard Page
// Main dashboard page that displays campaigns and metrics

import { useEffect, useState, useMemo } from 'react'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { useAlertStore } from '@/stores/useAlertStore'
import { useAgentStore } from '@/stores/useAgentStore'
import { campaignAPI } from '@/api/campaigns'
import { agentAPI } from '@/api/agent'
import { MetricsOverview } from './MetricsOverview'
import { CampaignTable } from './CampaignTable'
import { RecommendationsTable } from './RecommendationsTable'
import { CreateCampaignModal } from './CreateCampaignModal'
import { FilterPills } from '@/common/FilterPills'
import { DateRangePicker } from '@/common/DateRangePicker'
import { TabNavigation } from '@/common/TabNavigation'
import { Spinner } from '@/common/Spinner'
import { Alert } from '@/common/Alert'
import { Button } from '@/common/Button'

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Campaigns' },
  { id: 'active', label: 'Active Only' },
  { id: 'paused', label: 'Paused' },
  { id: 'high-roas', label: 'High ROAS (>4x)' }
]

export const DashboardPage = () => {
  const { campaigns, loading, error, setCampaigns, setLoading, setError, updateCampaign } = useCampaignStore()
  const { alerts, loading: alertsLoading, setAlerts, dismissAlert, setLoading: setAlertsLoading, setError: setAlertsError } = useAlertStore()
  const { setQueuedJob } = useAgentStore()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState(() => {
    // Get from URL params or localStorage, default to 'all' (matching Figma)
    const params = new URLSearchParams(window.location.search)
    const stored = localStorage.getItem('campaignFilter')
    return params.get('filter') || stored || 'all'
  })
  
  // Persist filter to localStorage and URL
  useEffect(() => {
    localStorage.setItem('campaignFilter', activeFilter)
    const params = new URLSearchParams(window.location.search)
    if (activeFilter === 'all') {
      params.delete('filter')
    } else {
      params.set('filter', activeFilter)
    }
    const newUrl = params.toString() 
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname
    window.history.replaceState({}, '', newUrl)
  }, [activeFilter])
  
  // Filter campaigns based on active filter
  const filteredCampaigns = useMemo(() => {
    switch (activeFilter) {
      case 'active':
        return campaigns.filter(c => c.status === 'active')
      case 'paused':
        return campaigns.filter(c => c.status === 'paused')
      case 'high-roas':
        return campaigns.filter(c => (c.roas || 0) > 4)
      default:
        return campaigns
    }
  }, [campaigns, activeFilter])
  
  useEffect(() => {
    fetchCampaigns()
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      setAlertsLoading(true)
      const response = await agentAPI.getAlerts()
      setAlerts(response.alerts || [])
    } catch (err) {
      setAlertsError(err)
      console.error('Failed to fetch alerts:', err)
    } finally {
      setAlertsLoading(false)
    }
  }
  
  const fetchCampaigns = async (page = 1, limit = 50) => {
    try {
      setLoading(true)
      setError(null)
      const response = await campaignAPI.getAll({ page, limit })
      setCampaigns(response.campaigns || [], response.pagination)
    } catch (err) {
      setError(err)
      console.error('Failed to fetch campaigns:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleQueueJob = (selectedAlerts) => {
    // Generate plan breakdown from selected alerts
    const plan = selectedAlerts.map(alert => ({
      id: alert.id,
      action: alert.action?.type || 'unknown',
      description: alert.message,
      params: alert.action?.params || {}
    }))

    // Set queued job in agent store (will show in ChatSidebar)
    setQueuedJob({
      alerts: selectedAlerts,
      plan,
      waitingForApproval: true
    })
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
      {/* Tab Navigation - Only visible on dashboard */}
      <div className="mb-6">
        <TabNavigation />
      </div>

      {/* Recommendations Section */}
      <div className="mb-8">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-neutral-900 mb-1">Recommendations</h2>
          <p className="text-neutral-600">Here are a list of your recommended changes</p>
        </div>
        <RecommendationsTable onQueueJob={handleQueueJob} />
      </div>

      {/* Dashboard Section */}
      <div className="mb-8">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-neutral-900 mb-1">Dashboard</h2>
        </div>
        
        {/* Metrics Overview */}
        <MetricsOverview />
        
        {/* Filter Pills */}
        <div className="mt-6">
          <FilterPills
            options={FILTER_OPTIONS}
            active={activeFilter}
            onChange={setActiveFilter}
          />
        </div>

        {/* Date Range Picker - Moved closer to table */}
        <div className="mt-4 flex justify-end">
          <DateRangePicker />
        </div>
        
        {/* Campaigns Table */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-neutral-900">Campaigns</h3>
            <div className="flex gap-2">
              <Button onClick={fetchCampaigns} variant="secondary" size="sm">
                Refresh
              </Button>
              <Button onClick={() => setIsCreateModalOpen(true)} variant="primary" size="sm">
                Create Campaign
              </Button>
            </div>
          </div>
          <CampaignTable campaigns={filteredCampaigns} />
        </div>
      </div>
      
      {/* Create Campaign Modal */}
      <CreateCampaignModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  )
}
