// Step 10: Budget Component
// Select average daily budget

import { useState } from 'react'
import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { ChevronDown, ChevronUp, Check } from 'lucide-react'

const BUDGET_OPTIONS = [
  { value: 1.20, label: '$1.20' },
  { value: 1.00, label: '$1.00', recommended: true },
  { value: 0.80, label: '$0.80' }
]

export const Step10Budget = () => {
  const { formData, updateFormData, errors } = useCampaignBuilderStore()
  const [expandedOption, setExpandedOption] = useState(formData.budget?.daily || null)
  const [showCustom, setShowCustom] = useState(false)
  const [customBudget, setCustomBudget] = useState('')
  
  const selectedBudget = formData.budget?.daily || formData.budget?.custom
  
  const handleSelectBudget = (value) => {
    updateFormData({
      budget: {
        daily: value,
        custom: null
      }
    })
    setExpandedOption(value)
    setShowCustom(false)
  }
  
  const handleCustomBudget = () => {
    const value = parseFloat(customBudget)
    if (!isNaN(value) && value > 0) {
      updateFormData({
        budget: {
          daily: null,
          custom: value
        }
      })
      setExpandedOption('custom')
    }
  }
  
  const toggleExpand = (value) => {
    if (expandedOption === value) {
      setExpandedOption(null)
    } else {
      setExpandedOption(value)
    }
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Budget</h2>
      <p className="text-neutral-600 mb-8">
        Select the average you want to spend each day
      </p>
      
      <div className="max-w-2xl space-y-3">
        {BUDGET_OPTIONS.map((option) => {
          const isSelected = formData.budget?.daily === option.value
          const isExpanded = expandedOption === option.value
          
          return (
            <div key={option.value} className="border-2 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  if (isSelected) {
                    toggleExpand(option.value)
                  } else {
                    handleSelectBudget(option.value)
                  }
                }}
                className={`
                  w-full p-4 flex items-center justify-between
                  ${isSelected
                    ? 'bg-brand-blue-50 border-brand-blue-600'
                    : 'bg-white border-neutral-200'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`
                    w-5 h-5 rounded-full border-2 flex items-center justify-center
                    ${isSelected
                      ? 'border-brand-blue-600 bg-brand-blue-600'
                      : 'border-neutral-300 bg-white'
                    }
                  `}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className="font-medium text-neutral-900">{option.label}</span>
                  {option.recommended && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-success-100 text-success-700 rounded">
                      Recommended
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleExpand(option.value)
                  }}
                  className="text-neutral-500 hover:text-neutral-700"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </button>
              </button>
              
              {isExpanded && isSelected && (
                <div className="p-4 bg-neutral-50 border-t border-neutral-200">
                  <h4 className="font-semibold text-neutral-900 mb-3">Average daily budget</h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <div className="text-xs text-neutral-500 mb-1">Weekly conv.</div>
                      <div className="text-sm font-medium text-neutral-900">0.1</div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500 mb-1">Cost / Conv.</div>
                      <div className="text-sm font-medium text-neutral-900">$50.00</div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500 mb-1">Weekly cost</div>
                      <div className="text-sm font-medium text-neutral-900">$7.00</div>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600">
                    Recommended because of your campaign settings, such as bidding, targeting, keywords and ads, as well as the budgets of similar advertisers.
                  </p>
                </div>
              )}
            </div>
          )
        })}
        
        {/* Custom Budget */}
        <div className="border-2 rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => {
              setShowCustom(!showCustom)
              if (!showCustom) {
                setExpandedOption('custom')
              }
            }}
            className={`
              w-full p-4 flex items-center justify-between
              ${formData.budget?.custom
                ? 'bg-brand-blue-50 border-brand-blue-600'
                : 'bg-white border-neutral-200'
              }
            `}
          >
            <div className="flex items-center gap-3">
              <div className={`
                w-5 h-5 rounded-full border-2 flex items-center justify-center
                ${formData.budget?.custom
                  ? 'border-brand-blue-600 bg-brand-blue-600'
                  : 'border-neutral-300 bg-white'
                }
              `}>
                {formData.budget?.custom && <Check className="w-3 h-3 text-white" />}
              </div>
              <span className="font-medium text-neutral-900">Set custom budget</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-neutral-500 transition-transform ${showCustom ? 'rotate-180' : ''}`} />
          </button>
          
          {showCustom && (
            <div className="p-4 bg-neutral-50 border-t border-neutral-200">
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={customBudget}
                  onChange={(e) => setCustomBudget(e.target.value)}
                  placeholder="Enter daily budget"
                  min="0.01"
                  step="0.01"
                  className="flex-1"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleCustomBudget}
                  disabled={!customBudget || parseFloat(customBudget) <= 0}
                >
                  Set
                </Button>
              </div>
              {formData.budget?.custom && (
                <p className="mt-2 text-sm text-neutral-600">
                  Custom budget: ${formData.budget.custom.toFixed(2)}/day
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      
      {errors.budget && (
        <p className="mt-4 text-sm text-error-600">{errors.budget}</p>
      )}
    </div>
  )
}

