import './Container.css'

const Container = ({ 
  children, 
  size = 'lg',
  className = '',
  ...props 
}) => {
  const baseClass = 'container'
  const sizeClass = `container-${size}`
  const classes = [baseClass, sizeClass, className].filter(Boolean).join(' ')

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  )
}

export default Container

