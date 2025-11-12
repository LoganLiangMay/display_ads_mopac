// Edit Campaign Modal Component
// Modal form for editing existing campaigns

import { useState, useEffect } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { validateCampaignForm } from '@/utils/validation'
import { toast } from '@/common/Toast'

export const EditCampaignModal = ({ isOpen, onClose, campaignId }) => {
  const { campaigns, updateCampaign } = useCampaignStore()
  const campaign = campaigns.find(c => c.id === campaignId)
  
  const [formData, setFormData] = useState({
    name: '',
    budget: {
      daily: '',
      total: ''
    },
    status: 'active'
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  
  // Populate form when campaign changes
  useEffect(() => {
    if (campaign) {
      setFormData({
        name: campaign.name || '',
        budget: {
          daily: campaign.budget?.daily?.toString() || '',
          total: campaign.budget?.total?.toString() || ''
        },
        status: campaign.status || 'active'
      })
    }
  }, [campaign])
  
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
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!campaign) return
    
    // Validate form
    const validation = validateCampaignForm(formData)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }
    
    setLoading(true)
    
    try {
      // Prepare update data
      const updateData = {
        name: formData.name.trim(),
        budget: {
          ...(formData.budget.daily && { daily: Number(formData.budget.daily) }),
          ...(formData.budget.total && { total: Number(formData.budget.total) })
        },
        status: formData.status
      }
      
      // API call
      const updatedCampaign = await campaignAPI.update(campaignId, updateData)
      
      // Update store
      updateCampaign(campaignId, {
        ...updatedCampaign,
        _syncStatus: 'synced'
      })
      
      toast.success('Campaign updated successfully')
      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to update campaign')
      console.error('Failed to update campaign:', err)
    } finally {
      setLoading(false)
    }
  }
  
  if (!campaign) {
    return null
  }
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Campaign">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Campaign Name"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          error={errors.name}
          required
          placeholder="Enter campaign name"
        />
        
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Daily Budget ($)"
            type="number"
            value={formData.budget.daily}
            onChange={(e) => handleChange('budget.daily', e.target.value)}
            error={errors['budget.daily']}
            placeholder="Optional"
            min="10"
            max="10000"
          />
          
          <Input
            label="Total Budget ($)"
            type="number"
            value={formData.budget.total}
            onChange={(e) => handleChange('budget.total', e.target.value)}
            error={errors['budget.total']}
            placeholder="Optional"
            min="100"
            max="100000"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="ended">Ended</option>
          </select>
          {errors.status && (
            <p className="mt-1 text-sm text-error-600">{errors.status}</p>
          )}
        </div>
        
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Update Campaign
          </Button>
        </div>
      </form>
    </Modal>
  )
}

