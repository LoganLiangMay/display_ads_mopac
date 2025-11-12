// WorkflowTrigger Component
// Trigger configuration UI for workflows

import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { Plus, X } from 'lucide-react'

const AVAILABLE_EVENTS = [
  { value: 'campaign_created', label: 'Campaign Created' },
  { value: 'campaign_updated', label: 'Campaign Updated' },
  { value: 'budget_exceeded', label: 'Budget Exceeded' },
  { value: 'roas_below_threshold', label: 'ROAS Below Threshold' },
  { value: 'campaign_paused', label: 'Campaign Paused' },
  { value: 'campaign_resumed', label: 'Campaign Resumed' }
]

/**
 * WorkflowTrigger Component
 * 
 * @param {Object} props
 * @param {Object} props.trigger - Trigger configuration
 * @param {Function} props.onChange - Change handler
 */
export const WorkflowTrigger = ({
  trigger,
  onChange
}) => {
  const handleEventChange = (event) => {
    onChange({
      ...trigger,
      event
    })
  }

  const handleAddCondition = () => {
    onChange({
      ...trigger,
      conditions: [
        ...(trigger.conditions || []),
        { field: '', operator: 'equals', value: '' }
      ]
    })
  }

  const handleUpdateCondition = (index, updates) => {
    const newConditions = [...(trigger.conditions || [])]
    newConditions[index] = { ...newConditions[index], ...updates }
    onChange({
      ...trigger,
      conditions: newConditions
    })
  }

  const handleDeleteCondition = (index) => {
    const newConditions = (trigger.conditions || []).filter((_, i) => i !== index)
    onChange({
      ...trigger,
      conditions: newConditions
    })
  }

  return (
    <div className="space-y-4">
      {/* Event Selection */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          When
        </label>
        <select
          value={trigger.event || 'campaign_created'}
          onChange={(e) => handleEventChange(e.target.value)}
          className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-brand-blue-500 focus:border-brand-blue-500"
        >
          {AVAILABLE_EVENTS.map(event => (
            <option key={event.value} value={event.value}>
              {event.label}
            </option>
          ))}
        </select>
      </div>

      {/* Conditions */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-neutral-700">
            Conditions (optional)
          </label>
          <Button
            onClick={handleAddCondition}
            variant="secondary"
            size="sm"
            className="flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            Add Condition
          </Button>
        </div>

        {(!trigger.conditions || trigger.conditions.length === 0) ? (
          <p className="text-sm text-neutral-500 italic">
            No conditions - workflow will trigger on all events
          </p>
        ) : (
          <div className="space-y-2">
            {trigger.conditions.map((condition, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-neutral-50 rounded-md">
                <select
                  value={condition.field || ''}
                  onChange={(e) => handleUpdateCondition(index, { field: e.target.value })}
                  className="flex-1 px-2 py-1 text-sm border border-neutral-300 rounded focus:ring-brand-blue-500 focus:border-brand-blue-500"
                >
                  <option value="">Select field</option>
                  <option value="budget">Budget</option>
                  <option value="status">Status</option>
                  <option value="roas">ROAS</option>
                  <option value="spend">Spend</option>
                </select>
                <select
                  value={condition.operator || 'equals'}
                  onChange={(e) => handleUpdateCondition(index, { operator: e.target.value })}
                  className="px-2 py-1 text-sm border border-neutral-300 rounded focus:ring-brand-blue-500 focus:border-brand-blue-500"
                >
                  <option value="equals">equals</option>
                  <option value="greater_than">greater than</option>
                  <option value="less_than">less than</option>
                  <option value="contains">contains</option>
                </select>
                <Input
                  value={condition.value || ''}
                  onChange={(e) => handleUpdateCondition(index, { value: e.target.value })}
                  placeholder="Value"
                  className="flex-1"
                  size="sm"
                />
                <button
                  onClick={() => handleDeleteCondition(index)}
                  className="p-1 text-neutral-400 hover:text-error-600"
                  aria-label="Delete condition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

