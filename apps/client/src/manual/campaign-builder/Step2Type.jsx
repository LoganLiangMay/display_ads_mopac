// Step 2: Type Component
// Select campaign type (Search Campaign recommended)

import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { Search, Image, Video, ShoppingBag, Check } from 'lucide-react'
import { Button } from '@/common/Button'

const CAMPAIGN_TYPES = [
  {
    id: 'search',
    label: 'Search Campaign',
    description: 'Search campaigns show text ads to people searching for products and services like yours on Google. They\'re perfect for driving conversions and capturing high-intent customers.',
    benefits: [
      'Reach customers actively searching for what you offer',
      'Only pay when someone clicks your ad',
      'Measure results with conversion tracking'
    ],
    icon: Search,
    recommended: true
  },
  {
    id: 'display',
    label: 'Display Campaign',
    description: 'Display campaigns show visual ads across websites, apps, and videos.',
    icon: Image,
    recommended: false
  },
  {
    id: 'video',
    label: 'Video Campaign',
    description: 'Video campaigns show video ads on YouTube and across the web.',
    icon: Video,
    recommended: false
  },
  {
    id: 'shopping',
    label: 'Shopping Campaign',
    description: 'Shopping campaigns show product listings with images and prices.',
    icon: ShoppingBag,
    recommended: false
  }
]

export const Step2Type = () => {
  const { formData, updateFormData, errors } = useCampaignBuilderStore()
  
  // Get recommended type based on objective
  const getRecommendedType = () => {
    // For MVP, always recommend Search Campaign
    return 'search'
  }
  
  const recommendedTypeId = getRecommendedType()
  const selectedType = CAMPAIGN_TYPES.find(t => t.id === formData.type)
  const recommendedType = CAMPAIGN_TYPES.find(t => t.id === recommendedTypeId)
  
  const handleSelect = (typeId) => {
    updateFormData({ type: typeId })
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Campaign Type</h2>
      <p className="text-neutral-600 mb-8">
        Based on your objective, we recommend a {recommendedType?.label}.
      </p>
      
      {/* Recommended Type Card */}
      {recommendedType && (
        <div className="mb-6">
          <div className={`
            p-6 rounded-lg border-2
            ${formData.type === recommendedType.id
              ? 'border-brand-blue-600 bg-brand-blue-50'
              : 'border-brand-blue-200 bg-white'
            }
          `}>
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-brand-blue-600 text-white">
                <recommendedType.icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-semibold text-neutral-900">
                    {recommendedType.label}
                  </h3>
                  <span className="px-2 py-1 text-xs font-medium bg-success-100 text-success-700 rounded">
                    Recommended
                  </span>
                </div>
                <p className="text-sm text-neutral-600 mb-4">
                  {recommendedType.description}
                </p>
                {recommendedType.benefits && (
                  <ul className="space-y-2 mb-4">
                    {recommendedType.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-neutral-700">
                        <Check className="w-4 h-4 text-success-600 mt-0.5 flex-shrink-0" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <Button
                  variant={formData.type === recommendedType.id ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => handleSelect(recommendedType.id)}
                >
                  {formData.type === recommendedType.id ? 'Selected' : 'Continue with Search'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Other Types */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-neutral-700 uppercase tracking-wider">
          Other Campaign Types
        </h3>
        {CAMPAIGN_TYPES.filter(t => t.id !== recommendedTypeId).map((type) => {
          const Icon = type.icon
          const isSelected = formData.type === type.id
          
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => handleSelect(type.id)}
              className={`
                w-full p-4 rounded-lg border-2 text-left transition-all
                ${isSelected
                  ? 'border-brand-blue-600 bg-brand-blue-50'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <div className={`
                  p-2 rounded-lg
                  ${isSelected ? 'bg-brand-blue-600 text-white' : 'bg-neutral-100 text-neutral-600'}
                `}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-neutral-900">{type.label}</h4>
                  <p className="text-sm text-neutral-600">{type.description}</p>
                </div>
              </div>
            </button>
          )
        })}
      </div>
      
      {errors.type && (
        <p className="mt-4 text-sm text-error-600">{errors.type}</p>
      )}
    </div>
  )
}

