// Enhanced Metric Card Component
// Displays metric with comparison indicators (percentage change, trend arrows)

import { ArrowUp, ArrowDown } from 'lucide-react'

/**
 * MetricCard Component
 * 
 * @param {Object} props
 * @param {string} props.label - Metric label (e.g., "Total Spend")
 * @param {string} props.value - Formatted value (e.g., "$64,280")
 * @param {number} props.change - Percentage change (e.g., 12.5 for +12.5%)
 * @param {'up' | 'down'} props.trend - Trend direction
 * @param {string} props.period - Period label (e.g., "vs last period")
 * @param {string} props.className - Additional CSS classes
 */
export const MetricCard = ({
  label,
  value,
  change,
  trend,
  period = 'vs last period',
  className = ''
}) => {
  const hasChange = change !== undefined && change !== null
  const isPositive = trend === 'up'
  const changeColor = hasChange 
    ? (isPositive ? 'text-success-green-600' : 'text-error-red-600')
    : 'text-neutral-500'
  
  return (
    <div className={`bg-white rounded-lg shadow-md p-5 ${className}`}>
      <div className="text-sm text-neutral-600 mb-1">{label}</div>
      <div className="text-2xl font-bold text-neutral-900 mb-2">{value}</div>
      
      {hasChange && (
        <div className="flex items-center gap-1">
          <span className={`text-sm font-medium ${changeColor}`}>
            {isPositive ? '+' : ''}{change}%
          </span>
          {trend === 'up' ? (
            <ArrowUp className={`h-4 w-4 ${changeColor}`} />
          ) : (
            <ArrowDown className={`h-4 w-4 ${changeColor}`} />
          )}
          <span className="text-xs text-neutral-500 ml-1">{period}</span>
        </div>
      )}
    </div>
  )
}

