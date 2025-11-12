// ServiceErrorMessage Component
// User-friendly error messages for service failures

import { Button } from './Button'
import { toast } from './Toast'

/**
 * ServiceErrorMessage Component
 * Displays user-friendly error messages for service failures
 * 
 * @param {Object} props
 * @param {string} props.service - Service name
 * @param {Error} props.error - Error object
 * @param {Function} props.onRetry - Retry callback
 */
export const ServiceErrorMessage = ({ service, error, onRetry }) => {
  const getErrorMessage = (error) => {
    const errorMessage = error?.message || ''
    const errorCode = error?.code || ''
    
    // Map technical errors to user-friendly messages
    if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
      return 'Unable to connect to the server. Please check your internet connection.'
    }
    
    if (errorCode.includes('401') || errorMessage.includes('Unauthorized') || errorMessage.includes('401')) {
      return 'Your session has expired. Please refresh the page to log in again.'
    }
    
    if (errorCode.includes('429') || errorMessage.includes('Rate limit') || errorMessage.includes('429')) {
      return 'Too many requests. Please wait a moment and try again.'
    }
    
    if (errorCode.includes('500') || errorMessage.includes('Internal') || errorMessage.includes('500')) {
      return 'The service is experiencing technical difficulties. Our team has been notified.'
    }
    
    if (errorCode.includes('404') || errorMessage.includes('Not Found') || errorMessage.includes('404')) {
      return 'The requested resource was not found. Please check your request and try again.'
    }
    
    // Return original message if no match
    return errorMessage || 'An unexpected error occurred.'
  }
  
  const errorMessage = getErrorMessage(error)
  
  const handleCopyError = () => {
    const errorDetails = JSON.stringify({
      service,
      error: error?.message || 'Unknown error',
      code: error?.code || 'UNKNOWN',
      timestamp: new Date().toISOString()
    }, null, 2)
    
    navigator.clipboard.writeText(errorDetails).then(() => {
      toast.success('Error details copied to clipboard')
    }).catch(() => {
      toast.error('Failed to copy error details')
    })
  }
  
  return (
    <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
          <span className="text-xl">⚠️</span>
        </div>
        
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-red-900 mb-1">
            {service} Unavailable
          </h3>
          <p className="text-sm text-red-700 mb-4">
            {errorMessage}
          </p>
          
          <div className="flex gap-2">
            {onRetry && (
              <Button 
                size="sm" 
                onClick={onRetry}
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-100"
              >
                🔄 Retry
              </Button>
            )}
            
            <Button 
              size="sm" 
              variant="ghost"
              onClick={handleCopyError}
              className="text-red-700 hover:bg-red-100"
            >
              📋 Copy Error Details
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

