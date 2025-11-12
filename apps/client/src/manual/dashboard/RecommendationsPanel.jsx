// RecommendationsPanel Component
// Separate view for all recommendations grouped by type

import { useState, useMemo } from 'react'
import { useAlertStore } from '@/stores/useAlertStore'
import { agentAPI } from '@/api/agent'
import { AlertBanner } from '@/common/AlertBanner'
import { Button } from '@/common/Button'
import { Badge } from '@/common/Badge'
import { Bell, X, AlertTriangle, Lightbulb, TrendingUp } from 'lucide-react'

const RECOMMENDATION_TYPES = {
  alerts: {
    label: 'Alerts',
    icon: AlertTriangle,
    color: 'error'
  },
  opportunities: {
    label: 'Opportunities',
    icon: TrendingUp,
    color: 'info'
  },
  suggestions: {
    label: 'Suggestions',
    icon: Lightbulb,
    color: 'warning'
  }
}

/**
 * RecommendationsPanel Component
 * Displays all recommendations grouped by type
 */
export const RecommendationsPanel = () => {
  const { alerts, loading, setAlerts, dismissAlert, setLoading } = useAlertStore()
  const [snoozedIds, setSnoozedIds] = useState(new Set())
  const [activeTab, setActiveTab] = useState('all')

  // Group recommendations by type
  const groupedRecommendations = useMemo(() => {
    const groups = {
      alerts: [],
      opportunities: [],
      suggestions: []
    }

    alerts.forEach(alert => {
      // Determine type from alert severity or type field
      const alertType = alert.type || (alert.severity === 'error' ? 'alerts' : alert.severity === 'warning' ? 'opportunities' : 'suggestions')
      
      if (groups[alertType]) {
        groups[alertType].push(alert)
      } else {
        groups.suggestions.push(alert)
      }
    })

    return groups
  }, [alerts])

  // Filter out snoozed recommendations
  const visibleRecommendations = useMemo(() => {
    const all = [
      ...groupedRecommendations.alerts,
      ...groupedRecommendations.opportunities,
      ...groupedRecommendations.suggestions
    ]
    return all.filter(rec => !snoozedIds.has(rec.id))
  }, [groupedRecommendations, snoozedIds])

  // Filter by active tab
  const filteredRecommendations = useMemo(() => {
    if (activeTab === 'all') {
      return visibleRecommendations
    }
    return groupedRecommendations[activeTab]?.filter(rec => !snoozedIds.has(rec.id)) || []
  }, [activeTab, visibleRecommendations, groupedRecommendations, snoozedIds])

  const handleDismiss = async (alertId) => {
    try {
      await agentAPI.dismissAlert(alertId)
      dismissAlert(alertId)
    } catch (err) {
      console.error('Failed to dismiss recommendation:', err)
    }
  }

  const handleSnooze = (alertId) => {
    setSnoozedIds(prev => new Set([...prev, alertId]))
    // Snooze for 24 hours
    setTimeout(() => {
      setSnoozedIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(alertId)
        return newSet
      })
    }, 24 * 60 * 60 * 1000)
  }

  const handleExecute = async (alert) => {
    if (!alert.action) return

    try {
      // Execute the action via API (use action.type as actionId)
      await agentAPI.executeAction(alert.action.type, alert.action.params)
      // Dismiss after execution
      await handleDismiss(alert.id)
    } catch (err) {
      console.error('Failed to execute recommendation:', err)
    }
  }

  const getCounts = () => {
    return {
      all: visibleRecommendations.length,
      alerts: groupedRecommendations.alerts.filter(r => !snoozedIds.has(r.id)).length,
      opportunities: groupedRecommendations.opportunities.filter(r => !snoozedIds.has(r.id)).length,
      suggestions: groupedRecommendations.suggestions.filter(r => !snoozedIds.has(r.id)).length
    }
  }

  const counts = getCounts()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Recommendations</h1>
        <p className="text-neutral-600">Review and act on alerts, opportunities, and suggestions</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-neutral-200">
        {[
          { id: 'all', label: 'All' },
          ...Object.entries(RECOMMENDATION_TYPES).map(([id, config]) => ({
            id,
            label: config.label
          }))
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-4 py-2 text-sm font-medium border-b-2 transition-colors
              ${activeTab === tab.id
                ? 'border-brand-blue-600 text-brand-blue-600'
                : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
              }
            `}
          >
            {tab.label}
            {counts[tab.id] > 0 && (
              <Badge className="ml-2" variant={activeTab === tab.id ? 'primary' : 'secondary'}>
                {counts[tab.id]}
              </Badge>
            )}
          </button>
        ))}
      </div>

      {/* Recommendations List */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-neutral-600">Loading recommendations...</p>
        </div>
      ) : filteredRecommendations.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-neutral-600 text-lg mb-2">No recommendations</p>
          <p className="text-neutral-500 text-sm">All caught up! Check back later for new recommendations.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRecommendations.map(recommendation => (
            <div
              key={recommendation.id}
              className="bg-white border border-neutral-200 rounded-lg p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <AlertBanner
                    alert={recommendation}
                    onDismiss={handleDismiss}
                    onExecute={handleExecute}
                  />
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    onClick={() => handleSnooze(recommendation.id)}
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-1"
                    aria-label="Snooze recommendation"
                  >
                    <Bell className="w-4 h-4" />
                    Snooze
                  </Button>
                  <Button
                    onClick={() => handleDismiss(recommendation.id)}
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-1"
                    aria-label="Dismiss recommendation"
                  >
                    <X className="w-4 h-4" />
                    Dismiss
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

