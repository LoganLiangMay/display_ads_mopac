// Dashboard Page
// Main dashboard page that displays campaigns and metrics

import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { useAlertStore } from '@/stores/useAlertStore'
import { useAgentStore } from '@/stores/useAgentStore'
import { useUIStore } from '@/stores/useUIStore'
import { useFilterStore } from '@/stores/useFilterStore'
import { useServiceData } from '@/hooks/useServiceData'
import { campaignAPI } from '@/api/campaigns'
import { agentAPI } from '@/api/agent'
import { MetricsOverview } from './MetricsOverview'
import { CampaignTable } from './CampaignTable'
import { RecommendationsTable } from './RecommendationsTable'
import { CreateCampaignModal } from './CreateCampaignModal'
import { DashboardEditor } from './DashboardEditor'
import { DashboardWidget } from '@/common/DashboardWidget'
import { FilterPills } from '@/common/FilterPills'
import { DateRangePicker } from '@/common/DateRangePicker'
import { SavedViewsDropdown } from '@/common/SavedViewsDropdown'
import { TabNavigation } from '@/common/TabNavigation'
import { LoadingState } from '@/common/LoadingState'
import { ServiceErrorMessage } from '@/common/ServiceErrorMessage'
import { EmptyState } from '@/common/EmptyState'
import { DataFreshness } from '@/common/DataFreshness'
import { Button } from '@/common/Button'
import { Edit2, Save } from 'lucide-react'
import { ROUTES } from '@/constants/routes'

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Campaigns' },
  { id: 'active', label: 'Active Only' },
  { id: 'paused', label: 'Paused' },
  { id: 'high-roas', label: 'High ROAS (>4x)' }
]

export const DashboardPage = () => {
  const navigate = useNavigate()
  const { campaigns, loading, error, setCampaigns, setLoading, setError, updateCampaign } = useCampaignStore()
  const { alerts, loading: alertsLoading, setAlerts, dismissAlert, setLoading: setAlertsLoading, setError: setAlertsError } = useAlertStore()
  const { setQueuedJob } = useAgentStore()
  
  // Use service data for campaigns (independent loading state)
  const { 
    data: campaignsData, 
    isLoading: campaignsLoading, 
    error: campaignsError, 
    refetch: refetchCampaigns, 
    lastUpdated: campaignsLastUpdated, 
    isRefetching: campaignsRefetching,
    cachedData: campaignsCached,
    isStale: campaignsStale
  } = useServiceData(
    'campaigns',
    '/api/campaigns',
    { enabled: false } // AppLayout handles fetching
  )
  
  // Use service data for alerts (independent loading state)
  const { 
    data: alertsData, 
    isLoading: alertsServiceLoading, 
    error: alertsServiceError, 
    refetch: refetchAlerts, 
    lastUpdated: alertsLastUpdated, 
    isRefetching: alertsRefetching,
    cachedData: alertsCached,
    isStale: alertsStale
  } = useServiceData(
    'alerts',
    '/api/agent/alerts',
    { enabled: false } // AppLayout handles fetching
  )
  const { 
    currentView, 
    loadView, 
    getColumnVisibility,
    defaultDashboardId,
    dashboards,
    dashboardWidgets,
    getDashboardWidgets,
    updateDashboardWidgets,
    createDashboard
  } = useUIStore()
  const { dateRange, sortBy, setDateRange, setSortBy } = useFilterStore()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditingDashboard, setIsEditingDashboard] = useState(false)
  
  // Get current dashboard widgets
  const currentDashboardId = defaultDashboardId || dashboards[0]?.id
  const widgets = currentDashboardId ? getDashboardWidgets(currentDashboardId) : []
  
  // On mount, check if we should show default view
  useEffect(() => {
    // If widgets exist but match default pattern, they were likely auto-created
    // Clear them to restore default view (one-time, on first load after this change)
    const storedWidgets = currentDashboardId ? getDashboardWidgets(currentDashboardId) : []
    const isDefaultPattern = storedWidgets.length === 2 && 
      storedWidgets.some(w => w.type === 'metrics') && 
      storedWidgets.some(w => w.type === 'table')
    
    // Check if we've already done this cleanup (to avoid clearing user's actual customizations)
    const hasClearedDefaults = localStorage.getItem('dashboard_defaults_cleared')
    
    if (isDefaultPattern && !hasClearedDefaults && currentDashboardId && !isEditingDashboard) {
      // Clear default widgets to restore default view
      updateDashboardWidgets(currentDashboardId, [])
      localStorage.setItem('dashboard_defaults_cleared', 'true')
    }
  }, []) // Only run on mount
  
  // Track if user has explicitly customized their dashboard
  // Check if widgets match the default pattern (2 widgets: metrics and table)
  const isDefaultWidgetSet = widgets.length === 2 && 
    widgets.some(w => w.type === 'metrics') && 
    widgets.some(w => w.type === 'table')
  
  // Only show custom widgets if:
  // 1. User is currently editing (in customization mode), OR
  // 2. User has saved widgets AND they're NOT the default set (customized)
  // Default widget sets should NOT be shown - they should show the default view instead
  const hasCustomizedDashboard = isEditingDashboard || (widgets.length > 0 && !isDefaultWidgetSet)
  
  // Handle widget changes
  const handleWidgetsChange = (newWidgets) => {
    if (currentDashboardId) {
      updateDashboardWidgets(currentDashboardId, newWidgets)
    }
  }
  
  const handleAddWidget = (widgetType) => {
    // Initialize dashboard if it doesn't exist
    let dashboardId = currentDashboardId
    if (!dashboardId) {
      const newDash = createDashboard('My Dashboard', true)
      dashboardId = newDash.id
    }
    
    const currentWidgets = dashboardId ? getDashboardWidgets(dashboardId) : []
    const newWidget = {
      id: `widget_${Date.now()}`,
      type: widgetType,
      position: { x: 0, y: currentWidgets.length * 3, w: 4, h: 3 },
      config: {}
    }
    updateDashboardWidgets(dashboardId, [...currentWidgets, newWidget])
  }
  
  const handleStartCustomizing = () => {
    // When user clicks "Customize Dashboard", initialize with default widgets if none exist
    let dashboardId = currentDashboardId
    if (!dashboardId) {
      const newDash = createDashboard('My Dashboard', true)
      dashboardId = newDash.id
    }
    
    // Only create default widgets if none exist
    const currentWidgets = dashboardId ? getDashboardWidgets(dashboardId) : []
    if (currentWidgets.length === 0) {
      updateDashboardWidgets(dashboardId, [
        {
          id: 'widget_metrics',
          type: 'metrics',
          position: { x: 0, y: 0, w: 12, h: 3 },
          config: { metrics: ['spend', 'conversions', 'roas', 'impressions'] }
        },
        {
          id: 'widget_table',
          type: 'table',
          position: { x: 0, y: 3, w: 12, h: 6 },
          config: {}
        }
      ])
    }
    setIsEditingDashboard(true)
  }
  
  const handleSaveLayout = () => {
    // When saving, mark that user has customized (by ensuring widgets exist and are not default)
    setIsEditingDashboard(false)
    // Widgets are already saved via handleWidgetsChange
  }
  
  const handleResetToDefault = () => {
    // Clear widgets to return to default view
    if (currentDashboardId) {
      updateDashboardWidgets(currentDashboardId, [])
    }
    setIsEditingDashboard(false)
  }
  
  const handleDeleteWidget = (widgetId) => {
    handleWidgetsChange(widgets.filter(w => w.id !== widgetId))
  }
  
  const handleWidgetConfigChange = (widgetId, newConfig) => {
    handleWidgetsChange(widgets.map(w => 
      w.id === widgetId ? { ...w, config: { ...w.config, ...newConfig } } : w
    ))
  }
  
  // Render widget content based on type
  const renderWidgetContent = (widget) => {
    switch (widget.type) {
      case 'metrics':
        return <MetricsOverview />
      case 'table':
        return <CampaignTable campaigns={filteredCampaigns} />
      case 'chart':
        return <div className="p-4 text-center text-neutral-500">Chart widget coming soon</div>
      case 'feed':
        return <div className="p-4 text-center text-neutral-500">Activity feed coming soon</div>
      default:
        return <div className="p-4 text-center text-neutral-500">Widget {widget.type}</div>
    }
  }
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
  
  // Note: Data fetching is handled by AppLayout when account changes
  // DashboardPage does not fetch data to avoid duplicate API calls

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
  
  // Get current view config for saving
  const getCurrentViewConfig = () => {
    const columnVisibility = getColumnVisibility('campaigns-table')
    return {
      filters: [{ type: 'status', value: activeFilter }],
      sortBy: sortBy || { field: 'name', order: 'asc' },
      columns: columnVisibility || [],
      dateRange: dateRange
    }
  }
  
  // Handle view change (load saved view)
  const handleViewChange = (view) => {
    if (!view) return
    
    // Apply filters
    if (view.filters && view.filters.length > 0) {
      const statusFilter = view.filters.find(f => f.type === 'status')
      if (statusFilter) {
        setActiveFilter(statusFilter.value)
      }
    }
    
    // Apply sort
    if (view.sortBy) {
      setSortBy(view.sortBy)
    }
    
    // Apply date range
    if (view.config?.dateRange) {
      setDateRange(view.config.dateRange)
    }
    
    // Column visibility is handled by CampaignTable via useUIStore
  }
  
  // Load saved view on mount if currentView exists
  useEffect(() => {
    if (currentView) {
      handleViewChange(currentView)
    }
  }, []) // Only run on mount
  
  // Loading state
  if (loading && campaigns.length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <LoadingState service="Dashboard" />
      </div>
    )
  }
  
  // Error state (only show if no cached data)
  if (error && campaigns.length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <ServiceErrorMessage service="Dashboard" error={error} onRetry={fetchCampaigns} />
      </div>
    )
  }
  
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Tab Navigation - Only visible on dashboard */}
      <div className="mb-6">
        <TabNavigation />
      </div>
      
      {/* Error banners for services with cached data */}
      {error && campaigns.length > 0 && (
        <div className="mb-4">
          <ServiceErrorMessage service="Campaigns" error={error} onRetry={fetchCampaigns} />
        </div>
      )}
      {alertsServiceError && alerts.length > 0 && (
        <div className="mb-4">
          <ServiceErrorMessage service="Alerts" error={alertsServiceError} onRetry={fetchAlerts} />
        </div>
      )}

      {/* Recommendations Section */}
      <div className="mb-6 sm:mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-1">Recommendations</h2>
            <p className="text-sm sm:text-base text-neutral-600">Here are a list of your recommended changes</p>
          </div>
          {alertsLastUpdated && (
            <DataFreshness
              lastUpdated={alertsLastUpdated}
              onRefresh={fetchAlerts}
              isRefreshing={alertsLoading}
            />
          )}
        </div>
        <RecommendationsTable onQueueJob={handleQueueJob} />
      </div>

      {/* Dashboard Section */}
      <div className="mb-6 sm:mb-8">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-2xl font-bold text-neutral-900 mb-1">Dashboard</h2>
          <div className="flex gap-2">
            {hasCustomizedDashboard && !isEditingDashboard && (
              <Button
                onClick={handleResetToDefault}
                variant="secondary"
                size="sm"
                className="flex items-center gap-2"
              >
                Reset to Default
              </Button>
            )}
            <Button
              onClick={() => {
                if (isEditingDashboard) {
                  handleSaveLayout()
                } else {
                  handleStartCustomizing()
                }
              }}
              variant="secondary"
              size="sm"
              className="flex items-center gap-2"
            >
              {isEditingDashboard ? (
                <>
                  <Save className="w-4 h-4" />
                  Save Layout
                </>
              ) : (
                <>
                  <Edit2 className="w-4 h-4" />
                  Customize Dashboard
                </>
              )}
            </Button>
          </div>
        </div>
        
        {/* Show custom widgets only if user has customized AND is in edit mode */}
        {hasCustomizedDashboard ? (
          <DashboardEditor
            isEditing={isEditingDashboard}
            widgets={widgets}
            onWidgetsChange={handleWidgetsChange}
            onAddWidget={handleAddWidget}
            onDeleteWidget={handleDeleteWidget}
            onConfigChange={handleWidgetConfigChange}
          >
            {widgets.map(widget => (
              <DashboardWidget
                key={widget.id}
                widgetId={widget.id}
                id={widget.id}
                type={widget.type}
                config={widget.config}
                onConfigChange={(id, config) => handleWidgetConfigChange(id, config)}
                onDelete={handleDeleteWidget}
                isEditing={isEditingDashboard}
              >
                {renderWidgetContent(widget)}
              </DashboardWidget>
            ))}
          </DashboardEditor>
        ) : (
          <>
            {/* Default Dashboard View - Always show this unless user customizes */}
            <MetricsOverview />
        
            {/* Saved Views & Filter Pills */}
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <FilterPills
                options={FILTER_OPTIONS}
                active={activeFilter}
                onChange={setActiveFilter}
              />
              <SavedViewsDropdown
                onViewChange={handleViewChange}
                getCurrentViewConfig={getCurrentViewConfig}
              />
            </div>

            {/* Date Range Picker */}
            <div className="mt-4 flex justify-end">
              <DateRangePicker />
            </div>
            
            {/* Campaigns Table */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-neutral-900">Campaigns</h3>
                <div className="flex items-center gap-4">
                  {campaignsLastUpdated && (
                    <DataFreshness
                      lastUpdated={campaignsLastUpdated}
                      onRefresh={refetchCampaigns}
                      isRefreshing={campaignsRefetching}
                    />
                  )}
                  <div className="flex gap-2">
                    <Button onClick={fetchCampaigns} variant="secondary" size="sm">
                      Refresh
                    </Button>
                    <Button onClick={() => navigate(ROUTES.CAMPAIGN_BUILDER)} variant="primary" size="sm">
                      Create Campaign
                    </Button>
                  </div>
                </div>
              </div>
              {campaigns.length === 0 && !loading ? (
                <EmptyState
                  icon="🎯"
                  title="No campaigns yet"
                  description="Get started by creating your first campaign. You can create it manually or ask the AI agent to help you."
                  action={{
                    label: "Create Campaign",
                    onClick: () => navigate(ROUTES.CAMPAIGN_BUILDER),
                    variant: "primary"
                  }}
                />
              ) : (
                <CampaignTable campaigns={filteredCampaigns} />
              )}
            </div>
          </>
        )}
      </div>
      
      {/* Create Campaign Modal */}
      <CreateCampaignModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  )
}
