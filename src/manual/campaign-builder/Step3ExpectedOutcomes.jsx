// Step 3: Expected Outcomes Component
// Select outcome types to track

import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { Globe, Phone } from 'lucide-react'

const OUTCOMES = [
  {
    id: 'web_traffic',
    label: 'Web Traffic',
    description: 'Track website visitors from this campaign',
    icon: Globe
  },
  {
    id: 'phone_calls',
    label: 'Phone Calls',
    description: 'Track phone calls generated from this campaign',
    icon: Phone
  }
]

export const Step3ExpectedOutcomes = () => {
  const { formData, updateFormData } = useCampaignBuilderStore()
  
  const handleToggle = (outcomeId) => {
    const currentOutcomes = formData.expectedOutcomes || []
    const isSelected = currentOutcomes.includes(outcomeId)
    
    if (isSelected) {
      updateFormData({
        expectedOutcomes: currentOutcomes.filter(id => id !== outcomeId)
      })
    } else {
      updateFormData({
        expectedOutcomes: [...currentOutcomes, outcomeId]
      })
    }
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Expected outcomes</h2>
      <p className="text-neutral-600 mb-8">
        Select the outcome types you want to track for this campaign
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {OUTCOMES.map((outcome) => {
          const Icon = outcome.icon
          const isSelected = (formData.expectedOutcomes || []).includes(outcome.id)
          
          return (
            <button
              key={outcome.id}
              type="button"
              onClick={() => handleToggle(outcome.id)}
              className={`
                p-6 rounded-lg border-2 text-left transition-all
                ${isSelected
                  ? 'border-brand-blue-600 bg-brand-blue-50'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
                }
              `}
            >
              <div className="flex items-start gap-4">
                <div className={`
                  p-3 rounded-lg
                  ${isSelected ? 'bg-brand-blue-600 text-white' : 'bg-neutral-100 text-neutral-600'}
                `}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-1">
                    {outcome.label}
                  </h3>
                  <p className="text-sm text-neutral-600">
                    {outcome.description}
                  </p>
                </div>
                <div className={`
                  w-5 h-5 rounded border-2 flex items-center justify-center
                  ${isSelected
                    ? 'border-brand-blue-600 bg-brand-blue-600'
                    : 'border-neutral-300 bg-white'
                  }
                `}>
                  {isSelected && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
      
      {/* Note */}
      <div className="bg-info-50 border border-info-200 rounded-lg p-4">
        <p className="text-sm text-info-800">
          <strong>Note:</strong> These are expectations only and will help you measure campaign success. They don't affect how your campaign runs.
        </p>
      </div>
    </div>
  )
}

