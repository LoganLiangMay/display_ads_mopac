// Badge Component
// Badge component for status indicators

/**
 * Badge Component
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Badge content
 * @param {string} props.variant - Badge variant: 'primary' | 'success' | 'error' | 'warning' | 'info' | 'neutral'
 * @param {string} props.size - Badge size: 'sm' | 'md' | 'lg'
 * @param {string} props.className - Additional CSS classes
 */
export const Badge = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = ''
}) => {
  const variantClasses = {
    primary: 'bg-brand-blue-100 text-brand-blue-700',
    secondary: 'bg-neutral-100 text-neutral-700',
    success: 'bg-success-100 text-success-700',
    error: 'bg-error-100 text-error-700',
    warning: 'bg-warning-100 text-warning-700',
    info: 'bg-info-100 text-info-700',
    neutral: 'bg-neutral-100 text-neutral-700'
  }
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  }
  
  const classes = [
    'inline-flex items-center font-medium rounded-full',
    variantClasses[variant] || variantClasses.neutral,
    sizeClasses[size] || sizeClasses.md,
    className
  ].filter(Boolean).join(' ')
  
  return (
    <span className={classes}>
      {children}
    </span>
  )
}

