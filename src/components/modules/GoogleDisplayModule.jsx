import { useState } from 'react'
import ServiceModule from './ServiceModule.jsx'
import TextArea from '../primitives/TextArea.jsx'
import Input from '../primitives/Input.jsx'
import ModuleForm from './shared/ModuleForm.jsx'

const GoogleDisplayModule = ({ initialData, onSuccess, onError }) => {
  const [operation, setOperation] = useState(initialData?.operation || 'create-campaign')
  const [targetingData, setTargetingData] = useState(
    initialData?.targetingData ? JSON.stringify(initialData.targetingData, null, 2) : ''
  )
  const [budget, setBudget] = useState(initialData?.budget || '')

  const handleSubmit = () => {
    return {
      operation,
      targetingData: targetingData ? JSON.parse(targetingData) : {},
      budget: budget ? parseFloat(budget) : null,
    }
  }

  return (
    <ServiceModule
      serviceId="google-display"
      title="Google Display Network"
      description="Manage Google Display Network campaigns and placements"
      icon="🎯"
      initialData={initialData}
      onSuccess={onSuccess}
      onError={onError}
    >
      {({ loading }) => (
        <ModuleForm 
          onSubmit={handleSubmit}
          loading={loading}
          submitLabel="Execute Display Operation"
        >
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: 'var(--spacing-2)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: 'var(--font-weight-medium)',
              color: 'var(--color-neutral-700)'
            }}>
              Operation
            </label>
            <select
              value={operation}
              onChange={(e) => setOperation(e.target.value)}
              style={{
                width: '100%',
                padding: 'var(--spacing-3) var(--spacing-4)',
                fontSize: 'var(--font-size-base)',
                border: '2px solid var(--color-neutral-300)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-neutral-0)',
              }}
            >
              <option value="create-campaign">Create Display Campaign</option>
              <option value="update-targeting">Update Targeting</option>
              <option value="add-placements">Add Placements</option>
              <option value="optimize-bids">Optimize Bids</option>
              <option value="get-performance">Get Performance Report</option>
            </select>
          </div>

          <Input
            label="Daily Budget ($)"
            type="number"
            step="0.01"
            placeholder="100.00"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            helperText="Daily budget for the campaign"
          />

          <TextArea
            label="Targeting & Configuration (JSON)"
            placeholder='{"audiences": ["tech-enthusiasts"], "placements": ["example.com"], "demographics": {...}}'
            value={targetingData}
            onChange={(e) => setTargetingData(e.target.value)}
            rows={8}
            helperText="Targeting criteria and campaign configuration"
            required
          />
        </ModuleForm>
      )}
    </ServiceModule>
  )
}

export default GoogleDisplayModule

