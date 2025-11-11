// Campaign Table Component
// Displays campaigns in a sortable table with sync status indicators, checkboxes, status dots, action menus, and pagination

import { useMemo, useState, useEffect } from 'react'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { useUIStore } from '@/stores/useUIStore'
import { DataTable } from '@/common/DataTable'
import { VirtualizedTable } from '@/common/VirtualizedTable'
import { StateIndicator } from '@/common/StateIndicator'
import { StatusDot } from '@/common/StatusDot'
import { ActionMenu } from '@/common/ActionMenu'
import { Pagination } from '@/common/Pagination'
import { ColumnChooserModal } from '@/common/ColumnChooserModal'
import { CustomColumnBuilder } from '@/common/CustomColumnBuilder'
import { formatCurrency, formatNumber, formatPercentage, formatROAS } from '@/utils/format'
import { calculateMetric } from '@/utils/metricCalculator'
import { campaignAPI } from '@/api/campaigns'
import { EditCampaignModal } from './EditCampaignModal'
import { BulkEditModal } from '@/manual/campaign-builder/BulkEditModal'
import { toast } from '@/common/Toast'
import { Button } from '@/common/Button'
import { Edit, Trash2, Eye, Pause, Play, Settings, Plus, Copy } from 'lucide-react'
import { ROUTES } from '@/constants/routes'

export const CampaignTable = React.memo(({ campaigns: propCampaigns }) => {
  const navigate = useNavigate()
  const TABLE_ID = 'campaigns-table'
  
  const { 
    campaigns: storeCampaigns, 
    loading, 
    error, 
    updateSyncStatus, 
    removeCampaign,
    updateCampaign,
    selectedCampaignIds,
    selectCampaign,
    deselectCampaign,
    selectAll,
    deselectAll,
    pagination,
    setCampaigns,
    setLoading
  } = useCampaignStore()
  
  const { 
    getColumnVisibility, 
    getColumnOrder,
    columnOrders,
    customMetrics,
    getCustomColumns,
    createColumn
  } = useUIStore()
  
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [bulkEditModalOpen, setBulkEditModalOpen] = useState(false)
  const [columnChooserOpen, setColumnChooserOpen] = useState(false)
  const [customColumnBuilderOpen, setCustomColumnBuilderOpen] = useState(false)
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)
  const [selectedRows, setSelectedRows] = useState(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const [allCampaigns, setAllCampaigns] = useState([]) // Accumulated campaigns for virtual scrolling
  const [visibleColumnIds, setVisibleColumnIds] = useState(() => {
    const saved = getColumnVisibility(TABLE_ID)
    return saved || null // null means show all
  })
  
  // Use prop campaigns if provided (filtered), otherwise use store campaigns
  const campaigns = propCampaigns || storeCampaigns
  
  // Sync column visibility from store
  useEffect(() => {
    const savedVisibility = getColumnVisibility(TABLE_ID)
    if (savedVisibility) {
      setVisibleColumnIds(savedVisibility)
    }
  }, [getColumnVisibility])
  
  // Accumulate campaigns for virtual scrolling (when using pagination)
  useMemo(() => {
    if (campaigns.length > 0) {
      setAllCampaigns(prev => {
        // Merge new campaigns, avoiding duplicates
        const existingIds = new Set(prev.map(c => c.id))
        const newCampaigns = campaigns.filter(c => !existingIds.has(c.id))
        return [...prev, ...newCampaigns]
      })
    }
  }, [campaigns])
  
  // Load more campaigns when scrolling
  const handleLoadMore = async () => {
    if (loading || !pagination.hasMore) return
    
    setLoading(true)
    try {
      const nextPage = currentPage + 1
      const response = await campaignAPI.getAll({ page: nextPage, limit: 50 })
      const newCampaigns = response.campaigns || []
      setCampaigns([...campaigns, ...newCampaigns], response.pagination)
      setCurrentPage(nextPage)
    } catch (err) {
      console.error('Failed to load more campaigns:', err)
    } finally {
      setLoading(false)
    }
  }
  
  // Use accumulated campaigns for virtual scrolling, or current campaigns for small datasets
  const displayCampaigns = allCampaigns.length > campaigns.length ? allCampaigns : campaigns
  
  // Handle select all checkbox
  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedRows(new Set(displayCampaigns.map(c => c.id)))
    } else {
      setSelectedRows(new Set())
    }
  }
  
  // Handle individual row checkbox
  const handleRowSelect = (campaignId, checked) => {
    const newSelected = new Set(selectedRows)
    if (checked) {
      newSelected.add(campaignId)
    } else {
      newSelected.delete(campaignId)
    }
    setSelectedRows(newSelected)
  }
  
  const handleRetry = async (campaignId) => {
    try {
      updateSyncStatus(campaignId, 'syncing')
      await campaignAPI.getById(campaignId)
      updateSyncStatus(campaignId, 'synced')
    } catch (err) {
      updateSyncStatus(campaignId, 'sync_failed')
      console.error('Failed to retry sync:', err)
    }
  }
  
  const handleRowClick = (campaign) => {
    navigate(`/campaigns/${campaign.id}`)
  }
  
  const handleEdit = (campaignId) => {
    setSelectedCampaignId(campaignId)
    setEditModalOpen(true)
  }
  
  const handleDelete = async (campaignId) => {
    if (!confirm('Are you sure you want to delete this campaign?')) {
      return
    }
    
    try {
      await campaignAPI.delete(campaignId)
      removeCampaign(campaignId)
      toast.success('Campaign deleted successfully')
    } catch (err) {
      toast.error(err.message || 'Failed to delete campaign')
      console.error('Failed to delete campaign:', err)
    }
  }
  
  const handleViewDetails = (campaignId) => {
    navigate(`/campaigns/${campaignId}`)
  }

  // Bulk actions
  const handleBulkPause = async () => {
    const selectedIds = Array.from(selectedRows)
    try {
      await Promise.all(
        selectedIds.map(id => campaignAPI.update(id, { status: 'paused' }))
      )
      selectedIds.forEach(id => {
        updateCampaign(id, { status: 'paused' })
      })
      toast.success(`${selectedIds.length} campaign(s) paused`)
      setSelectedRows(new Set())
      deselectAll()
    } catch (err) {
      toast.error('Failed to pause campaigns')
      console.error('Failed to pause campaigns:', err)
    }
  }

  const handleBulkResume = async () => {
    const selectedIds = Array.from(selectedRows)
    try {
      await Promise.all(
        selectedIds.map(id => campaignAPI.update(id, { status: 'active' }))
      )
      selectedIds.forEach(id => {
        updateCampaign(id, { status: 'active' })
      })
      toast.success(`${selectedIds.length} campaign(s) resumed`)
      setSelectedRows(new Set())
      deselectAll()
    } catch (err) {
      toast.error('Failed to resume campaigns')
      console.error('Failed to resume campaigns:', err)
    }
  }

  const handleBulkDelete = async () => {
    const selectedIds = Array.from(selectedRows)
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} campaign(s)?`)) {
      return
    }
    
    try {
      await Promise.all(
        selectedIds.map(id => campaignAPI.delete(id))
      )
      selectedIds.forEach(id => {
        removeCampaign(id)
      })
      toast.success(`${selectedIds.length} campaign(s) deleted`)
      setSelectedRows(new Set())
      deselectAll()
    } catch (err) {
      toast.error('Failed to delete campaigns')
      console.error('Failed to delete campaigns:', err)
    }
  }
  
  const handleBulkCreate = () => {
    const selectedCampaigns = campaigns.filter(c => selectedRows.has(c.id))
    if (selectedCampaigns.length === 0) {
      toast.error('Please select campaigns to duplicate')
      return
    }
    // Store selected campaigns in sessionStorage for BulkCreateWizard
    sessionStorage.setItem('bulkCreateCampaigns', JSON.stringify(selectedCampaigns))
    navigate(ROUTES.CAMPAIGN_BUILDER)
  }
  
  const handleBulkEdit = () => {
    if (selectedRows.size === 0) {
      toast.error('Please select campaigns to edit')
      return
    }
    setBulkEditModalOpen(true)
  }
  
  const isAllSelected = displayCampaigns.length > 0 && displayCampaigns.every(c => selectedRows.has(c.id))
  const isSomeSelected = displayCampaigns.some(c => selectedRows.has(c.id))
  const hasSelection = selectedRows.size > 0
  
  // Get all column definitions
  const allColumns = useMemo(() => [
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
          aria-label="Select all campaigns"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={selectedRows.has(row.original.id)}
          onChange={(e) => {
            e.stopPropagation()
            handleRowSelect(row.original.id, e.target.checked)
          }}
          onClick={(e) => e.stopPropagation()}
          className="rounded border-neutral-300 text-brand-blue-600 focus:ring-brand-blue-500"
          aria-label={`Select ${row.original.name}`}
        />
      ),
      enableSorting: false,
      size: 50
    },
    {
      accessorKey: 'name',
      header: 'Campaign Name',
      cell: ({ row }) => (
        <div className="min-w-0 max-w-[200px]">
          <div 
            className="font-medium text-neutral-900 truncate" 
            title={row.original.name}
          >
            {row.original.name}
          </div>
          {row.original._createdBy === 'agent' && (
            <div className="text-xs text-neutral-500 mt-0.5 truncate">🤖 Created by Agent</div>
          )}
        </div>
      ),
      size: 200
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status || 'active'
        return (
          <div className="flex items-center gap-2">
            <StatusDot status={status} />
            <span className="text-sm text-neutral-700 capitalize">{status}</span>
          </div>
        )
      }
    },
    {
      accessorKey: 'spend',
      header: 'Spend',
      cell: ({ row }) => formatCurrency(row.original.spend || 0)
    },
    {
      accessorKey: 'conversions',
      header: 'Conversions',
      cell: ({ row }) => formatNumber(row.original.conversions || 0)
    },
    {
      accessorKey: 'roas',
      header: 'ROAS',
      cell: ({ row }) => formatROAS(row.original.roas || 0)
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div onClick={(e) => e.stopPropagation()}>
          <ActionMenu
            actions={[
              {
                id: 'view',
                label: 'View Details',
                icon: Eye,
                onClick: () => handleViewDetails(row.original.id)
              },
              {
                id: 'edit',
                label: 'Edit',
                icon: Edit,
                onClick: () => handleEdit(row.original.id)
              },
              {
                id: 'delete',
                label: 'Delete',
                icon: Trash2,
                onClick: () => handleDelete(row.original.id)
              }
            ]}
          />
        </div>
      ),
      enableSorting: false,
      size: 50
    },
    // Add custom metric columns
    ...customMetrics.map(metric => ({
      id: `metric_${metric.id}`,
      header: metric.name,
      cell: ({ row }) => {
        // Prepare data context for metric calculation
        const dataContext = {
          google_revenue: row.original.google_revenue || 0,
          google_spend: row.original.google_spend || row.original.spend || 0,
          meta_revenue: row.original.meta_revenue || 0,
          meta_spend: row.original.meta_spend || 0,
          conversions: row.original.conversions || 0,
          clicks: row.original.clicks || 0,
          impressions: row.original.impressions || 0,
          roas: row.original.roas || 0,
          spend: row.original.spend || 0
        }
        
        const value = calculateMetric(metric, dataContext)
        
        if (value === null) {
          return <span className="text-neutral-400">-</span>
        }
        
        // Format based on metric format
        if (metric.format === 'currency') {
          return formatCurrency(value)
        }
        if (metric.format === 'percent') {
          return formatPercentage(value)
        }
        if (metric.format === 'multiplier') {
          return `${value.toFixed(metric.decimals)}x`
        }
        return value.toFixed(metric.decimals)
      },
      accessorFn: (row) => {
        const dataContext = {
          google_revenue: row.google_revenue || 0,
          google_spend: row.google_spend || row.spend || 0,
          meta_revenue: row.meta_revenue || 0,
          meta_spend: row.meta_spend || 0,
          conversions: row.conversions || 0,
          clicks: row.clicks || 0,
          impressions: row.impressions || 0,
          roas: row.roas || 0,
          spend: row.spend || 0
        }
        return calculateMetric(metric, dataContext) || 0
      }
    })),
    // Add custom table columns
    ...getCustomColumns(TABLE_ID).map(column => ({
      id: `custom_${column.id}`,
      header: column.name,
      cell: ({ row }) => {
        // Prepare data context for column calculation
        const dataContext = {
          spend: row.original.spend || 0,
          conversions: row.original.conversions || 0,
          clicks: row.original.clicks || 0,
          impressions: row.original.impressions || 0,
          roas: row.original.roas || 0,
          budget: row.original.budget || 0
        }
        
        const value = calculateMetric(column, dataContext)
        
        if (value === null) {
          return <span className="text-neutral-400">-</span>
        }
        
        // Format based on column format
        if (column.format === 'currency') {
          return formatCurrency(value)
        }
        if (column.format === 'percent') {
          return formatPercentage(value)
        }
        if (column.format === 'text') {
          return String(value)
        }
        return value.toFixed(column.decimals)
      },
      accessorFn: (row) => {
        const dataContext = {
          spend: row.spend || 0,
          conversions: row.conversions || 0,
          clicks: row.clicks || 0,
          impressions: row.impressions || 0,
          roas: row.roas || 0,
          budget: row.budget || 0
        }
        return calculateMetric(column, dataContext) || 0
      }
    }))
  ], [selectedRows, isAllSelected, isSomeSelected, customMetrics])
  
  // Filter columns based on visibility
  const columns = useMemo(() => {
    if (!visibleColumnIds) {
      // Show all columns if no visibility preference
      return allColumns
    }
    
    // Filter columns based on visibility
    return allColumns.filter(col => {
      const columnId = col.id || col.accessorKey
      // Always show select and actions columns
      if (columnId === 'select' || columnId === 'actions') {
        return true
      }
      return visibleColumnIds.includes(columnId)
    })
  }, [allColumns, visibleColumnIds])
  
  // Handle column visibility change
  const handleColumnVisibilityChange = (newVisibleIds) => {
    setVisibleColumnIds(newVisibleIds)
  }
  
  // Handle column order change
  const handleColumnOrderChange = (newOrder) => {
    // Order is handled by ColumnChooserModal and stored in useUIStore
    // We just need to re-render
  }
  
  // Get default columns (all except select and actions)
  const defaultColumns = useMemo(() => {
    return allColumns
      .filter(col => {
        const columnId = col.id || col.accessorKey
        return columnId !== 'select' && columnId !== 'actions'
      })
      .map(col => col.id || col.accessorKey)
  }, [allColumns])
  
  return (
    <>
      {/* Bulk Actions Toolbar */}
      {hasSelection && (
        <div className="mb-4 p-4 bg-neutral-50 border border-neutral-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-neutral-700">
              {selectedRows.size} {selectedRows.size === 1 ? 'campaign' : 'campaigns'} selected
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleBulkCreate}
              variant="secondary"
              size="sm"
              disabled={!hasSelection}
              className="flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Duplicate
            </Button>
            <Button
              onClick={handleBulkEdit}
              variant="secondary"
              size="sm"
              disabled={!hasSelection}
              className="flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit
            </Button>
            <Button
              onClick={handleBulkResume}
              variant="secondary"
              size="sm"
              disabled={!hasSelection}
              className="flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Resume
            </Button>
            <Button
              onClick={handleBulkPause}
              variant="secondary"
              size="sm"
              disabled={!hasSelection}
              className="flex items-center gap-2"
            >
              <Pause className="w-4 h-4" />
              Pause
            </Button>
            <Button
              onClick={handleBulkDelete}
              variant="secondary"
              size="sm"
              disabled={!hasSelection}
              className="flex items-center gap-2 text-error-600 hover:text-error-700 hover:bg-error-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
          </div>
        </div>
      )}
      
      {/* Column Management Buttons */}
      <div className="mb-4 flex flex-col sm:flex-row justify-end gap-2">
        <Button
          onClick={() => setCustomColumnBuilderOpen(true)}
          variant="secondary"
          size="sm"
          className="flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Custom Column</span>
          <span className="sm:hidden">Add Column</span>
        </Button>
        <Button
          onClick={() => setColumnChooserOpen(true)}
          variant="secondary"
          size="sm"
          className="flex items-center justify-center gap-2"
        >
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">Manage Columns</span>
          <span className="sm:hidden">Columns</span>
        </Button>
      </div>
      
      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
        {/* Use virtual scrolling for large datasets (>100 campaigns), regular table for small datasets */}
        {displayCampaigns.length > 100 ? (
            <VirtualizedTable
            data={displayCampaigns}
            columns={columns}
            estimateSize={60}
            overscan={5}
            onLoadMore={handleLoadMore}
            hasMore={pagination?.hasMore || false}
            loading={loading}
            error={error}
            onRowClick={handleRowClick}
            onRetry={() => {
              campaignAPI.getAll({ page: 1, limit: 50 }).then(response => {
                setCampaigns(response.campaigns || [], response.pagination)
              })
            }}
            onCreate={() => {}}
          />
        ) : (
          <>
            <DataTable
              data={displayCampaigns}
              columns={columns}
              loading={loading}
              error={error}
              onRowClick={handleRowClick}
            />
            
            {/* Pagination for small datasets */}
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-4 flex justify-center">
                <Pagination
                  currentPage={currentPage}
                  totalPages={pagination.totalPages}
                  totalItems={pagination.total}
                  itemsPerPage={pagination.limit}
                  onPageChange={(page) => {
                    setCurrentPage(page)
                    // Load page data
                    campaignAPI.getAll({ page, limit: pagination.limit }).then(response => {
                      setCampaigns(response.campaigns || [], response.pagination)
                    })
                  }}
                />
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Column Chooser Modal */}
      <ColumnChooserModal
        isOpen={columnChooserOpen}
        onClose={() => setColumnChooserOpen(false)}
        columns={allColumns}
        visibleColumnIds={visibleColumnIds || allColumns.map(col => col.id || col.accessorKey)}
        onColumnVisibilityChange={handleColumnVisibilityChange}
        onColumnOrderChange={handleColumnOrderChange}
        defaultColumns={defaultColumns}
        tableId={TABLE_ID}
      />

      {/* Custom Column Builder Modal */}
      <CustomColumnBuilder
        isOpen={customColumnBuilderOpen}
        onClose={() => setCustomColumnBuilderOpen(false)}
        onSave={(column) => {
          createColumn(TABLE_ID, column)
          setCustomColumnBuilderOpen(false)
        }}
      />
      
      <EditCampaignModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false)
          setSelectedCampaignId(null)
        }}
        campaignId={selectedCampaignId}
      />
      
      <BulkEditModal
        isOpen={bulkEditModalOpen}
        onClose={() => {
          setBulkEditModalOpen(false)
          setSelectedRows(new Set())
          deselectAll()
        }}
        selectedCampaignIds={Array.from(selectedRows)}
      />
    </>
  )
}, (prevProps, nextProps) => {
  // Custom comparison: only re-render if campaigns array reference changes
  return prevProps.campaigns === nextProps.campaigns
})

