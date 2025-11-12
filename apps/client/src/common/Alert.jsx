// Alert Component
// Alert message with variants (success, error, warning, info)

import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'

/**
 * Alert Component
 * 
 * @param {Object} props
 * @param {string} props.variant - Alert variant: 'success' | 'error' | 'warning' | 'info'
 * @param {string} props.title - Alert title (optional)
 * @param {React.ReactNode} props.children - Alert message content
 * @param {Function} props.onDismiss - Dismiss handler (optional)
 * @param {string} props.className - Additional CSS classes
 */
export const Alert = ({
  variant = 'info',
  title,
  children,
  onDismiss,
  className = ''
}) => {
  const variantConfig = {
    success: {
      bg: 'bg-success-50',
      border: 'border-success-500',
      text: 'text-success-700',
      icon: CheckCircle,
      iconColor: 'text-success-500'
    },
    error: {
      bg: 'bg-error-50',
      border: 'border-error-500',
      text: 'text-error-700',
      icon: XCircle,
      iconColor: 'text-error-500'
    },
    warning: {
      bg: 'bg-warning-50',
      border: 'border-warning-500',
      text: 'text-warning-700',
      icon: AlertTriangle,
      iconColor: 'text-warning-500'
    },
    info: {
      bg: 'bg-info-50',
      border: 'border-info-500',
      text: 'text-info-700',
      icon: Info,
      iconColor: 'text-info-500'
    }
  }
  
  const config = variantConfig[variant] || variantConfig.info
  const Icon = config.icon
  
  return (
    <div
      className={`
        border-l-4 rounded-md p-4
        ${config.bg} ${config.border} ${config.text}
        ${className}
      `}
      role="alert"
    >
      <div className="flex items-start">
        <Icon className={`w-5 h-5 ${config.iconColor} flex-shrink-0 mt-0.5`} />
        <div className="ml-3 flex-1">
          {title && (
            <h3 className="text-sm font-semibold mb-1">
              {title}
            </h3>
          )}
          <div className="text-sm">
            {children}
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={`ml-4 ${config.text} hover:opacity-75 transition-opacity`}
            aria-label="Dismiss alert"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}

