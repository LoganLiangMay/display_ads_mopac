// WorkflowStep Component
// Individual step in a workflow

import { useState } from 'react'
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/common/Button'
import { WorkflowAction } from './WorkflowAction'

/**
 * WorkflowStep Component
 * 
 * @param {Object} props
 * @param {Object} props.step - Step configuration
 * @param {number} props.stepNumber - Step number (1-based)
 * @param {Function} props.onUpdate - Update handler
 * @param {Function} props.onDelete - Delete handler
 */
export const WorkflowStep = ({
  step,
  stepNumber,
  onUpdate,
  onDelete
}) => {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <div className="border border-neutral-200 rounded-lg">
      {/* Step Header */}
      <div className="flex items-center justify-between p-3 bg-neutral-50 border-b border-neutral-200">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-brand-blue-100 text-brand-blue-700 text-xs font-medium">
            {stepNumber}
          </div>
          <span className="text-sm font-medium text-neutral-700 capitalize">
            {step.type?.replace(/_/g, ' ') || 'Action'}
          </span>
          {step.delay > 0 && (
            <span className="text-xs text-neutral-500">
              (Wait {step.delay}s)
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-neutral-400 hover:text-neutral-600"
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={onDelete}
            className="p-1 text-neutral-400 hover:text-error-600"
            aria-label="Delete step"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Step Content */}
      {isExpanded && (
        <div className="p-4">
          <WorkflowAction
            action={step}
            onChange={onUpdate}
          />
        </div>
      )}
    </div>
  )
}

