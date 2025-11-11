// Step 8: Keywords Component
// Review and edit keywords

import { useState } from 'react'
import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { X, Link, Lightbulb } from 'lucide-react'

export const Step8Keywords = () => {
  const { formData, updateFormData } = useCampaignBuilderStore()
  const [newKeyword, setNewKeyword] = useState('')
  
  const keywords = formData.keywords || []
  const url = formData.url || ''
  
  const handleAddKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      updateFormData({
        keywords: [...keywords, newKeyword.trim()]
      })
      setNewKeyword('')
    }
  }
  
  const handleRemoveKeyword = (keywordToRemove) => {
    updateFormData({
      keywords: keywords.filter(k => k !== keywordToRemove)
    })
  }
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddKeyword()
    }
  }
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Review and edit keywords</h2>
      <p className="text-neutral-600 mb-8">
        Add keywords that customers might search for when looking for your product or service
      </p>
      
      <div className="max-w-2xl space-y-6">
        {/* Landing URL */}
        {url && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link className="w-4 h-4 text-neutral-500" />
              <label className="text-sm font-medium text-neutral-700">Landing URL:</label>
            </div>
            <p className="text-sm text-neutral-600">{url}</p>
          </div>
        )}
        
        {/* Add Keywords Manually */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4 text-neutral-500" />
            <label className="text-sm font-medium text-neutral-700">Add Keywords Manually</label>
          </div>
          <p className="text-sm text-neutral-600 mb-4">
            Add keywords that customers might use when searching for your products or services
          </p>
          <div className="flex gap-2">
            <Input
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g., digital marketing services"
              className="flex-1"
            />
            <Button
              variant="primary"
              size="sm"
              onClick={handleAddKeyword}
              disabled={!newKeyword.trim()}
            >
              Add
            </Button>
          </div>
        </div>
        
        {/* Keywords List */}
        {keywords.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-neutral-700 mb-3">
              Keywords ({keywords.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-neutral-100 rounded-md text-sm text-neutral-700"
                >
                  <span>{keyword}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(keyword)}
                    className="text-neutral-500 hover:text-neutral-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Best Practices */}
        <div className="bg-info-50 border border-info-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-info-900 mb-2">
            Keyword Best Practices
          </h4>
          <ul className="space-y-1 text-sm text-info-800 list-disc list-inside">
            <li>Think like your customers - what would they search for?</li>
            <li>Include both broad terms (e.g., "software") and specific ones (e.g., "project management software")</li>
            <li>Add location-based keywords if relevant (e.g., "plumber in Chicago")</li>
            <li>Aim for 10-20 keywords to start</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

