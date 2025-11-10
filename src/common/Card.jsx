// Card Component
// Card component for content containers

/**
 * Card Component
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.padding - Whether to add padding (default: true)
 */
export const Card = ({
  children,
  className = '',
  padding = true
}) => {
  const classes = [
    'bg-white rounded-lg shadow-md border border-neutral-200',
    padding && 'p-6',
    className
  ].filter(Boolean).join(' ')
  
  return (
    <div className={classes}>
      {children}
    </div>
  )
}

