// LogsPage Component
// Timeline view of all activity logs (AI + manual)

import { useEffect, useState } from 'react'
import { useLogsStore } from '@/stores/useLogsStore'
import { logsAPI } from '@/api/logs'
import { useServiceData } from '@/hooks/useServiceData'
import { Card } from '@/common/Card'
import { Button } from '@/common/Button'
import { Input } from '@/common/Input'
import { EmptyState } from '@/common/EmptyState'
import { LoadingState } from '@/common/LoadingState'
import { ServiceErrorMessage } from '@/common/ServiceErrorMessage'
import { DataFreshness } from '@/common/DataFreshness'
import { toast } from '@/common/Toast'
import { Download, RotateCcw, Search, Filter, X } from 'lucide-react'

// Format date as relative time (e.g., "2 hours ago")
const formatRelativeTime = (date) => {
  const now = new Date()
  const diffMs = now - new Date(date)
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
  return new Date(date).toLocaleDateString()
}

/**
 * LogsPage Component
 * Displays chronological timeline of all actions (AI + manual)
 */
export const LogsPage = () => {
  const {
    logs,
    loading,
    error,
    filters,
    getFilteredLogs,
    fetchLogs,
    setFilters,
    clearFilters,
    undoAction,
    markAllAsRead
  } = useLogsStore()

  const [expandedLogs, setExpandedLogs] = useState(new Set())
  
  // Use service data hook for independent loading/error handling
  const { data, isLoading, error: serviceError, refetch, lastUpdated, isRefetching, cachedData, isStale } = useServiceData(
    'logs',
    '/api/logs',
    { enabled: false } // We'll use the store's fetchLogs instead
  )

  // Fetch logs on mount
  useEffect(() => {
    fetchLogs(() => logsAPI.getAll())
  }, [])

  // Get filtered logs
  const filteredLogs = getFilteredLogs()

  const handleUndo = async (logId) => {
    try {
      await undoAction(logId, () => logsAPI.undo(logId))
      toast.success('Action undone successfully')
      // Refresh logs
      fetchLogs(() => logsAPI.getAll())
    } catch (err) {
      toast.error('Failed to undo action')
      console.error('Failed to undo:', err)
    }
  }

  const handleExport = async () => {
    try {
      const csv = await logsAPI.export(filters)
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `logs-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      toast.success('Logs exported successfully')
    } catch (err) {
      toast.error('Failed to export logs')
      console.error('Failed to export:', err)
    }
  }

  const toggleExpand = (logId) => {
    setExpandedLogs(prev => {
      const newSet = new Set(prev)
      if (newSet.has(logId)) {
        newSet.delete(logId)
      } else {
        newSet.add(logId)
      }
      return newSet
    })
  }

  const getActorIcon = (actor) => {
    switch (actor) {
      case 'agent':
        return '🤖'
      case 'user':
        return '👤'
      case 'system':
        return '⚙️'
      default:
        return '📝'
    }
  }

  const getActionLabel = (action) => {
    return action
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  // Show loading state
  if (loading && logs.length === 0) {
    return (
      <div className="p-6">
        <LoadingState service="Activity Logs" />
      </div>
    )
  }
  
  // Show error state
  if (error && logs.length === 0) {
    return (
      <div className="p-6">
        <ServiceErrorMessage 
          service="Activity Logs" 
          error={error} 
          onRetry={() => fetchLogs(() => logsAPI.getAll())} 
        />
      </div>
    )
  }
  
  // Show empty state
  if (filteredLogs.length === 0 && !loading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-neutral-900">Activity Logs</h1>
          <p className="text-sm text-neutral-600 mt-1">
            View all actions taken by agents and users
          </p>
        </div>
        <EmptyState
          icon="📝"
          title="No activity yet"
          description="Activity logs will appear here as you and the AI agent take actions on your campaigns."
        />
      </div>
    )
  }
  
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Activity Logs</h1>
          <p className="text-sm text-neutral-600 mt-1">
            View all actions taken by agents and users
          </p>
        </div>
        <div className="flex items-center gap-4">
          <DataFreshness
            lastUpdated={lastUpdated}
            onRefresh={() => fetchLogs(() => logsAPI.getAll())}
            isRefreshing={loading}
          />
          <div className="flex gap-2">
            <Button
              onClick={handleExport}
              variant="secondary"
              size="sm"
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button
              onClick={markAllAsRead}
              variant="secondary"
              size="sm"
            >
              Mark All Read
            </Button>
          </div>
        </div>
      </div>
      
      {error && logs.length > 0 && (
        <div className="mb-4">
          <ServiceErrorMessage 
            service="Activity Logs" 
            error={error} 
            onRetry={() => fetchLogs(() => logsAPI.getAll())} 
          />
        </div>
      )}

      {/* Filters */}
      <Card className="p-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </h2>
            {(filters.actor !== 'all' || filters.action !== 'all' || filters.searchTerm) && (
              <Button
                onClick={clearFilters}
                variant="secondary"
                size="sm"
                className="flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Actor Filter */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Actor
              </label>
              <select
                value={filters.actor}
                onChange={(e) => setFilters({ actor: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-brand-blue-500 focus:border-brand-blue-500"
              >
                <option value="all">All</option>
                <option value="agent">Agent</option>
                <option value="user">User</option>
                <option value="system">System</option>
              </select>
            </div>

            {/* Action Filter */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Action Type
              </label>
              <select
                value={filters.action}
                onChange={(e) => setFilters({ action: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-brand-blue-500 focus:border-brand-blue-500"
              >
                <option value="all">All</option>
                <option value="campaign_created">Campaign Created</option>
                <option value="campaign_paused">Campaign Paused</option>
                <option value="campaign_resumed">Campaign Resumed</option>
                <option value="budget_changed">Budget Changed</option>
                <option value="copy_optimized">Copy Optimized</option>
              </select>
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <Input
                  value={filters.searchTerm}
                  onChange={(e) => setFilters({ searchTerm: e.target.value })}
                  placeholder="Search logs..."
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Logs Timeline */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <Card className="p-6">
          <div className="text-center text-error-600">
            <p>Failed to load logs: {error.message || 'Unknown error'}</p>
            <Button
              onClick={() => fetchLogs(() => logsAPI.getAll())}
              variant="secondary"
              size="sm"
              className="mt-4"
            >
              Retry
            </Button>
          </div>
        </Card>
      ) : filteredLogs.length === 0 ? (
        <Card className="p-12">
          <div className="text-center text-neutral-500">
            <p className="text-lg mb-2">No logs found</p>
            <p className="text-sm">
              {logs.length === 0
                ? 'No activity logs yet'
                : 'No logs match your filters'}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredLogs.map((log) => (
            <Card key={log.id} className="p-4">
              <div className="flex items-start gap-4">
                {/* Actor Icon */}
                <div className="flex-shrink-0 text-2xl">
                  {getActorIcon(log.actor)}
                </div>

                {/* Log Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-neutral-900 capitalize">
                          {log.actor}
                        </span>
                        <span className="text-sm text-neutral-500">
                          {getActionLabel(log.action)}
                        </span>
                        {log.subject?.name && (
                          <span className="text-sm text-neutral-600">
                            • {log.subject.name}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-neutral-500">
                        {formatRelativeTime(log.timestamp)}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      {log.undoable && !log.undoneAt && (
                        <Button
                          onClick={() => handleUndo(log.id)}
                          variant="secondary"
                          size="sm"
                          className="flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Undo
                        </Button>
                      )}
                      <Button
                        onClick={() => toggleExpand(log.id)}
                        variant="secondary"
                        size="sm"
                      >
                        {expandedLogs.has(log.id) ? 'Collapse' : 'Expand'}
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedLogs.has(log.id) && (
                    <div className="mt-4 pt-4 border-t border-neutral-200 space-y-3">
                      {log.reasoning?.why && (
                        <div>
                          <h4 className="text-sm font-medium text-neutral-700 mb-1">
                            Reasoning
                          </h4>
                          <p className="text-sm text-neutral-600">{log.reasoning.why}</p>
                        </div>
                      )}

                      {log.changes && (
                        <div>
                          <h4 className="text-sm font-medium text-neutral-700 mb-2">
                            Changes
                          </h4>
                          <div className="space-y-2">
                            {Object.entries(log.changes).map(([key, value]) => (
                              <div key={key} className="text-sm">
                                <span className="font-medium text-neutral-700">{key}:</span>{' '}
                                <span className="text-neutral-600">
                                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {log.undoneAt && (
                        <div className="text-sm text-neutral-500 italic">
                          Undone {formatRelativeTime(log.undoneAt)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

