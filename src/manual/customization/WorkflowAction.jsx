// WorkflowAction Component
// Action configuration UI for workflow steps

import { Input } from '@/common/Input'

const AVAILABLE_ACTIONS = [
  { value: 'set_status', label: 'Set Status', requiresParams: ['status'] },
  { value: 'send_email', label: 'Send Email', requiresParams: ['to', 'subject'] },
  { value: 'call_webhook', label: 'Call Webhook', requiresParams: ['url'] },
  { value: 'pause_campaign', label: 'Pause Campaign', requiresParams: [] },
  { value: 'resume_campaign', label: 'Resume Campaign', requiresParams: [] },
  { value: 'update_budget', label: 'Update Budget', requiresParams: ['amount'] },
  { value: 'create_task', label: 'Create Task', requiresParams: ['title'] }
]

/**
 * WorkflowAction Component
 * 
 * @param {Object} props
 * @param {Object} props.action - Action configuration
 * @param {Function} props.onChange - Change handler
 */
export const WorkflowAction = ({
  action,
  onChange
}) => {
  const actionDef = AVAILABLE_ACTIONS.find(a => a.value === action.type) || AVAILABLE_ACTIONS[0]

  const handleTypeChange = (type) => {
    const newActionDef = AVAILABLE_ACTIONS.find(a => a.value === type)
    const newConfig = {}
    
    // Initialize required params
    if (newActionDef?.requiresParams) {
      newActionDef.requiresParams.forEach(param => {
        newConfig[param] = action.config?.[param] || ''
      })
    }

    onChange({
      ...action,
      type,
      config: newConfig
    })
  }

  const handleConfigChange = (key, value) => {
    onChange({
      ...action,
      config: {
        ...(action.config || {}),
        [key]: value
      }
    })
  }

  const handleDelayChange = (delay) => {
    onChange({
      ...action,
      delay: parseInt(delay) || 0
    })
  }

  return (
    <div className="space-y-4">
      {/* Action Type */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Action Type
        </label>
        <select
          value={action.type || 'set_status'}
          onChange={(e) => handleTypeChange(e.target.value)}
          className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-brand-blue-500 focus:border-brand-blue-500"
        >
          {AVAILABLE_ACTIONS.map(act => (
            <option key={act.value} value={act.value}>
              {act.label}
            </option>
          ))}
        </select>
      </div>

      {/* Action Parameters */}
      {actionDef.requiresParams && actionDef.requiresParams.length > 0 && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-neutral-700">
            Parameters
          </label>
          {actionDef.requiresParams.map(param => (
            <Input
              key={param}
              label={param.charAt(0).toUpperCase() + param.slice(1).replace(/_/g, ' ')}
              value={action.config?.[param] || ''}
              onChange={(e) => handleConfigChange(param, e.target.value)}
              placeholder={`Enter ${param}`}
            />
          ))}
        </div>
      )}

      {/* Delay */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Delay (seconds)
        </label>
        <Input
          type="number"
          min="0"
          value={action.delay || 0}
          onChange={(e) => handleDelayChange(e.target.value)}
          placeholder="0"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Wait this many seconds before executing this action
        </p>
      </div>
    </div>
  )
}

