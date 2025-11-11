// Step Progress Bar Component
// Shows 11-step progress indicator with completion status

import React from 'react'
import { Check } from 'lucide-react'

const STEP_LABELS = [
  'Objective',
  'Type',
  'Outcomes',
  'Name',
  'Bidding',
  'Acquisition',
  'URL',
  'Keywords',
  'Ad',
  'Budget',
  'Preview'
]

/**
 * StepProgressBar Component
 * @param {Object} props
 * @param {number} props.currentStep - Current active step (1-11)
 * @param {number} props.totalSteps - Total number of steps (11)
 */
export const StepProgressBar = ({ currentStep = 1, totalSteps = 11 }) => {
  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between">
        {STEP_LABELS.map((label, index) => {
          const stepNumber = index + 1
          const isCompleted = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep
          
          return (
            <React.Fragment key={stepNumber}>
              {/* Step Circle */}
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`
                    flex items-center justify-center
                    w-10 h-10 rounded-full
                    border-2 transition-all
                    ${isCompleted
                      ? 'bg-success-600 border-success-600 text-white'
                      : isCurrent
                      ? 'bg-brand-blue-600 border-brand-blue-600 text-white'
                      : 'bg-white border-neutral-300 text-neutral-500'
                    }
                  `}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="text-sm font-semibold">{stepNumber}</span>
                  )}
                </div>
                <span
                  className={`
                    mt-2 text-xs font-medium text-center
                    ${isCurrent ? 'text-brand-blue-600' : 'text-neutral-500'}
                    hidden sm:block leading-tight
                  `}
                >
                  {label}
                </span>
              </div>
              
              {/* Connector Line */}
              {stepNumber < totalSteps && (
                <div
                  className={`
                    flex-1 h-0.5 mx-2
                    ${isCompleted ? 'bg-success-600' : 'bg-neutral-300'}
                    hidden sm:block
                  `}
                />
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

