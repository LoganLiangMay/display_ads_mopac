import { useState, useEffect } from 'react'
import Card from '../primitives/Card.jsx'
import Stack from '../primitives/Stack.jsx'
import ModuleHeader from './shared/ModuleHeader.jsx'
import ModuleForm from './shared/ModuleForm.jsx'
import ModuleResponse from './shared/ModuleResponse.jsx'
import ModuleStatus from './shared/ModuleStatus.jsx'
import { callService } from '../../utils/api.js'

/**
 * Base ServiceModule component that provides common functionality
 * for all service modules. Can be used directly or extended.
 */
const ServiceModule = ({ 
  serviceId,
  title,
  description,
  icon,
  initialData = null,
  children,
  onSuccess,
  onError,
  variant = 'elevated'
}) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [response, setResponse] = useState(null)
  const [formData, setFormData] = useState(initialData || {})

  // Update form data when initialData changes (e.g., from agent)
  useEffect(() => {
    if (initialData) {
      setFormData(initialData)
    }
  }, [initialData])

  const handleSubmit = async (data) => {
    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      const result = await callService(serviceId, data || formData)
      setResponse(result)
      if (onSuccess) {
        onSuccess(result)
      }
    } catch (err) {
      setError(err.message)
      if (onError) {
        onError(err)
      }
    } finally {
      setLoading(false)
    }
  }

  const status = initialData 
    ? { text: 'Agent Suggested', variant: 'info' }
    : null

  return (
    <Card variant={variant}>
      <Stack spacing="6">
        <ModuleHeader 
          title={title}
          description={description}
          icon={icon}
          status={status}
        />

        {children ? (
          // Custom form provided by specific module
          typeof children === 'function' 
            ? children({ formData, setFormData, handleSubmit, loading })
            : children
        ) : (
          // Default form (for simple modules)
          <ModuleForm 
            onSubmit={() => handleSubmit()} 
            loading={loading}
            submitLabel="Execute"
          >
            <p style={{ color: 'var(--color-neutral-500)', fontSize: 'var(--font-size-sm)' }}>
              This module is ready to execute.
            </p>
          </ModuleForm>
        )}

        {error && <ModuleStatus type="error" message={error} title="Error" />}
        {loading && <ModuleStatus type="loading" message="Processing your request..." />}
        {response && <ModuleResponse data={response} />}
      </Stack>
    </Card>
  )
}

export default ServiceModule

