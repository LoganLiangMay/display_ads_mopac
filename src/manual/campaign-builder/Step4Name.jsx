// Step 4: Name Component
// Enter campaign name

import { useCampaignBuilderStore } from '@/stores/useCampaignBuilderStore'
import { Input } from '@/common/Input'
import { Lightbulb } from 'lucide-react'

export const Step4Name = () => {
  const { formData, updateFormData, errors } = useCampaignBuilderStore()
  
  const handleChange = (value) => {
    updateFormData({ name: value })
  }
  
  const characterCount = formData.name?.length || 0
  const maxLength = 100
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">Name Campaign</h2>
      <p className="text-neutral-600 mb-8">
        Give your campaign a unique and descriptive name
      </p>
      
      <div className="max-w-2xl">
        <Input
          label="Campaign Name"
          value={formData.name || ''}
          onChange={(e) => handleChange(e.target.value)}
          error={errors.name}
          placeholder="e.g., Spring Sale 2025 - Search Campaign"
          maxLength={maxLength}
          required
        />
        
        <div className="mt-2 flex items-center justify-between">
          <p className="text-sm text-neutral-500">
            Use a name that helps you identify this campaign later
          </p>
          <span className={`text-sm ${characterCount > maxLength ? 'text-error-600' : 'text-neutral-500'}`}>
            {characterCount}/{maxLength}
          </span>
        </div>
        
        {/* Best Practices */}
        <div className="mt-6 bg-info-50 border border-info-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-info-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-info-900 mb-2">
                Naming best practices:
              </h4>
              <ul className="space-y-1 text-sm text-info-800 list-disc list-inside">
                <li>Include the objective or product (e.g., "Lead Gen - Consulting Services")</li>
                <li>Add the time period if seasonal (e.g., "Holiday Sale 2025")</li>
                <li>Keep it clear and searchable</li>
                <li>Avoid special characters that might cause issues</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

