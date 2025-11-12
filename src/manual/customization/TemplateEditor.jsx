// TemplateEditor Component
// Form for editing template configuration

import { useState, useEffect } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { TextArea } from '@/common/TextArea'
import { Button } from '@/common/Button'
import { useUIStore } from '@/stores/useUIStore'
import { templatesAPI } from '@/api/customization'
import { toast } from '@/common/Toast'

/**
 * TemplateEditor Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Object} props.template - Existing template to edit (optional)
 */
export const TemplateEditor = ({
  isOpen,
  onClose,
  template = null
}) => {
  const { createTemplate, updateTemplate } = useUIStore()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [campaignConfig, setCampaignConfig] = useState({})
  const [transformRules, setTransformRules] = useState([])

  useEffect(() => {
    if (template) {
      setName(template.name || '')
      setDescription(template.description || '')
      setCampaignConfig(template.campaignConfig || {})
      setTransformRules(template.transformRules || [])
    } else {
      setName('')
      setDescription('')
      setCampaignConfig({})
      setTransformRules([])
    }
  }, [template, isOpen])

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Template name is required')
      return
    }

    try {
      const templateData = {
        name: name.trim(),
        description: description.trim() || undefined,
        campaignConfig,
        transformRules
      }

      if (template) {
        await templatesAPI.update(template.id, templateData)
        updateTemplate(template.id, templateData)
        toast.success('Template updated')
      } else {
        const newTemplate = await templatesAPI.create(templateData)
        createTemplate(newTemplate)
        toast.success('Template created')
      }

      onClose()
    } catch (err) {
      toast.error('Failed to save template')
      console.error('Failed to save template:', err)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={template ? 'Edit Template' : 'Create Template'}
      className="max-w-2xl"
    >
      <div className="space-y-4">
        <Input
          label="Template Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Holiday Sale Campaign"
          required
          autoFocus
        />

        <TextArea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe when to use this template..."
          rows={3}
        />

        <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-md">
          <p className="text-sm text-neutral-600 mb-2">
            <strong>Note:</strong> Template configuration will be captured from the current campaign when you save a campaign as a template.
          </p>
          <p className="text-xs text-neutral-500">
            For now, templates are created manually. Full template capture will be added in a future update.
          </p>
        </div>

        <div className="flex gap-2 justify-end pt-4 border-t border-neutral-200">
          <Button onClick={onClose} variant="secondary" size="sm">
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="primary"
            size="sm"
            disabled={!name.trim()}
          >
            {template ? 'Update Template' : 'Create Template'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

