// Campaign Builder Component
// Main wizard container for creating campaigns through 11-step guided flow

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { StepProgressBar } from './StepProgressBar'
import { Button } from '@/common/Button'
import { Save, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/common/Toast'

// Step components
import { Step1Objective } from './Step1Objective'
import { Step2Type } from './Step2Type'
import { Step3ExpectedOutcomes } from './Step3ExpectedOutcomes'
import { Step4Name } from './Step4Name'
import { Step5Bidding } from './Step5Bidding'
import { Step6CustomerAcquisition } from './Step6CustomerAcquisition'
import { Step7URL } from './Step7URL'
import { Step8Keywords } from './Step8Keywords'
import { Step9Ad } from './Step9Ad'
import { Step10Budget } from './Step10Budget'
import { Step11Preview } from './Step11Preview'

const STEP_COMPONENTS = [
  Step1Objective,
  Step2Type,
  Step3ExpectedOutcomes,
  Step4Name,
  Step5Bidding,
  Step6CustomerAcquisition,
  Step7URL,
  Step8Keywords,
  Step9Ad,
  Step10Budget,
  Step11Preview
]

/**
 * CampaignBuilder Component
 * Main wizard container that manages step navigation and form state
 */
export const CampaignBuilder = () => {
  const navigate = useNavigate()
  const {
    currentStep,
    totalSteps,
    nextStep,
    previousStep,
    validateStep,
    saveDraft,
    reset,
    draftSavedAt
  } = useCampaignBuilderStore()
  
  const [isSaving, setIsSaving] = useState(false)
  
  const CurrentStepComponent = STEP_COMPONENTS[currentStep - 1]
  
  const handleNext = () => {
    // Validate current step before proceeding
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        nextStep()
      } else {
        // Step 11 - Launch campaign
        // Launch is handled in Step11Preview component
      }
    }
  }
  
  const handleBack = () => {
    previousStep()
  }
  
  const handleSaveDraft = () => {
    setIsSaving(true)
    saveDraft()
    setTimeout(() => {
      setIsSaving(false)
      toast.success('Draft saved successfully')
    }, 500)
  }
  
  const handleCancel = () => {
    if (window.confirm('Are you sure you want to leave? Your progress will be saved as a draft.')) {
      saveDraft()
      navigate(ROUTES.DASHBOARD)
    }
  }
  
  // Reset on unmount if user navigates away without saving
  useEffect(() => {
    return () => {
      // Don't reset - let persist middleware handle draft saving
    }
  }, [])
  
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-neutral-900">Campaign Builder</h1>
              {draftSavedAt && (
                <span className="text-xs text-neutral-500">
                  Draft saved {new Date(draftSavedAt).toLocaleTimeString()}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Saving...' : 'Save Draft'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                className="flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StepProgressBar currentStep={currentStep} totalSteps={totalSteps} />
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 sm:p-8">
          <CurrentStepComponent />
        </div>
      </div>
      
      {/* Footer Navigation */}
      <div className="bg-white border-t border-neutral-200 sticky bottom-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="text-sm text-neutral-500">
              Step {currentStep} of {totalSteps}
            </div>
            <div className="flex items-center gap-3">
              {currentStep > 1 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleBack}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </Button>
              )}
              {currentStep < totalSteps && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleNext}
                  className="flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

