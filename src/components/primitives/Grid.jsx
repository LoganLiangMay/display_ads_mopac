import './Grid.css'

const Grid = ({ 
  children, 
  columns = 'auto',
  gap = '4',
  className = '',
  ...props 
}) => {
  const baseClass = 'grid'
  const columnsClass = typeof columns === 'number' ? `grid-cols-${columns}` : 'grid-cols-auto'
  const gapClass = `grid-gap-${gap}`
  const classes = [baseClass, columnsClass, gapClass, className].filter(Boolean).join(' ')

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  )
}

export default Grid

