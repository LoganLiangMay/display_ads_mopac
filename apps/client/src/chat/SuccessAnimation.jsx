// Success Animation Component
// Celebratory animation for major successes

import { CheckCircle } from 'lucide-react'
import { useEffect, useState } from 'react'

/**
 * SuccessAnimation Component
 * Shows celebratory animation for major successes
 * 
 * @param {Object} props
 * @param {string} props.message - Success message to display
 * @param {Function} props.onComplete - Called when animation completes
 */
export const SuccessAnimation = ({ message, onComplete }) => {
  const [show, setShow] = useState(true)
  
  useEffect(() => {
    // Auto-hide after 3 seconds
    const timer = setTimeout(() => {
      setShow(false)
      if (onComplete) {
        setTimeout(onComplete, 300) // Wait for fade-out
      }
    }, 3000)
    
    return () => clearTimeout(timer)
  }, [onComplete])
  
  if (!show) return null
  
  return (
    <div className="relative">
      {/* Ping effect */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-success-500 animate-ping opacity-75" />
      </div>
      
      {/* Main content */}
      <div className="relative bg-success-50 border-2 border-success-500 rounded-lg p-4 animate-in zoom-in duration-300 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-success-500 flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-success-900 text-sm">Success!</div>
            <div className="text-xs text-success-700 mt-0.5">{message}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

