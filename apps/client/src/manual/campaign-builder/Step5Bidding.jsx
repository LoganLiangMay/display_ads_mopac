// Step 5: Bidding Component
// Choose bidding strategy

import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { Target, TrendingUp, MousePointer, Eye, Check } from 'lucide-react'

const BIDDING_STRATEGIES = [
  {
    id: 'maximize_conversions',
    label: 'Maximize Conversions',
    description: 'Automatically set bids to help get the most conversions within your budget',
    icon: Target,
    recommended: true
  },
  {
    id: 'maximize_conversion_value',
    label: 'Maximize Conversion Value',
    description: 'Get the most conversion value within your budget',
    icon: TrendingUp,
    recommended: false
  },
  {
    id: 'maximize_clicks',
    label: 'Maximize Clicks',
    description: 'Get as many clicks as possible within your budget (Price-per-click)',
    icon: MousePointer,
    recommended: false
  },
  {
    id: 'target_impression_share',
    label: 'Target Impression Share',
    description: 'Show your ad in a certain percentage of eligible auctions',
    icon: Eye,
    recommended: false
  }
]

export const Step5Bidding = () => {
  const { formData, updateFormData, errors } = useCampaignBuilderStore()
  
  const handleSelect = (biddingId) => {
    updateFormData({ bidding: biddingId })
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Bidding</h2>
      <p className="text-neutral-600 mb-8">
        Choose how you want to bid for ad placements
      </p>
      
      <div className="space-y-4">
        {BIDDING_STRATEGIES.map((strategy) => {
          const Icon = strategy.icon
          const isSelected = formData.bidding === strategy.id
          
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
      
      {errors.bidding && (
        <p className="mt-4 text-sm text-error-600">{errors.bidding}</p>
      )}
    </div>
  )
}

