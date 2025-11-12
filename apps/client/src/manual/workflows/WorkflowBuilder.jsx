// WorkflowBuilder Component
// Visual workflow editor for creating automated workflows

import { useState } from 'react'
import { Trash2, Save, Calendar, Filter, Zap, Bell, ArrowRight } from 'lucide-react'
import { Button } from '@/common/Button'
import { Input } from '@/common/Input'
import { Modal } from '@/common/Modal'

const STEP_TYPES = {
  filter: {
    label: 'Filter',
    icon: Filter,
    description: 'Set conditions for when workflow runs'
  },
  action: {
    label: 'Action',
    icon: Zap,
    description: 'What action to perform'
  },
  notify: {
    label: 'Notify',
    icon: Bell,
    description: 'Who to notify'
  }
}

const ACTION_TYPES = [
  { value: 'pause_campaign', label: 'Pause Campaign' },
  { value: 'resume_campaign', label: 'Resume Campaign' },
  { value: 'update_budget', label: 'Update Budget' },
  { value: 'optimize_copy', label: 'Optimize Copy' }
]

const NOTIFICATION_TYPES = [
  { value: 'email', label: 'Email' },
  { value: 'slack', label: 'Slack' },
  { value: 'webhook', label: 'Webhook' }
]

/**
 * WorkflowBuilder Component
 * Visual workflow editor
 */
export const WorkflowBuilder = () => {
  const [workflowName, setWorkflowName] = useState('')
  const [steps, setSteps] = useState([])
  const [editingStep, setEditingStep] = useState(null)
  const [isStepModalOpen, setIsStepModalOpen] = useState(false)
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false)
  const [schedule, setSchedule] = useState({ enabled: false, frequency: 'daily', time: '09:00' })

  const handleAddStep = (type) => {
    const newStep = {
      id: `step_${Date.now()}`,
      type,
      config: getDefaultConfig(type)
    }
    setSteps([...steps, newStep])
    setEditingStep(newStep)
    setIsStepModalOpen(true)
  }

  const getDefaultConfig = (type) => {
    switch (type) {
      case 'filter':
        return {
          condition: 'roas',
          operator: 'less_than',
          value: 2.0
        }
      case 'action':
        return {
          actionType: 'pause_campaign',
          params: {}
        }
      case 'notify':
        return {
          notificationType: 'email',
          recipients: []
        }
      default:
        return {}
    }
  }

  const handleUpdateStep = (stepId, config) => {
    setSteps(steps.map(step =>
      step.id === stepId ? { ...step, config } : step
    ))
    setIsStepModalOpen(false)
    setEditingStep(null)
  }

  const handleDeleteStep = (stepId) => {
    setSteps(steps.filter(step => step.id !== stepId))
  }

  const handleSave = () => {
    if (!workflowName.trim()) return

    const workflow = {
      id: `workflow_${Date.now()}`,
      name: workflowName.trim(),
      steps,
      schedule,
      createdAt: new Date().toISOString()
    }

    // Save to localStorage (in production, save to backend)
    const savedWorkflows = JSON.parse(localStorage.getItem('workflows') || '[]')
    savedWorkflows.push(workflow)
    localStorage.setItem('workflows', JSON.stringify(savedWorkflows))

    setIsSaveModalOpen(false)
    setWorkflowName('')
    setSteps([])
    setSchedule({ enabled: false, frequency: 'daily', time: '09:00' })
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Workflow Builder</h1>
        <p className="text-neutral-600">Create automated workflows to manage your campaigns</p>
      </div>

      {/* Workflow Name */}
      <div className="mb-6">
        <Input
          label="Workflow Name"
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          placeholder="e.g., Auto-pause low ROAS campaigns"
          className="max-w-md"
        />
      </div>

      {/* Workflow Steps */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-neutral-900">Steps</h2>
          <div className="flex gap-2">
            {Object.entries(STEP_TYPES).map(([type, config]) => {
              const Icon = config.icon
              return (
                <Button
                  key={type}
                  onClick={() => handleAddStep(type)}
                  variant="secondary"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Icon className="w-4 h-4" />
                  Add {config.label}
                </Button>
              )
            })}
          </div>
        </div>

        {steps.length === 0 ? (
          <div className="border-2 border-dashed border-neutral-300 rounded-lg p-12 text-center">
            <p className="text-neutral-600 mb-4">No steps added yet</p>
            <p className="text-neutral-500 text-sm">Add steps to build your workflow</p>
          </div>
        ) : (
          <div className="space-y-4">
            {steps.map((step, index) => {
              const stepConfig = STEP_TYPES[step.type]
              const Icon = stepConfig.icon
              
              return (
                <div
                  key={step.id}
                  className="flex items-center gap-4 p-4 bg-white border border-neutral-200 rounded-lg"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-brand-blue-100 text-brand-blue-600 font-semibold">
                      {index + 1}
                    </div>
                    <Icon className="w-5 h-5 text-neutral-600" />
                    <div>
                      <div className="font-medium text-neutral-900">{stepConfig.label}</div>
                      <div className="text-sm text-neutral-500">{stepConfig.description}</div>
                    </div>
                    {index < steps.length - 1 && (
                      <ArrowRight className="w-5 h-5 text-neutral-400 ml-auto" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => {
                        setEditingStep(step)
                        setIsStepModalOpen(true)
                      }}
                      variant="ghost"
                      size="sm"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDeleteStep(step.id)}
                      variant="ghost"
                      size="sm"
                      className="text-error-600 hover:text-error-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Schedule */}
      <div className="mb-6 p-4 bg-neutral-50 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Schedule
            </h3>
            <p className="text-sm text-neutral-600">When should this workflow run?</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={schedule.enabled}
              onChange={(e) => setSchedule({ ...schedule, enabled: e.target.checked })}
              className="rounded border-neutral-300 text-brand-blue-600 focus:ring-brand-blue-500"
            />
            <span className="text-sm text-neutral-700">Enable schedule</span>
          </label>
        </div>
        
        {schedule.enabled && (
          <div className="flex gap-4">
            <select
              value={schedule.frequency}
              onChange={(e) => setSchedule({ ...schedule, frequency: e.target.value })}
              className="px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
            >
              <option value="hourly">Hourly</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <input
              type="time"
              value={schedule.time}
              onChange={(e) => setSchedule({ ...schedule, time: e.target.value })}
              className="px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
            />
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={() => setIsSaveModalOpen(true)}
          variant="primary"
          disabled={!workflowName.trim() || steps.length === 0}
          className="flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save Workflow
        </Button>
      </div>

      {/* Step Configuration Modal */}
      <Modal
        isOpen={isStepModalOpen}
        onClose={() => {
          setIsStepModalOpen(false)
          setEditingStep(null)
        }}
        title={`Configure ${editingStep ? STEP_TYPES[editingStep.type].label : 'Step'}`}
      >
        {editingStep && (
          <StepConfigForm
            step={editingStep}
            onSave={(config) => handleUpdateStep(editingStep.id, config)}
            onCancel={() => {
              setIsStepModalOpen(false)
              setEditingStep(null)
            }}
          />
        )}
      </Modal>

      {/* Save Confirmation Modal */}
      <Modal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        title="Save Workflow"
      >
        <div className="space-y-4">
          <p className="text-neutral-700">
            Are you sure you want to save "{workflowName}"? This workflow will be available to run automatically.
          </p>
          <div className="flex gap-2 justify-end">
            <Button
              onClick={() => setIsSaveModalOpen(false)}
              variant="secondary"
              size="sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant="primary"
              size="sm"
            >
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

/**
 * Step Configuration Form Component
 */
const StepConfigForm = ({ step, onSave, onCancel }) => {
  const [config, setConfig] = useState(step.config || {})

  const handleSave = () => {
    onSave(config)
  }

  return (
    <div className="space-y-4">
      {step.type === 'filter' && (
        <>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Condition
            </label>
            <select
              value={config.condition || ''}
              onChange={(e) => setConfig({ ...config, condition: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
            >
              <option value="roas">ROAS</option>
              <option value="spend">Spend</option>
              <option value="ctr">CTR</option>
              <option value="conversions">Conversions</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Operator
            </label>
            <select
              value={config.operator || ''}
              onChange={(e) => setConfig({ ...config, operator: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
            >
              <option value="less_than">Less than</option>
              <option value="greater_than">Greater than</option>
              <option value="equals">Equals</option>
            </select>
          </div>
          <div>
            <Input
              label="Value"
              type="number"
              value={config.value || ''}
              onChange={(e) => setConfig({ ...config, value: parseFloat(e.target.value) })}
            />
          </div>
        </>
      )}

      {step.type === 'action' && (
        <>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Action Type
            </label>
            <select
              value={config.actionType || ''}
              onChange={(e) => setConfig({ ...config, actionType: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
            >
              {ACTION_TYPES.map(action => (
                <option key={action.value} value={action.value}>
                  {action.label}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {step.type === 'notify' && (
        <>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Notification Type
            </label>
            <select
              value={config.notificationType || ''}
              onChange={(e) => setConfig({ ...config, notificationType: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
            >
              {NOTIFICATION_TYPES.map(notif => (
                <option key={notif.value} value={notif.value}>
                  {notif.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Input
              label="Recipients (comma-separated)"
              value={config.recipients?.join(', ') || ''}
              onChange={(e) => setConfig({
                ...config,
                recipients: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              placeholder="email@example.com, user@slack.com"
            />
          </div>
        </>
      )}

      <div className="flex gap-2 justify-end pt-4 border-t border-neutral-200">
        <Button onClick={onCancel} variant="secondary" size="sm">
          Cancel
        </Button>
        <Button onClick={handleSave} variant="primary" size="sm">
          Save
        </Button>
      </div>
    </div>
  )
}

