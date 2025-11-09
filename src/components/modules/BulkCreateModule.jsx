import { useState } from 'react'
import ServiceModule from './ServiceModule.jsx'
import TextArea from '../primitives/TextArea.jsx'
import Input from '../primitives/Input.jsx'
import ModuleForm from './shared/ModuleForm.jsx'

const BulkCreateModule = ({ initialData, onSuccess, onError }) => {
  const [resourceType, setResourceType] = useState(initialData?.resourceType || 'ads')
  const [resources, setResources] = useState(
    initialData?.resources ? JSON.stringify(initialData.resources, null, 2) : ''
  )

  const handleSubmit = () => {
    return {
      resourceType,
      resources: resources ? JSON.parse(resources) : [],
    }
  }

  return (
    <ServiceModule
      serviceId="bulk-create"
      title="Bulk Create"
      description="Create multiple resources (ads, keywords, campaigns) in bulk"
      icon="📦"
      initialData={initialData}
      onSuccess={onSuccess}
      onError={onError}
    >
      {({ loading }) => (
        <ModuleForm 
          onSubmit={handleSubmit}
          loading={loading}
          submitLabel="Create Resources"
        >
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: 'var(--spacing-2)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: 'var(--font-weight-medium)',
              color: 'var(--color-neutral-700)'
            }}>
              Resource Type
            </label>
            <select
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value)}
              style={{
                width: '100%',
                padding: 'var(--spacing-3) var(--spacing-4)',
                fontSize: 'var(--font-size-base)',
                border: '2px solid var(--color-neutral-300)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-neutral-0)',
              }}
            >
              <option value="ads">Ads</option>
              <option value="keywords">Keywords</option>
              <option value="campaigns">Campaigns</option>
              <option value="ad-groups">Ad Groups</option>
            </select>
          </div>

          <TextArea
            label="Resources (JSON Array)"
            placeholder='[{"name": "Ad 1", "text": "..."}, {"name": "Ad 2", "text": "..."}]'
            value={resources}
            onChange={(e) => setResources(e.target.value)}
            rows={10}
            helperText="Array of resources to create in JSON format"
            required
          />
        </ModuleForm>
      )}
    </ServiceModule>
  )
}

export default BulkCreateModule

