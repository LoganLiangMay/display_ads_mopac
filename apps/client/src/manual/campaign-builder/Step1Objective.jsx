// Step 1: Objective Component
// Choose primary campaign objective

import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { ShoppingCart, TrendingUp, Phone, Target, Users, Mail } from 'lucide-react'

const OBJECTIVES = [
  {
    id: 'drive_sales',
    label: 'Drive Sales',
    description: 'Increase online or offline sales',
    icon: ShoppingCart
  },
  {
    id: 'website_traffic',
    label: 'Website Traffic',
    description: 'Get more visitors to your website',
    icon: TrendingUp
  },
  {
    id: 'phone_calls',
    label: 'Phone Calls',
    description: 'Encourage customers to call your business',
    icon: Phone
  },
  {
    id: 'generate_leads',
    label: 'Generate Leads',
    description: 'Collect contact information from prospects',
    icon: Target
  },
  {
    id: 'brand_awareness',
    label: 'Brand Awareness',
    description: 'Reach more people and build recognition',
    icon: Users
  },
  {
    id: 'get_signups',
    label: 'Get Sign-ups',
    description: 'Grow your email list or memberships',
    icon: Mail
  }
]

export const Step1Objective = () => {
  const { formData, updateFormData, errors } = useCampaignBuilderStore()
  
  const handleSelect = (objectiveId) => {
    updateFormData({ objective: objectiveId })
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Choose your own adventure</h2>
      <p className="text-neutral-600 mb-8">Select the primary objective for your campaign</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {OBJECTIVES.map((objective) => {
          const Icon = objective.icon
          const isSelected = formData.objective === objective.id
          
          return (
            <button
              key={objective.id}
              type="button"
              onClick={() => handleSelect(objective.id)}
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
                    {objective.label}
                  </h3>
                  <p className="text-sm text-neutral-600">
                    {objective.description}
                  </p>
                </div>
              </div>
            </button>
          )
        })}
      </div>
      
      {errors.objective && (
        <p className="mt-4 text-sm text-error-600">{errors.objective}</p>
      )}
    </div>
  )
}

