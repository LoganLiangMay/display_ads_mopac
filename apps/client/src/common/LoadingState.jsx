// LoadingState Component
// Contextual loading state with spinner and message

import { Spinner } from './Spinner'

/**
 * LoadingState Component
 * Displays loading spinner with contextual message
 * 
 * @param {Object} props
 * @param {string} props.message - Loading message
 * @param {string} props.service - Service name
 */
export const LoadingState = ({ 
  message, 
  service 
}) => {
  const defaultMessage = service 
    ? `Loading ${service}...` 
    : 'Loading...'
  
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <Spinner size="lg" className="mb-4" />
      <p className="text-sm text-neutral-600">
        {message || defaultMessage}
      </p>
    </div>
  )
}

