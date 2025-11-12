// Date utility functions
// Simple date formatting without date-fns dependency

/**
 * Format distance to now (e.g., "2 minutes ago", "3 hours ago")
 * @param {Date} date - Date to format
 * @returns {string} Formatted string
 */
export const formatDistanceToNow = (date) => {
  if (!date) return 'never'
  
  const now = new Date()
  const diffMs = now - date
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  
  if (diffSec < 60) {
    return 'just now'
  } else if (diffMin < 60) {
    return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`
  } else if (diffHour < 24) {
    return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`
  } else if (diffDay < 7) {
    return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`
  } else {
    return date.toLocaleDateString()
  }
}

