import { useState } from 'react'
import ServiceModule from './ServiceModule.jsx'
import TextArea from '../primitives/TextArea.jsx'
import Input from '../primitives/Input.jsx'
import ModuleForm from './shared/ModuleForm.jsx'

const CopyRefreshModule = ({ initialData, onSuccess, onError }) => {
  const [adIds, setAdIds] = useState(
    initialData?.adIds ? initialData.adIds.join(', ') : ''
  )
  const [refreshStrategy, setRefreshStrategy] = useState(
    initialData?.refreshStrategy || 'ai-optimize'
  )
  const [guidelines, setGuidelines] = useState(initialData?.guidelines || '')

  const handleSubmit = () => {
    return {
      adIds: adIds.split(',').map(id => id.trim()).filter(Boolean),
      refreshStrategy,
      guidelines,
    }
  }

  return (
    <ServiceModule
      serviceId="copy-refresh"
      title="Copy Refresh"
      description="Refresh and optimize ad copy for better performance"
      icon="✍️"
      initialData={initialData}
      onSuccess={onSuccess}
      onError={onError}
    >
      {({ loading }) => (
        <ModuleForm 
          onSubmit={handleSubmit}
          loading={loading}
          submitLabel="Refresh Copy"
        >
          <Input
            label="Ad IDs"
            placeholder="ad-123, ad-456, ad-789"
            value={adIds}
            onChange={(e) => setAdIds(e.target.value)}
            helperText="Comma-separated list of ad IDs to refresh"
            required
          />

          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: 'var(--spacing-2)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: 'var(--font-weight-medium)',
              color: 'var(--color-neutral-700)'
            }}>
              Refresh Strategy
            </label>
            <select
              value={refreshStrategy}
              onChange={(e) => setRefreshStrategy(e.target.value)}
              style={{
                width: '100%',
                padding: 'var(--spacing-3) var(--spacing-4)',
                fontSize: 'var(--font-size-base)',
                border: '2px solid var(--color-neutral-300)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-neutral-0)',
              }}
            >
              <option value="ai-optimize">AI Optimization</option>
              <option value="a-b-test">A/B Test Variations</option>
              <option value="seasonal">Seasonal Refresh</option>
              <option value="performance-based">Performance-Based</option>
            </select>
          </div>

          <TextArea
            label="Guidelines & Preferences"
            placeholder="Maintain brand voice, focus on benefits, include call-to-action..."
            value={guidelines}
            onChange={(e) => setGuidelines(e.target.value)}
            rows={5}
            helperText="Optional: Specific guidelines for copy generation"
          />
        </ModuleForm>
      )}
    </ServiceModule>
  )
}

export default CopyRefreshModule

