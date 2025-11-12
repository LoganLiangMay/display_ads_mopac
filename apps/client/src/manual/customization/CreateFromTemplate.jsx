// CreateFromTemplate Component
// Wizard for creating campaign from template with transformations

import { useState, useEffect } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { templatesAPI } from '@/api/customization'
import { applyTransformRules } from '@/utils/templateTransformer'
import { toast } from '@/common/Toast'
import { useCampaignStore } from '@/stores/useCampaignStore'

/**
 * CreateFromTemplate Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Object} props.template - Template to use
 */
export const CreateFromTemplate = ({
  isOpen,
  onClose,
  template
}) => {
  const { setCampaigns } = useCampaignStore()
  const [campaignName, setCampaignName] = useState('')
  const [transformRules, setTransformRules] = useState({
    textReplace: {},
    budgetMultiply: 1,
    dateOffset: 0
  })
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (template && isOpen) {
      // Initialize transform rules
      setTransformRules({
        textReplace: {},
        budgetMultiply: 1,
        dateOffset: 0
      })
      setCampaignName('')
      generatePreview()
    }
  }, [template, isOpen])

  const generatePreview = () => {
    if (!template) return

    const transformed = applyTransformRules(
      template.campaignConfig,
      transformRules
    )

    setPreview({
      ...transformed,
      name: campaignName || transformed.name || 'New Campaign'
    })
  }

  useEffect(() => {
    if (template) {
      generatePreview()
    }
  }, [transformRules, campaignName])

  const handleCreate = async () => {
    if (!campaignName.trim()) {
      toast.error('Campaign name is required')
      return
    }

    setLoading(true)
    try {
      const campaign = await templatesAPI.useTemplate(template.id, {
        ...transformRules,
        campaignName: campaignName.trim()
      })

      // Update template lastUsed
      await templatesAPI.update(template.id, {
        lastUsed: new Date().toISOString()
      })

      toast.success('Campaign created from template')
      onClose()
      
      // Refresh campaigns
      // This would typically trigger a refetch
    } catch (err) {
      toast.error('Failed to create campaign from template')
      console.error('Failed to create campaign:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!template) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Create from Template: ${template.name}`}
      className="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Campaign Name */}
        <Input
          label="Campaign Name"
          value={campaignName}
          onChange={(e) => setCampaignName(e.target.value)}
          placeholder="Enter campaign name"
          required
          autoFocus
        />

        {/* Transform Rules */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-neutral-700">Transform Rules</h3>

          {/* Text Replace */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Replace Text
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Find (e.g., 2024)"
                value={transformRules.textReplace.find || ''}
                onChange={(e) => setTransformRules({
                  ...transformRules,
                  textReplace: {
                    ...transformRules.textReplace,
                    find: e.target.value
                  }
                })}
              />
              <Input
                placeholder="Replace with (e.g., 2025)"
                value={transformRules.textReplace.replace || ''}
                onChange={(e) => setTransformRules({
                  ...transformRules,
                  textReplace: {
                    ...transformRules.textReplace,
                    replace: e.target.value
                  }
                })}
              />
            </div>
          </div>

          {/* Budget Multiply */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Multiply Budgets By
            </label>
            <Input
              type="number"
              step="0.1"
              min="0.1"
              value={transformRules.budgetMultiply}
              onChange={(e) => setTransformRules({
                ...transformRules,
                budgetMultiply: parseFloat(e.target.value) || 1
              })}
              placeholder="1.0"
            />
          </div>
        </div>

        {/* Preview */}
        {preview && (
          <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-md">
            <h4 className="text-sm font-medium text-neutral-700 mb-2">Preview</h4>
            <div className="text-sm text-neutral-600 space-y-1">
              <div><strong>Name:</strong> {preview.name}</div>
              {preview.budget && (
                <div><strong>Budget:</strong> ${preview.budget.daily || preview.budget.total || 'N/A'}</div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 justify-end pt-4 border-t border-neutral-200">
          <Button onClick={onClose} variant="secondary" size="sm" disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            variant="primary"
            size="sm"
            disabled={!campaignName.trim() || loading}
          >
            {loading ? 'Creating...' : 'Create Campaign'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

