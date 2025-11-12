// Step 9: Ad Component
// Create ad copy (headlines and descriptions) with AI generation

import { useState } from 'react'
import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { agentAPI } from '@/api/agent'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { Sparkles, Plus, X } from 'lucide-react'
import { toast } from '@/common/Toast'

export const Step9Ad = () => {
  const { formData, updateFormData, errors } = useCampaignBuilderStore()
  const [isGenerating, setIsGenerating] = useState(false)
  
  const headlines = formData.headlines || []
  const descriptions = formData.descriptions || []
  const url = formData.url || 'example.com'
  
  // Calculate ad strength
  const getAdStrength = () => {
    const headlineCount = headlines.length
    if (headlineCount >= 15) return { level: 'excellent', color: 'success' }
    if (headlineCount >= 10) return { level: 'good', color: 'info' }
    if (headlineCount >= 4) return { level: 'fair', color: 'warning' }
    return { level: 'poor', color: 'error' }
  }
  
  const adStrength = getAdStrength()
  
  const handleAddHeadline = () => {
    if (headlines.length < 15) {
      updateFormData({
        headlines: [...headlines, '']
      })
    }
  }
  
  const handleUpdateHeadline = (index, value) => {
    const newHeadlines = [...headlines]
    newHeadlines[index] = value
    updateFormData({ headlines: newHeadlines })
  }
  
  const handleRemoveHeadline = (index) => {
    const newHeadlines = headlines.filter((_, i) => i !== index)
    updateFormData({ headlines: newHeadlines })
  }
  
  const handleAddDescription = () => {
    if (descriptions.length < 4) {
      updateFormData({
        descriptions: [...descriptions, '']
      })
    }
  }
  
  const handleUpdateDescription = (index, value) => {
    const newDescriptions = [...descriptions]
    newDescriptions[index] = value
    updateFormData({ descriptions: newDescriptions })
  }
  
  const handleRemoveDescription = (index) => {
    const newDescriptions = descriptions.filter((_, i) => i !== index)
    updateFormData({ descriptions: newDescriptions })
  }
  
  const handleGenerateWithAI = async () => {
    setIsGenerating(true)
    try {
      // Prepare campaign data for AI generation
      const campaignData = {
        name: formData.name || '',
        keywords: formData.keywords || [],
        url: formData.url || '',
        objective: formData.objective || '',
        expectedOutcomes: formData.expectedOutcomes || [],
        type: formData.type || ''
      }
      
      const response = await agentAPI.generateAdCopy(campaignData)
      
      if (response.success && response.headlines && response.descriptions) {
        updateFormData({
          headlines: response.headlines,
          descriptions: response.descriptions
        })
        toast.success(`Generated ${response.headlines.length} headlines and ${response.descriptions.length} descriptions!`)
      } else {
        toast.error('Failed to generate ad copy. Please try again.')
      }
    } catch (error) {
      console.error('Failed to generate ad copy:', error)
      toast.error(error.message || 'Failed to generate ad copy. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Create AD</h2>
      <p className="text-neutral-600 mb-8">
        Write compelling ad copy or let AI generate it for you
      </p>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Ad Creation */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Generation */}
          <div className="border-2 border-purple-200 bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-neutral-900">AI Ad Generation</h3>
                <span className="px-2 py-0.5 text-xs font-medium bg-purple-600 text-white rounded">
                  RECOMMENDED
                </span>
              </div>
            </div>
            <p className="text-sm text-neutral-700 mb-4">
              Let AI create headlines and descriptions based on your product description and keywords. You'll get 15 headlines and 4 descriptions that you can edit.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={handleGenerateWithAI}
              disabled={isGenerating}
              className="flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {isGenerating ? 'Generating...' : 'Generate with AI'}
            </Button>
          </div>
          
          {/* Headlines */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-semibold text-neutral-900">
                  Headlines (3-15 required)
                </h3>
                <p className="text-sm text-neutral-600">
                  {headlines.length}/15 headlines • Aim for at least 10 for best performance
                </p>
              </div>
              {headlines.length < 15 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleAddHeadline}
                  className="flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              )}
            </div>
            <div className="space-y-3">
              {headlines.map((headline, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={headline}
                    onChange={(e) => handleUpdateHeadline(index, e.target.value)}
                    placeholder={`Headline ${index + 1}`}
                    maxLength={30}
                    className="flex-1"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-neutral-500">
                      {headline.length}/30
                    </span>
                    {headlines.length > 3 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveHeadline(index)}
                        className="text-neutral-500 hover:text-neutral-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {headlines.length === 0 && (
                <p className="text-sm text-neutral-500 italic">
                  Click "Add" to add your first headline
                </p>
              )}
            </div>
            {errors.headlines && (
              <p className="mt-2 text-sm text-error-600">{errors.headlines}</p>
            )}
          </div>
          
          {/* Descriptions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-semibold text-neutral-900">
                  Descriptions (1-4 required)
                </h3>
                <p className="text-sm text-neutral-600">
                  {descriptions.length}/4 descriptions
                </p>
              </div>
              {descriptions.length < 4 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleAddDescription}
                  className="flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              )}
            </div>
            <div className="space-y-3">
              {descriptions.map((description, index) => (
                <div key={index} className="flex gap-2">
                  <textarea
                    value={description}
                    onChange={(e) => handleUpdateDescription(index, e.target.value)}
                    placeholder={`Description ${index + 1}`}
                    maxLength={90}
                    rows={2}
                    className="flex-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                  <div className="flex items-start gap-2 pt-2">
                    <span className="text-xs text-neutral-500">
                      {description.length}/90
                    </span>
                    {descriptions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveDescription(index)}
                        className="text-neutral-500 hover:text-neutral-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {descriptions.length === 0 && (
                <p className="text-sm text-neutral-500 italic">
                  Click "Add" to add your first description
                </p>
              )}
            </div>
            {errors.descriptions && (
              <p className="mt-2 text-sm text-error-600">{errors.descriptions}</p>
            )}
          </div>
        </div>
        
        {/* Right Column: Live Preview */}
        <div className="lg:col-span-1">
          <div className="sticky top-4">
            <h3 className="font-semibold text-neutral-900 mb-4">Live Preview</h3>
            <div className="bg-white border border-neutral-200 rounded-lg p-4">
              <div className="text-xs text-neutral-500 mb-2">Ad • {url}</div>
              {headlines.length > 0 ? (
                <div className="text-blue-600 underline mb-2">
                  {headlines[0] || 'Your Headline Here'}
                </div>
              ) : (
                <div className="text-neutral-400 italic mb-2">Your Headline Here</div>
              )}
              {descriptions.length > 0 ? (
                <div className="text-sm text-neutral-700">
                  {descriptions[0] || 'Your description here'}
                </div>
              ) : (
                <div className="text-sm text-neutral-400 italic">Your description here</div>
              )}
            </div>
            <p className="text-xs text-neutral-500 mt-4">
              Your ad will automatically mix and match headlines and descriptions to create different variations.
            </p>
            
            {/* Ad Strength */}
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium text-neutral-700">Ad Strength:</span>
                <span className={`px-2 py-1 text-xs font-medium rounded ${
                  adStrength.color === 'success' ? 'bg-success-100 text-success-700' :
                  adStrength.color === 'info' ? 'bg-info-100 text-info-700' :
                  adStrength.color === 'warning' ? 'bg-warning-100 text-warning-700' :
                  'bg-error-100 text-error-700'
                }`}>
                  {adStrength.level.charAt(0).toUpperCase() + adStrength.level.slice(1)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

