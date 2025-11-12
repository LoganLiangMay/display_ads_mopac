import './Stack.css'

const Stack = ({ 
  children, 
  direction = 'vertical',
  spacing = '4',
  align = 'stretch',
  justify = 'start',
  className = '',
  ...props 
}) => {
  const baseClass = 'stack'
  const directionClass = `stack-${direction}`
  const spacingClass = `stack-spacing-${spacing}`
  const alignClass = `stack-align-${align}`
  const justifyClass = `stack-justify-${justify}`
  const classes = [baseClass, directionClass, spacingClass, alignClass, justifyClass, className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  )
}

export default Stack

