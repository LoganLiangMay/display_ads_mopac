import './Spinner.css'

const Spinner = ({ 
  size = 'md',
  className = '',
  ...props 
}) => {
  const baseClass = 'spinner'
  const sizeClass = `spinner-${size}`
  const classes = [baseClass, sizeClass, className].filter(Boolean).join(' ')

  return (
    <div className={classes} role="status" aria-label="Loading" {...props}>
      <div className="spinner-circle"></div>
    </div>
  )
}

export default Spinner

