// Create Campaign Modal Component
// Modal form for creating new campaigns

import { useState } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { validateCampaignForm } from '@/utils/validation'
import { toast } from '@/common/Toast'

export const CreateCampaignModal = ({ isOpen, onClose }) => {
  const { addCampaign, verifyCampaign } = useCampaignStore()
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
    
    // Validate form
    const validation = validateCampaignForm(formData)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }
    
    setLoading(true)
    
    try {
      // Prepare campaign data
      const campaignData = {
        name: formData.name.trim(),
        budget: {
          ...(formData.budget.daily && { daily: Number(formData.budget.daily) }),
          ...(formData.budget.total && { total: Number(formData.budget.total) })
        },
        status: formData.status,
        spend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        ctr: 0,
        cpc: 0,
        roas: 0
      }
      
      // API call
      const createdCampaign = await campaignAPI.create(campaignData)
      
      // Optimistic update with real campaign data
      addCampaign({
        ...createdCampaign,
        _syncStatus: 'optimistic'
      })
      
      // Verify after 10 seconds
      setTimeout(async () => {
        try {
          const verified = await campaignAPI.getById(createdCampaign.id)
          verifyCampaign(createdCampaign.id, verified)
        } catch (err) {
          useCampaignStore.getState().updateSyncStatus(createdCampaign.id, 'sync_failed')
        }
      }, 10000)
      
      toast.success('Campaign created successfully')
      onClose()
      resetForm()
    } catch (err) {
      toast.error(err.message || 'Failed to create campaign')
      console.error('Failed to create campaign:', err)
    } finally {
      setLoading(false)
    }
  }
  
  const resetForm = () => {
    setFormData({
      name: '',
      budget: {
        daily: '',
        total: ''
      },
      status: 'active'
    })
    setErrors({})
  }
  
  const handleClose = () => {
    resetForm()
    onClose()
  }
  
  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create Campaign">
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
          <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Create Campaign
          </Button>
        </div>
      </form>
    </Modal>
  )
}

