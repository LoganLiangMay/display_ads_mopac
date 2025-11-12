// Step 6: Customer Acquisition Component
// Choose how to target new vs. existing customers

import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { Scale, UserPlus, Users, Check } from 'lucide-react'

const ACQUISITION_STRATEGIES = [
  {
    id: 'bid_equally',
    label: 'Bid Equally for All Customers',
    description: 'Treat new and existing customers the same when bidding for ad placements',
    icon: Scale,
    recommended: false
  },
  {
    id: 'only_new_customers',
    label: 'Only Pay for New Customers',
    description: 'Optimize bids to prioritize acquiring customers who haven\'t purchased from you before',
    icon: UserPlus,
    recommended: true
  },
  {
    id: 'prioritize_new_customers',
    label: 'Prioritize New Customers',
    description: 'Bid more aggressively for new customers while still targeting existing ones',
    icon: Users,
    recommended: false
  }
]

export const Step6CustomerAcquisition = () => {
  const { formData, updateFormData, errors } = useCampaignBuilderStore()
  
  const handleSelect = (strategyId) => {
    updateFormData({ customerAcquisition: strategyId })
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Customer acquisition</h2>
      <p className="text-neutral-600 mb-8">
        Choose how you want to target new vs. existing customers
      </p>
      
      <div className="space-y-4 mb-6">
        {ACQUISITION_STRATEGIES.map((strategy) => {
          const Icon = strategy.icon
          const isSelected = formData.customerAcquisition === strategy.id
          
          return (
            <button
              key={strategy.id}
              type="button"
              onClick={() => handleSelect(strategy.id)}
              className={`
                w-full p-6 rounded-lg border-2 text-left transition-all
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
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-neutral-900">
                      {strategy.label}
                    </h3>
                    {strategy.recommended && (
                      <span className="px-2 py-1 text-xs font-medium bg-success-100 text-success-700 rounded">
                        Recommended
                      </span>
                    )}
                    {isSelected && (
                      <div className="ml-auto">
                        <div className="w-5 h-5 rounded-full bg-brand-blue-600 flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-neutral-600">
                    {strategy.description}
                  </p>
                </div>
              </div>
            </button>
          )
        })}
      </div>
      
      {/* Note */}
      <div className="bg-info-50 border border-info-200 rounded-lg p-4">
        <p className="text-sm text-info-800">
          <strong>Note:</strong> New customer acquisition helps you grow your customer base by focusing ad spend on people who haven't converted before. This requires conversion tracking to identify returning customers.
        </p>
      </div>
      
      {errors.customerAcquisition && (
        <p className="mt-4 text-sm text-error-600">{errors.customerAcquisition}</p>
      )}
    </div>
  )
}

