// Bulk Create Wizard Component
// Opens Campaign Builder with pre-filled data from selected campaigns

import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { CampaignBuilder } from './CampaignBuilder'
import { ROUTES } from '@/constants/routes'

/**
 * BulkCreateWizard Component
 * Pre-fills Campaign Builder with data from selected campaigns stored in sessionStorage
 */
export const BulkCreateWizard = () => {
  const navigate = useNavigate()
  const { updateFormData, reset } = useCampaignBuilderStore()
  
  useEffect(() => {
    // Get selected campaigns from sessionStorage
    const stored = sessionStorage.getItem('bulkCreateCampaigns')
    if (!stored) {
      navigate(ROUTES.DASHBOARD)
      return
    }
    
    try {
      const selectedCampaigns = JSON.parse(stored)
      if (selectedCampaigns.length === 0) {
        navigate(ROUTES.DASHBOARD)
        return
      }
      
      // Pre-fill form with data from first selected campaign
      const templateCampaign = selectedCampaigns[0]
      
      // Reset and pre-fill
      reset()
      updateFormData({
        objective: templateCampaign.objective || null,
        type: templateCampaign.type || 'search',
        expectedOutcomes: templateCampaign.expectedOutcomes || [],
        name: `${templateCampaign.name} (Copy)`,
        bidding: templateCampaign.bidding || null,
        customerAcquisition: templateCampaign.customerAcquisition || null,
        url: templateCampaign.url || '',
        keywords: templateCampaign.keywords || [],
        headlines: templateCampaign.headlines || [],
        descriptions: templateCampaign.descriptions || [],
        budget: {
          daily: templateCampaign.budget?.daily || null,
          custom: null
        }
      })
      
      // Clear sessionStorage after use
      sessionStorage.removeItem('bulkCreateCampaigns')
    } catch (error) {
      console.error('Failed to load bulk create campaigns:', error)
      navigate(ROUTES.DASHBOARD)
    }
  }, [navigate, reset, updateFormData])
  
  return <CampaignBuilder />
}

