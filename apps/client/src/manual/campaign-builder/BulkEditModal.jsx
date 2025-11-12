// Bulk Edit Modal Component
// Edit common fields for multiple campaigns

import { useState } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { toast } from '@/common/Toast'

/**
 * BulkEditModal Component
 * @param {Object} props
 * @param {boolean} props.isOpen - Modal open state
 * @param {Function} props.onClose - Close handler
 * @param {Array} props.selectedCampaignIds - Array of campaign IDs to edit
 */
export const BulkEditModal = ({ isOpen, onClose, selectedCampaignIds = [] }) => {
  const { campaigns, updateCampaign } = useCampaignStore()
  const [formData, setFormData] = useState({
    budget: {
      daily: ''
    },
    status: ''
  })
  const [loading, setLoading] = useState(false)
  
  const selectedCampaigns = campaigns.filter(c => selectedCampaignIds.includes(c.id))
  
  const handleChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (selectedCampaignIds.length === 0) {
      toast.error('No campaigns selected')
      return
    }
    
    setLoading(true)
    
    try {
      const updates = {}
      if (formData.budget.daily) {
        updates.budget = { daily: parseFloat(formData.budget.daily) }
      }
      if (formData.status) {
        updates.status = formData.status
      }
      
      // Update all selected campaigns
      await Promise.all(
        selectedCampaignIds.map(id => campaignAPI.update(id, updates))
      )
      
      // Update store
      selectedCampaignIds.forEach(id => {
        updateCampaign(id, updates)
      })
      
      toast.success(`${selectedCampaignIds.length} campaign(s) updated successfully`)
      onClose()
      setFormData({ budget: { daily: '' }, status: '' })
    } catch (error) {
      toast.error(error.message || 'Failed to update campaigns')
      console.error('Failed to bulk update campaigns:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Bulk Edit (${selectedCampaignIds.length} campaigns)`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-neutral-600 mb-4">
          The following changes will be applied to {selectedCampaignIds.length} campaign(s):
        </p>
        
        <div className="space-y-2 mb-4">
          {selectedCampaigns.slice(0, 5).map(campaign => (
            <div key={campaign.id} className="text-sm text-neutral-700">
              • {campaign.name}
            </div>
          ))}
          {selectedCampaigns.length > 5 && (
            <div className="text-sm text-neutral-500">
              ...and {selectedCampaigns.length - 5} more
            </div>
          )}
        </div>
        
        <Input
          label="Daily Budget ($)"
          type="number"
          value={formData.budget.daily}
          onChange={(e) => handleChange('budget.daily', e.target.value)}
          placeholder="Leave empty to keep current"
          min="0.01"
          step="0.01"
        />
        
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="">Keep current</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="ended">Ended</option>
          </select>
        </div>
        
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Apply Changes
          </Button>
        </div>
      </form>
    </Modal>
  )
}

