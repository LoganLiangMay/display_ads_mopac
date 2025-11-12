// Status Dot Component
// Colored dot indicator for campaign status

/**
 * StatusDot Component
 * 
 * @param {Object} props
 * @param {'active' | 'paused' | 'ended' | 'pending'} props.status - Status type
 * @param {'sm' | 'md' | 'lg'} props.size - Dot size (default: 'md')
 */
export const StatusDot = ({ status = 'active', size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-1.5 w-1.5',
    md: 'h-2 w-2',
    lg: 'h-2.5 w-2.5'
  }
  
  const statusColors = {
    active: 'bg-success-green-500',
    paused: 'bg-neutral-400',
    ended: 'bg-error-red-500',
    pending: 'bg-warning-yellow-500'
  }
  
  return (
    <span
      className={`inline-block rounded-full ${sizeClasses[size]} ${statusColors[status] || statusColors.active}`}
      aria-label={`Status: ${status}`}
      title={status.charAt(0).toUpperCase() + status.slice(1)}
    />
  )
}

