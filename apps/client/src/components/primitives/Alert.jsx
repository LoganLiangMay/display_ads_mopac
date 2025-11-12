import './Alert.css'

const Alert = ({ 
  children, 
  variant = 'info',
  title,
  className = '',
  ...props 
}) => {
  const baseClass = 'alert'
  const variantClass = `alert-${variant}`
  const classes = [baseClass, variantClass, className].filter(Boolean).join(' ')

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  }

  return (
    <div className={classes} role="alert" {...props}>
      <div className="alert-icon">{icons[variant]}</div>
      <div className="alert-content">
        {title && <div className="alert-title">{title}</div>}
        <div className="alert-message">{children}</div>
      </div>
    </div>
  )
}

export default Alert

