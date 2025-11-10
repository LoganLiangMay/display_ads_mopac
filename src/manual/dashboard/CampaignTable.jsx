// Campaign Table Component
// Displays campaigns in a sortable table with sync status indicators

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { DataTable } from '@/common/DataTable'
import { StateIndicator } from '@/common/StateIndicator'
import { Badge } from '@/common/Badge'
import { formatCurrency, formatNumber, formatPercentage, formatROAS } from '@/utils/format'
import { campaignAPI } from '@/api/campaigns'
import { EditCampaignModal } from './EditCampaignModal'
import { toast } from '@/common/Toast'

export const CampaignTable = () => {
  const navigate = useNavigate()
  const { campaigns, loading, error, updateSyncStatus, removeCampaign } = useCampaignStore()
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)
  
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
  
  const handleEdit = (e, campaignId) => {
    e.stopPropagation()
    setSelectedCampaignId(campaignId)
    setEditModalOpen(true)
  }
  
  const handleDelete = async (e, campaignId) => {
    e.stopPropagation()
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
  
  const columns = useMemo(() => [
    {
      accessorKey: '_syncStatus',
      header: '',
      cell: ({ row }) => (
        <StateIndicator
          status={row.original._syncStatus || 'synced'}
          onRetry={() => handleRetry(row.original.id)}
        />
      ),
      enableSorting: false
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
      accessorKey: 'budget.daily',
      header: 'Daily Budget',
      cell: ({ row }) => {
        const budget = row.original.budget
        if (budget?.daily) {
          return formatCurrency(budget.daily)
        }
        if (budget?.total) {
          return `Total: ${formatCurrency(budget.total)}`
        }
        return '-'
      }
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status || 'active'
        const variantMap = {
          active: 'success',
          paused: 'warning',
          ended: 'neutral'
        }
        return (
          <Badge variant={variantMap[status] || 'neutral'}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        )
      }
    },
    {
      accessorKey: 'spend',
      header: 'Spend',
      cell: ({ row }) => formatCurrency(row.original.spend || 0)
    },
    {
      accessorKey: 'impressions',
      header: 'Impressions',
      cell: ({ row }) => formatNumber(row.original.impressions || 0)
    },
    {
      accessorKey: 'clicks',
      header: 'Clicks',
      cell: ({ row }) => formatNumber(row.original.clicks || 0)
    },
    {
      accessorKey: 'ctr',
      header: 'CTR',
      cell: ({ row }) => formatPercentage(row.original.ctr || 0)
    },
    {
      accessorKey: 'roas',
      header: 'ROAS',
      cell: ({ row }) => formatROAS(row.original.roas || 0)
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => handleEdit(e, row.original.id)}
            className="text-primary-600 hover:text-primary-700 text-sm"
          >
            Edit
          </button>
          <button
            onClick={(e) => handleDelete(e, row.original.id)}
            className="text-error-600 hover:text-error-700 text-sm"
          >
            Delete
          </button>
        </div>
      ),
      enableSorting: false
    }
  ], [])
  
  return (
    <>
      <DataTable
        data={campaigns}
        columns={columns}
        loading={loading}
        error={error}
        onRowClick={handleRowClick}
      />
      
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

