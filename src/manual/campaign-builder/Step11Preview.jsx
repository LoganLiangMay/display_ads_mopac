// Step 11: Preview Component
// Review all campaign details before launching

import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { campaignAPI } from '@/api/campaigns'
import { Button } from '@/common/Button'
import { Edit2, Clock } from 'lucide-react'
import { toast } from '@/common/Toast'
import { ROUTES } from '@/constants/routes'

export const Step11Preview = () => {
  const navigate = useNavigate()
  const { formData, setStep, reset } = useCampaignBuilderStore()
  const { addCampaign, verifyCampaign } = useCampaignStore()
  const [isLaunching, setIsLaunching] = useState(false)
  
  const handleEdit = (stepNumber) => {
    setStep(stepNumber)
  }
  
  const handleLaunch = async () => {
    setIsLaunching(true)
    
    try {
      // Prepare campaign data from form
      const campaignData = {
        name: formData.name,
        budget: {
          daily: formData.budget.daily || formData.budget.custom || 0
        },
        status: 'active',
        type: formData.type,
        objective: formData.objective,
        bidding: formData.bidding,
        customerAcquisition: formData.customerAcquisition,
        url: formData.url,
        keywords: formData.keywords || [],
        headlines: formData.headlines || [],
        descriptions: formData.descriptions || [],
        expectedOutcomes: formData.expectedOutcomes || [],
        spend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        ctr: 0,
        cpc: 0,
        roas: 0
      }
      
      // Create campaign
      const createdCampaign = await campaignAPI.create(campaignData)
      
      // Optimistic update
      addCampaign({
        ...createdCampaign,
        _syncStatus: 'optimistic'
      })
      
      // Verify after 10 seconds
      setTimeout(async () => {
        try {
          const verified = await campaignAPI.getById(createdCampaign.id)
          verifyCampaign(createdCampaign.id, verified)
        } catch (err) {
          useCampaignStore.getState().updateSyncStatus(createdCampaign.id, 'sync_failed')
        }
      }, 10000)
      
      toast.success('Campaign created successfully')
      reset()
      navigate(ROUTES.DASHBOARD)
    } catch (error) {
      toast.error(error.message || 'Failed to create campaign')
      console.error('Failed to create campaign:', error)
    } finally {
      setIsLaunching(false)
    }
  }
  
  const getObjectiveLabel = (id) => {
    const objectives = {
      drive_sales: 'Drive Sales',
      website_traffic: 'Website Traffic',
      phone_calls: 'Phone Calls',
      generate_leads: 'Generate Leads',
      brand_awareness: 'Brand Awareness',
      get_signups: 'Get Sign-ups'
    }
    return objectives[id] || id
  }
  
  const getTypeLabel = (id) => {
    const types = {
      search: 'Search',
      display: 'Display',
      video: 'Video',
      shopping: 'Shopping'
    }
    return types[id] || id
  }
  
  const getBiddingLabel = (id) => {
    const strategies = {
      maximize_conversions: 'Maximize Conversions',
      maximize_conversion_value: 'Maximize Conversion Value',
      maximize_clicks: 'Maximize Clicks',
      target_impression_share: 'Target Impression Share'
    }
    return strategies[id] || id
  }
  
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">Preview</h2>
          <p className="text-neutral-600">
            Review your campaign details before launching
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={handleLaunch}
          disabled={isLaunching}
          className="flex items-center gap-2"
        >
          <Clock className="w-4 h-4" />
          {isLaunching ? 'Launching...' : 'Ready to Launch'}
        </Button>
      </div>
      
      <div className="space-y-4">
        {/* Campaign Type */}
        <div className="border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-neutral-900">Campaign Type</h3>
            <button
              type="button"
              onClick={() => handleEdit(2)}
              className="text-neutral-500 hover:text-neutral-700"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-neutral-600">{getTypeLabel(formData.type)}</p>
        </div>
        
        {/* Campaign Objective & Type */}
        <div className="border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-neutral-900">Campaign Objective & Type</h3>
            <button
              type="button"
              onClick={() => handleEdit(1)}
              className="text-neutral-500 hover:text-neutral-700"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1 text-sm text-neutral-600">
            <div><strong>Objective:</strong> {formData.objective ? getObjectiveLabel(formData.objective) : 'Not set'}</div>
            <div><strong>Campaign Type:</strong> {getTypeLabel(formData.type)}</div>
          </div>
        </div>
        
        {/* Name */}
        <div className="border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-neutral-900">Campaign Name</h3>
            <button
              type="button"
              onClick={() => handleEdit(4)}
              className="text-neutral-500 hover:text-neutral-700"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-neutral-600">{formData.name || 'Not set'}</p>
        </div>
        
        {/* Budget */}
        <div className="border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-neutral-900">Budget</h3>
            <button
              type="button"
              onClick={() => handleEdit(10)}
              className="text-neutral-500 hover:text-neutral-700"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-neutral-600">
            ${(formData.budget?.daily || formData.budget?.custom || 0).toFixed(2)}/day
          </p>
        </div>
        
        {/* Bidding */}
        <div className="border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-neutral-900">Bidding Strategy</h3>
            <button
              type="button"
              onClick={() => handleEdit(5)}
              className="text-neutral-500 hover:text-neutral-700"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-neutral-600">{getBiddingLabel(formData.bidding)}</p>
        </div>
        
        {/* Headlines */}
        <div className="border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-neutral-900">
              Headlines ({formData.headlines?.length || 0} of 4)
            </h3>
            <button
              type="button"
              onClick={() => handleEdit(9)}
              className="text-neutral-500 hover:text-neutral-700"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          {(!formData.headlines || formData.headlines.length === 0) ? (
            <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
              <p className="text-sm text-warning-800">
                ⚠️ You have 0 headlines. Adding more (up to 15) can improve ad performance by 10-15%.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleEdit(9)}
                className="mt-2"
              >
                Add Headlines
              </Button>
            </div>
          ) : (
            <div className="space-y-1">
              {formData.headlines.slice(0, 4).map((headline, idx) => (
                <p key={idx} className="text-sm text-neutral-600">{headline || '(Empty)'}</p>
              ))}
              {formData.headlines.length > 4 && (
                <p className="text-xs text-neutral-500">
                  +{formData.headlines.length - 4} more headlines
                </p>
              )}
            </div>
          )}
        </div>
        
        {/* Keywords */}
        {formData.keywords && formData.keywords.length > 0 && (
          <div className="border border-neutral-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-neutral-900">Keywords ({formData.keywords.length})</h3>
              <button
                type="button"
                onClick={() => handleEdit(8)}
                className="text-neutral-500 hover:text-neutral-700"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.keywords.slice(0, 10).map((keyword, idx) => (
                <span key={idx} className="px-2 py-1 bg-neutral-100 rounded text-xs text-neutral-700">
                  {keyword}
                </span>
              ))}
              {formData.keywords.length > 10 && (
                <span className="px-2 py-1 text-xs text-neutral-500">
                  +{formData.keywords.length - 10} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

