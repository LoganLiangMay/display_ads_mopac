// DataFreshness Component
// Shows last updated timestamp and refresh button

import { formatDistanceToNow } from '@/utils/date'

/**
 * DataFreshness Component
 * Displays when data was last updated and provides refresh button
 * 
 * @param {Object} props
 * @param {Date} props.lastUpdated - Last update timestamp
 * @param {Function} props.onRefresh - Refresh callback
 * @param {boolean} props.isRefreshing - Whether refresh is in progress
 */
export const DataFreshness = ({ 
  lastUpdated, 
  onRefresh, 
  isRefreshing = false
}) => {
  if (!lastUpdated) return null
  
  const isStale = Date.now() - lastUpdated.getTime() > 5 * 60 * 1000 // 5 min
  
  return (
    <div className="flex items-center gap-2 text-xs text-neutral-500">
      <span>
        Last updated: {formatDistanceToNow(lastUpdated)}
      </span>
      
      {isStale && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-50 text-yellow-700 rounded">
          <span>⚠️</span>
          <span>Data may be outdated</span>
        </span>
      )}
      
      <button
        onClick={onRefresh}
        disabled={isRefreshing}
        className="inline-flex items-center gap-1 px-2 py-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        type="button"
      >
        <span className={isRefreshing ? 'animate-spin' : ''}>🔄</span>
        <span>Refresh</span>
      </button>
    </div>
  )
}

