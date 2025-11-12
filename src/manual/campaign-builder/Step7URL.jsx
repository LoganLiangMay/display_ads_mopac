// Step 7: URL Component
// Enter landing URL with AI keyword generation option

import { useState } from 'react'
import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { agentAPI } from '@/api/agent'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { Link, Sparkles } from 'lucide-react'
import { toast } from '@/common/Toast'

export const Step7URL = () => {
  const { formData, updateFormData, errors, nextStep } = useCampaignBuilderStore()
  const [isGenerating, setIsGenerating] = useState(false)
  
  const handleChange = (value) => {
    updateFormData({ url: value })
  }
  
  const handleSkipAI = () => {
    // Skip to next step (keywords can be added manually)
    nextStep()
  }
  
  const handleGenerateKeywords = async () => {
    if (!formData.url) {
      toast.error('Please enter a URL first')
      return
    }
    
    setIsGenerating(true)
    try {
      const response = await agentAPI.generateKeywords(formData.url, formData.description || '')
      
      if (response.success && response.keywords && response.keywords.length > 0) {
        // Update form data with generated keywords
        updateFormData({ keywords: response.keywords })
        toast.success(`Generated ${response.keywords.length} keywords successfully!`)
        // Navigate to next step to review keywords
        nextStep()
      } else {
        toast.error('Failed to generate keywords. Please try again.')
      }
    } catch (error) {
      console.error('Failed to generate keywords:', error)
      toast.error(error.message || 'Failed to generate keywords. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Enter URL</h2>
      <p className="text-neutral-600 mb-8">
        Add your website URL and let AI help create your campaign assets
      </p>
      
      <div className="max-w-2xl space-y-6">
        {/* URL Input */}
        <div>
          <Input
            label="Final URL"
            type="url"
            value={formData.url || ''}
            onChange={(e) => handleChange(e.target.value)}
            error={errors.url}
            placeholder="https://www.example.com"
            required
          />
          <p className="mt-2 text-sm text-neutral-500">
            This is the page customers will land on when they click your ad
          </p>
        </div>
        
        {/* How it works */}
        <div className="bg-info-50 border border-info-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-info-900 mb-3">
            How it works:
          </h4>
          <ol className="space-y-2 text-sm text-info-800 list-decimal list-inside">
            <li>Enter your website URL</li>
            <li>Generate or write a description of your product/service</li>
            <li>Click "Generate Keywords with AI" to create relevant keywords</li>
            <li>Review and edit keywords on the next page</li>
          </ol>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={handleGenerateKeywords}
            disabled={!formData.url || isGenerating}
            className="flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? 'Generating...' : 'Generate Keywords with AI'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSkipAI}
          >
            Skip AI Generation
          </Button>
        </div>
      </div>
    </div>
  )
}

