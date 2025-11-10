// Campaign Table Component
// Displays campaigns in a sortable table with sync status indicators, checkboxes, status dots, action menus, and pagination

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { DataTable } from '@/common/DataTable'
import { StateIndicator } from '@/common/StateIndicator'
import { StatusDot } from '@/common/StatusDot'
import { ActionMenu } from '@/common/ActionMenu'
import { Pagination } from '@/common/Pagination'
import { formatCurrency, formatNumber, formatPercentage, formatROAS } from '@/utils/format'
import { campaignAPI } from '@/api/campaigns'
import { EditCampaignModal } from './EditCampaignModal'
import { toast } from '@/common/Toast'
import { Edit, Trash2, Eye } from 'lucide-react'

export const CampaignTable = ({ campaigns: propCampaigns }) => {
  const navigate = useNavigate()
  const { campaigns: storeCampaigns, loading, error, updateSyncStatus, removeCampaign } = useCampaignStore()
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)
  const [selectedRows, setSelectedRows] = useState(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  
  // Use prop campaigns if provided (filtered), otherwise use store campaigns
  const campaigns = propCampaigns || storeCampaigns
  
  // Paginate campaigns
  const paginatedCampaigns = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    const end = start + itemsPerPage
    return campaigns.slice(start, end)
  }, [campaigns, currentPage, itemsPerPage])
  
  const totalPages = Math.ceil(campaigns.length / itemsPerPage)
  
  // Handle select all checkbox
  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedRows(new Set(paginatedCampaigns.map(c => c.id)))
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
  
  const isAllSelected = paginatedCampaigns.length > 0 && paginatedCampaigns.every(c => selectedRows.has(c.id))
  const isSomeSelected = paginatedCampaigns.some(c => selectedRows.has(c.id))
  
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
      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
        <DataTable
          data={paginatedCampaigns}
          columns={columns}
          loading={loading}
          error={error}
          onRowClick={handleRowClick}
        />
        
        {campaigns.length > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={campaigns.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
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
}

