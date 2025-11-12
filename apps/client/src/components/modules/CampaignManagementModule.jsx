import { useState } from 'react'
import ServiceModule from './ServiceModule.jsx'
import TextArea from '../primitives/TextArea.jsx'
import Input from '../primitives/Input.jsx'
import ModuleForm from './shared/ModuleForm.jsx'
import Stack from '../primitives/Stack.jsx'

const CampaignManagementModule = ({ initialData, onSuccess, onError }) => {
  const [action, setAction] = useState(initialData?.action || 'update')
  const [campaignId, setCampaignId] = useState(initialData?.campaignId || '')
  const [updates, setUpdates] = useState(
    initialData?.updates ? JSON.stringify(initialData.updates, null, 2) : ''
  )

  const handleSubmit = () => {
    return {
      action,
      campaignId,
      updates: updates ? JSON.parse(updates) : {},
    }
  }

  return (
    <ServiceModule
      serviceId="campaign-mgmt"
      title="Campaign Management"
      description="Create, update, and manage your advertising campaigns"
      icon="📊"
      initialData={initialData}
      onSuccess={onSuccess}
      onError={onError}
    >
      {({ loading }) => (
        <ModuleForm 
          onSubmit={handleSubmit}
          loading={loading}
          submitLabel="Execute Campaign Action"
        >
          <Stack spacing="4">
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: 'var(--spacing-2)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: 'var(--font-weight-medium)',
                color: 'var(--color-neutral-700)'
              }}>
                Action
              </label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                style={{
                  width: '100%',
                  padding: 'var(--spacing-3) var(--spacing-4)',
                  fontSize: 'var(--font-size-base)',
                  border: '2px solid var(--color-neutral-300)',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-neutral-0)',
                }}
              >
                <option value="create">Create Campaign</option>
                <option value="update">Update Campaign</option>
                <option value="pause">Pause Campaign</option>
                <option value="resume">Resume Campaign</option>
                <option value="delete">Delete Campaign</option>
              </select>
            </div>

            <Input
              label="Campaign ID"
              placeholder="Enter campaign ID"
              value={campaignId}
              onChange={(e) => setCampaignId(e.target.value)}
              helperText="Required for update, pause, resume, and delete actions"
              required={action !== 'create'}
            />

            <TextArea
              label="Campaign Data (JSON)"
              placeholder='{"name": "Summer Sale", "budget": 1000, "status": "active"}'
              value={updates}
              onChange={(e) => setUpdates(e.target.value)}
              rows={6}
              helperText="Campaign configuration in JSON format"
              required
            />
          </Stack>
        </ModuleForm>
      )}
    </ServiceModule>
  )
}

export default CampaignManagementModule

