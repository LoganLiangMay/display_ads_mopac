// WorkflowBuilder Component
// Visual workflow editor for creating automated workflows

import { useState } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { WorkflowStep } from './WorkflowStep'
import { WorkflowTrigger } from './WorkflowTrigger'
import { WorkflowAction } from './WorkflowAction'
import { Plus, Save, Play } from 'lucide-react'
import { toast } from '@/common/Toast'

/**
 * WorkflowBuilder Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onSave - Callback when workflow is saved
 * @param {Object} props.existingWorkflow - Existing workflow to edit (optional)
 */
export const WorkflowBuilder = ({
  isOpen,
  onClose,
  onSave,
  existingWorkflow = null
}) => {
  const [name, setName] = useState(existingWorkflow?.name || '')
  const [trigger, setTrigger] = useState(existingWorkflow?.trigger || {
    event: 'campaign_created',
    conditions: []
  })
  const [actions, setActions] = useState(existingWorkflow?.actions || [])
  const [isActive, setIsActive] = useState(existingWorkflow?.isActive ?? false)

  const handleAddAction = () => {
    setActions([...actions, {
      type: 'set_status',
      config: {},
      delay: 0
    }])
  }

  const handleUpdateAction = (index, updates) => {
    const newActions = [...actions]
    newActions[index] = { ...newActions[index], ...updates }
    setActions(newActions)
  }

  const handleDeleteAction = (index) => {
    setActions(actions.filter((_, i) => i !== index))
  }

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Workflow name is required')
      return
    }

    if (actions.length === 0) {
      toast.error('At least one action is required')
      return
    }

    const workflow = {
      id: existingWorkflow?.id || `workflow_${Date.now()}`,
      name: name.trim(),
      trigger,
      actions,
      isActive
    }

    onSave(workflow)
    handleClose()
  }

  const handleTest = () => {
    toast.info('Workflow testing will be available soon')
  }

  const handleClose = () => {
    setName('')
    setTrigger({ event: 'campaign_created', conditions: [] })
    setActions([])
    setIsActive(false)
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={existingWorkflow ? 'Edit Workflow' : 'Create Workflow'}
      className="max-w-4xl"
    >
      <div className="space-y-6">
        {/* Basic Info */}
        <Input
          label="Workflow Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Compliance Approval Workflow"
          required
          autoFocus
        />

        {/* Trigger */}
        <div>
          <h3 className="text-sm font-medium text-neutral-700 mb-3">Trigger</h3>
          <WorkflowTrigger
            trigger={trigger}
            onChange={setTrigger}
          />
        </div>

        {/* Actions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-neutral-700">Actions</h3>
            <Button
              onClick={handleAddAction}
              variant="secondary"
              size="sm"
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Action
            </Button>
          </div>

          {actions.length === 0 ? (
            <div className="p-8 text-center border border-neutral-200 rounded-lg">
              <p className="text-neutral-600 mb-4">No actions yet</p>
              <Button onClick={handleAddAction} variant="secondary" size="sm">
                Add First Action
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {actions.map((action, index) => (
                <WorkflowStep
                  key={index}
                  step={action}
                  stepNumber={index + 1}
                  onUpdate={(updates) => handleUpdateAction(index, updates)}
                  onDelete={() => handleDeleteAction(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Active Toggle */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="workflow-active"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded border-neutral-300 text-brand-blue-600 focus:ring-brand-blue-500"
          />
          <label htmlFor="workflow-active" className="text-sm text-neutral-700">
            Activate workflow immediately
          </label>
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end pt-4 border-t border-neutral-200">
          <Button onClick={handleClose} variant="secondary" size="sm">
            Cancel
          </Button>
          <Button
            onClick={handleTest}
            variant="secondary"
            size="sm"
            className="flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            Test Workflow
          </Button>
          <Button
            onClick={handleSave}
            variant="primary"
            size="sm"
            disabled={!name.trim() || actions.length === 0}
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {existingWorkflow ? 'Update Workflow' : 'Save Workflow'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

