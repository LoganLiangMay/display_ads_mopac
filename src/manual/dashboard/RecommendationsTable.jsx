// RecommendationsTable Component
// Table format for displaying recommendations with checkboxes and actions

import { useState, useMemo } from 'react'
import React from 'react'
import { useAlertStore } from '@/stores/useAlertStore'
import { agentAPI } from '@/api/agent'
import { Badge } from '@/common/Badge'
import { Button } from '@/common/Button'
import { DataTable } from '@/common/DataTable'
import { Trash2, Play } from 'lucide-react'

const STATUS_CONFIG = {
  warning: {
    label: 'Warning',
    variant: 'warning',
    color: 'bg-warning-100 text-warning-700'
  },
  error: {
    label: 'Critical',
    variant: 'error',
    color: 'bg-error-100 text-error-700'
  },
  info: {
    label: 'Optimize',
    variant: 'info',
    color: 'bg-info-100 text-info-700'
  }
}

/**
 * Get item type from alert
 */
const getItemType = (alert) => {
  if (alert.action?.type === 'pause_campaign' || alert.action?.type === 'retry_sync' || alert.action?.type === 'refresh_campaign') {
    return 'Campaign'
  }
  if (alert.action?.type === 'update_budget') {
    return 'Budget'
  }
  if (alert.action?.type === 'optimize_copy') {
    return 'Campaign'
  }
  return 'Campaign'
}

/**
 * RecommendationsTable Component
 */
export const RecommendationsTable = React.memo(({ onQueueJob }) => {
  const { alerts, dismissAlert } = useAlertStore()
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [isDeleting, setIsDeleting] = useState(false)

  // Sort by newest first (createdAt descending)
  const sortedAlerts = useMemo(() => {
    return [...alerts].sort((a, b) => {
      const aTime = new Date(a.createdAt || 0).getTime()
      const bTime = new Date(b.createdAt || 0).getTime()
      return bTime - aTime
    })
  }, [alerts])

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(new Set(sortedAlerts.map(a => a.id)))
    } else {
      setSelectedIds(new Set())
    }
  }

  const handleSelectRow = (alertId, checked) => {
    const newSelected = new Set(selectedIds)
    if (checked) {
      newSelected.add(alertId)
    } else {
      newSelected.delete(alertId)
    }
    setSelectedIds(newSelected)
  }

  const handleDelete = async () => {
    if (selectedIds.size === 0) return
    
    if (!confirm(`Are you sure you want to delete ${selectedIds.size} recommendation(s)?`)) {
      return
    }

    setIsDeleting(true)
    try {
      await Promise.all(
        Array.from(selectedIds).map(id => agentAPI.dismissAlert(id))
      )
      Array.from(selectedIds).forEach(id => dismissAlert(id))
      setSelectedIds(new Set())
    } catch (err) {
      console.error('Failed to delete recommendations:', err)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleQueueJob = () => {
    if (selectedIds.size === 0) return
    
    const selectedAlerts = sortedAlerts.filter(a => selectedIds.has(a.id))
    if (onQueueJob) {
      onQueueJob(selectedAlerts)
    }
  }

  const handleRowClick = (alert) => {
    // Toggle selection on row click
    const isSelected = selectedIds.has(alert.id)
    handleSelectRow(alert.id, !isSelected)
  }

  const isAllSelected = sortedAlerts.length > 0 && sortedAlerts.every(a => selectedIds.has(a.id))
  const isSomeSelected = sortedAlerts.some(a => selectedIds.has(a.id))

  const columns = useMemo(() => [
    {
      id: 'select',
      header: () => (
        <input
          type="checkbox"
          checked={isAllSelected}
          ref={(input) => {
            if (input) input.indeterminate = isSomeSelected && !isAllSelected
          }}
          onChange={(e) => handleSelectAll(e.target.checked)}
          className="rounded border-neutral-300 text-brand-blue-600 focus:ring-brand-blue-500"
          aria-label="Select all recommendations"
          onClick={(e) => e.stopPropagation()}
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={selectedIds.has(row.original.id)}
          onChange={(e) => {
            e.stopPropagation()
            handleSelectRow(row.original.id, e.target.checked)
          }}
          className="rounded border-neutral-300 text-brand-blue-600 focus:ring-brand-blue-500"
          aria-label={`Select ${row.original.id}`}
          onClick={(e) => e.stopPropagation()}
        />
      ),
      enableSorting: false,
      size: 50
    },
    {
      accessorKey: 'item',
      header: 'Item',
      cell: ({ row }) => (
        <span className="text-sm font-medium text-neutral-900">
          {getItemType(row.original)}
        </span>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const severity = row.original.severity || 'info'
        const config = STATUS_CONFIG[severity] || STATUS_CONFIG.info
        
        return (
          <Badge variant={config.variant} className={config.color}>
            {config.label}
          </Badge>
        )
      }
    },
    {
      accessorKey: 'issue',
      header: 'Issue',
      cell: ({ row }) => (
        <span className="text-sm text-neutral-700">
          {row.original.message}
        </span>
      )
    },
    {
      accessorKey: 'action',
      header: 'Action',
      cell: ({ row }) => (
        <span className="text-sm text-neutral-700">
          {row.original.action?.label || 'View Details'}
        </span>
      )
    }
  ], [selectedIds, isAllSelected, isSomeSelected, sortedAlerts])

  if (sortedAlerts.length === 0) {
    return (
      <div className="text-center py-12 text-neutral-500">
        <p>No recommendations available</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
          <span className="text-sm font-medium text-neutral-700">
            {selectedIds.size} {selectedIds.size === 1 ? 'recommendation' : 'recommendations'} selected
          </span>
          <Button
            onClick={handleDelete}
            variant="secondary"
            size="sm"
            disabled={isDeleting}
            className="flex items-center gap-2 text-error-600 hover:text-error-700 hover:bg-error-50"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <DataTable
          data={sortedAlerts}
          columns={columns}
          onRowClick={handleRowClick}
        />
      </div>

      {/* Queue Job Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleQueueJob}
          variant="primary"
          size="md"
          disabled={selectedIds.size === 0}
          className="flex items-center gap-2"
        >
          <Play className="w-4 h-4" />
          Queue Job
        </Button>
      </div>
    </div>
  )
})

