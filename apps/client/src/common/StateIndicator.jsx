// StateIndicator Component
// Shows sync status icons (optimistic, syncing, synced, failed, stale)

import { Clock, Loader2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'

/**
 * StateIndicator Component
 * Shows sync status with appropriate icon and animation
 * 
 * @param {Object} props
 * @param {string} props.status - Sync status: 'optimistic' | 'syncing' | 'synced' | 'sync_failed' | 'stale'
 * @param {Function} props.onRetry - Retry handler (for failed status)
 * @param {string} props.className - Additional CSS classes
 */
export const StateIndicator = ({
  status,
  onRetry,
  className = ''
}) => {
  const statusConfig = {
    optimistic: {
      icon: Clock,
      color: 'text-neutral-400',
      label: 'Pending',
      animate: false
    },
    syncing: {
      icon: Loader2,
      color: 'text-primary-500',
      label: 'Syncing',
      animate: true
    },
    synced: {
      icon: CheckCircle,
      color: 'text-success-500',
      label: 'Synced',
      animate: false
    },
    sync_failed: {
      icon: XCircle,
      color: 'text-error-500',
      label: 'Failed',
      animate: false,
      clickable: true
    },
    stale: {
      icon: AlertTriangle,
      color: 'text-warning-500',
      label: 'Stale',
      animate: false
    }
  }
  
  const config = statusConfig[status] || statusConfig.optimistic
  const Icon = config.icon
  
  const iconClasses = [
    'w-4 h-4',
    config.color,
    config.animate && 'animate-spin',
    config.clickable && onRetry && 'cursor-pointer hover:opacity-75',
    className
  ].filter(Boolean).join(' ')
  
  const handleClick = () => {
    if (config.clickable && onRetry) {
      onRetry()
    }
  }
  
  return (
    <span
      className="inline-flex items-center gap-1"
      title={config.label}
      onClick={handleClick}
      role={config.clickable ? 'button' : undefined}
      tabIndex={config.clickable ? 0 : undefined}
    >
      <Icon className={iconClasses} />
      <span className="sr-only">{config.label}</span>
    </span>
  )
}

