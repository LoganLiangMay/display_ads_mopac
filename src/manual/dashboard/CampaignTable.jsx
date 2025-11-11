// Campaign Table Component
// Displays campaigns in a sortable table with sync status indicators, checkboxes, status dots, action menus, and pagination

import { useMemo, useState } from 'react'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { DataTable } from '@/common/DataTable'
import { VirtualizedTable } from '@/common/VirtualizedTable'
import { StateIndicator } from '@/common/StateIndicator'
import { StatusDot } from '@/common/StatusDot'
import { ActionMenu } from '@/common/ActionMenu'
import { Pagination } from '@/common/Pagination'
import { formatCurrency, formatNumber, formatPercentage, formatROAS } from '@/utils/format'
import { campaignAPI } from '@/api/campaigns'
import { EditCampaignModal } from './EditCampaignModal'
import { toast } from '@/common/Toast'
import { Button } from '@/common/Button'
import { Edit, Trash2, Eye, Pause, Play } from 'lucide-react'

export const CampaignTable = React.memo(({ campaigns: propCampaigns }) => {
  const navigate = useNavigate()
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
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)
  const [selectedRows, setSelectedRows] = useState(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const [allCampaigns, setAllCampaigns] = useState([]) // Accumulated campaigns for virtual scrolling
  
  // Use prop campaigns if provided (filtered), otherwise use store campaigns
  const campaigns = propCampaigns || storeCampaigns
  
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
  
  const isAllSelected = displayCampaigns.length > 0 && displayCampaigns.every(c => selectedRows.has(c.id))
  const isSomeSelected = displayCampaigns.some(c => selectedRows.has(c.id))
  const hasSelection = selectedRows.size > 0
  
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
        <div>
          <div className="font-medium text-neutral-900">{row.original.name}</div>
          {row.original._createdBy === 'agent' && (
            <div className="text-xs text-neutral-500 mt-0.5">🤖 Created by Agent</div>
          )}
        </div>
      )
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
    }
  ], [selectedRows, isAllSelected, isSomeSelected])
  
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
      
      <EditCampaignModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false)
          setSelectedCampaignId(null)
        }}
        campaignId={selectedCampaignId}
      />
    </>
  )
}, (prevProps, nextProps) => {
  // Custom comparison: only re-render if campaigns array reference changes
  return prevProps.campaigns === nextProps.campaigns
})

