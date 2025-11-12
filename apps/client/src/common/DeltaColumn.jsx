// DeltaColumn Component
// Shows value + percentage change with up/down arrows and color coding

import { ArrowUp, ArrowDown, Minus } from 'lucide-react'
import { formatDelta, getDeltaColor, calculateDelta } from '@/utils/format'

/**
 * DeltaColumn Component
 * Displays a value with its percentage change from a previous value
 * 
 * @param {Object} props
 * @param {number} props.current - Current value
 * @param {number} props.previous - Previous value (for comparison)
 * @param {string} props.format - Format type: 'currency' | 'number' | 'percentage'
 * @param {Function} props.formatter - Custom formatter function
 * @param {string} props.className - Additional CSS classes
 */
export const DeltaColumn = ({
  current,
  previous,
  format = 'number',
  formatter,
  className = ''
}) => {
  const delta = calculateDelta(current, previous)
  const deltaString = formatDelta(current, previous)
  const deltaColor = getDeltaColor(delta)
  
  // Format the current value
  const formatValue = () => {
    if (formatter) {
      return formatter(current)
    }
    
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }).format(current || 0)
      case 'percentage':
        return `${(current || 0).toFixed(2)}%`
      case 'number':
      default:
        return new Intl.NumberFormat('en-US').format(current || 0)
    }
  }
  
  const getArrowIcon = () => {
    if (delta === null || delta === undefined || isNaN(delta)) {
      return null
    }
    
    if (delta > 0) {
      return <ArrowUp className="w-3 h-3" aria-hidden="true" />
    } else if (delta < 0) {
      return <ArrowDown className="w-3 h-3" aria-hidden="true" />
    } else {
      return <Minus className="w-3 h-3" aria-hidden="true" />
    }
  }
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-neutral-900">{formatValue()}</span>
      {delta !== null && delta !== undefined && !isNaN(delta) && (
        <div className={`flex items-center gap-1 ${deltaColor}`}>
          {getArrowIcon()}
          <span className="text-xs font-medium">{deltaString}</span>
        </div>
      )}
    </div>
  )
}

