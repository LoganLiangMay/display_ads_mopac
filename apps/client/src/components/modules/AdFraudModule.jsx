import { useState } from 'react'
import ServiceModule from './ServiceModule.jsx'
import TextArea from '../primitives/TextArea.jsx'
import Input from '../primitives/Input.jsx'
import ModuleForm from './shared/ModuleForm.jsx'

const AdFraudModule = ({ initialData, onSuccess, onError }) => {
  const [campaignId, setCampaignId] = useState(initialData?.campaignId || '')
  const [timeRange, setTimeRange] = useState(initialData?.timeRange || '7')
  const [additionalParams, setAdditionalParams] = useState(
    initialData?.additionalParams || ''
  )

  const handleSubmit = (formData) => {
    return {
      campaignId,
      timeRange: parseInt(timeRange),
      additionalParams: additionalParams ? JSON.parse(additionalParams) : {},
    }
  }

  return (
    <ServiceModule
      serviceId="ad-fraud"
      title="Ad Fraud Detection"
      description="Detect and prevent fraudulent activity in your advertising campaigns"
      icon="🛡️"
      initialData={initialData}
      onSuccess={onSuccess}
      onError={onError}
    >
      {({ loading }) => (
        <ModuleForm 
          onSubmit={() => handleSubmit()}
          loading={loading}
          submitLabel="Analyze for Fraud"
        >
          <Input
            label="Campaign ID"
            placeholder="Enter campaign ID"
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            required
          />
          <Input
            label="Time Range (days)"
            type="number"
            placeholder="7"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            helperText="Number of days to analyze"
            required
          />
          <TextArea
            label="Additional Parameters (JSON)"
            placeholder='{"threshold": 0.8, "includeDetails": true}'
            value={additionalParams}
            onChange={(e) => setAdditionalParams(e.target.value)}
            rows={3}
            helperText="Optional: Additional analysis parameters in JSON format"
          />
        </ModuleForm>
      )}
    </ServiceModule>
  )
}

export default AdFraudModule

