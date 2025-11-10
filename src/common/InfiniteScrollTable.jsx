// InfiniteScrollTable Component
// Table with virtual scrolling for 1000+ rows
// Uses Intersection Observer for infinite scroll (can be upgraded to @tanstack/react-virtual)

import { useState, useEffect, useRef, useCallback } from 'react'
import { DataTable } from './DataTable'
import { Spinner } from './Spinner'

/**
 * InfiniteScrollTable Component
 * Wraps DataTable with infinite scroll functionality
 * 
 * @param {Object} props
 * @param {Array} props.data - All data items
 * @param {Array} props.columns - Column definitions
 * @param {boolean} props.loading - Loading state
 * @param {Error} props.error - Error object
 * @param {Function} props.onLoadMore - Callback to load more data
 * @param {boolean} props.hasMore - Whether more data is available
 * @param {number} props.initialPageSize - Initial number of items to show
 * @param {Function} props.onRowClick - Row click handler
 * @param {Function} props.onRetry - Retry handler for error state
 * @param {Function} props.onCreate - Create handler for empty state
 * @param {string} props.className - Additional CSS classes
 */
export const InfiniteScrollTable = ({
  data = [],
  columns = [],
  loading = false,
  error = null,
  onLoadMore,
  hasMore = false,
  initialPageSize = 20,
  onRowClick,
  onRetry,
  onCreate,
  className = ''
}) => {
  const [displayedData, setDisplayedData] = useState([])
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const observerTarget = useRef(null)

  // Initialize displayed data
  useEffect(() => {
    if (data.length > 0) {
      setDisplayedData(data.slice(0, initialPageSize))
    } else {
      setDisplayedData([])
    }
  }, [data.length, initialPageSize])

  // Load more when scrolling to bottom
  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore || loading) return

    setIsLoadingMore(true)
    
    if (onLoadMore) {
      await onLoadMore()
    } else {
      // Default: load next batch from existing data
      const nextBatch = data.slice(displayedData.length, displayedData.length + initialPageSize)
      setDisplayedData(prev => [...prev, ...nextBatch])
    }
    
    setIsLoadingMore(false)
  }, [isLoadingMore, hasMore, loading, onLoadMore, data, displayedData.length, initialPageSize])

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !isLoadingMore) {
          handleLoadMore()
        }
      },
      { threshold: 0.1 }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [hasMore, loading, isLoadingMore, handleLoadMore])

  // Update displayed data when new data arrives (only if we're not using onLoadMore)
  useEffect(() => {
    if (!onLoadMore && data.length > displayedData.length) {
      setDisplayedData(data.slice(0, Math.min(displayedData.length + initialPageSize, data.length)))
    }
  }, [data.length, displayedData.length, initialPageSize, onLoadMore])

  return (
    <div className={className}>
      <DataTable
        data={displayedData}
        columns={columns}
        loading={loading && displayedData.length === 0}
        error={error}
        onRowClick={onRowClick}
        onRetry={onRetry}
        onCreate={onCreate}
      />
      
      {/* Loading indicator at bottom */}
      {(isLoadingMore || (loading && displayedData.length > 0)) && (
        <div className="flex items-center justify-center py-4" ref={observerTarget}>
          <Spinner size="md" />
          <span className="ml-2 text-sm text-neutral-600">Loading more...</span>
        </div>
      )}
      
      {/* Intersection observer target */}
      {hasMore && !isLoadingMore && !loading && (
        <div ref={observerTarget} className="h-4" aria-hidden="true" />
      )}
      
      {/* End of data indicator */}
      {!hasMore && displayedData.length > 0 && (
        <div className="text-center py-4 text-sm text-neutral-500">
          No more items to load
        </div>
      )}
    </div>
  )
}

