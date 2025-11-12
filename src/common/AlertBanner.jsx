// AlertBanner Component
// Alert banner with action and dismiss buttons
// Used for displaying actionable alerts on the dashboard

import { XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { Button } from './Button'

/**
 * AlertBanner Component
 * 
 * @param {Object} props
 * @param {Object} props.alert - Alert object with id, severity, message, action
 * @param {Function} props.onDismiss - Dismiss handler
 * @param {Function} props.onExecute - Execute action handler
 * @param {string} props.className - Additional CSS classes
 */
export const AlertBanner = ({
  alert,
  onDismiss,
  onExecute,
  className = ''
}) => {
  if (!alert) return null

  const { severity = 'info', message, action } = alert

  const variantConfig = {
    error: {
      bg: 'bg-error-50',
      border: 'border-error-500',
      text: 'text-error-700',
      icon: XCircle,
      iconColor: 'text-error-500',
      buttonVariant: 'primary'
    },
    warning: {
      bg: 'bg-warning-50',
      border: 'border-warning-500',
      text: 'text-warning-700',
      icon: AlertTriangle,
      iconColor: 'text-warning-500',
      buttonVariant: 'primary'
    },
    info: {
      bg: 'bg-info-50',
      border: 'border-info-500',
      text: 'text-info-700',
      icon: Info,
      iconColor: 'text-info-500',
      buttonVariant: 'primary'
    }
  }

  const config = variantConfig[severity] || variantConfig.info
  const Icon = config.icon

  return (
    <div
      className={`
        border-l-4 rounded-md p-4 mb-4
        ${config.bg} ${config.border} ${config.text}
        ${className}
      `}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start">
        <Icon className={`w-5 h-5 ${config.iconColor} flex-shrink-0 mt-0.5`} aria-hidden="true" />
        <div className="ml-3 flex-1">
          <div className="text-sm font-medium">
            {message}
          </div>
        </div>
        <div className="ml-4 flex items-center gap-2 flex-shrink-0">
          {action && onExecute && (
            <Button
              onClick={() => onExecute(alert)}
              variant={config.buttonVariant}
              size="sm"
              className="whitespace-nowrap"
              aria-label={`Execute action: ${action.label || 'Action'}`}
            >
              {action.label || 'Action'}
            </Button>
          )}
          {onDismiss && (
            <button
              onClick={() => onDismiss(alert.id)}
              className={`${config.text} hover:opacity-75 transition-opacity p-1`}
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

