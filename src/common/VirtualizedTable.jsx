// VirtualizedTable Component
// Wraps DataTable with virtual scrolling using @tanstack/react-virtual

import { useRef, useMemo, useEffect } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { DataTable } from './DataTable'
import { Spinner } from './Spinner'
import { Alert } from './Alert'
import { Button } from './Button'

/**
 * VirtualizedTable Component
 * Provides virtual scrolling for large datasets
 * 
 * @param {Object} props
 * @param {Array} props.data - Table data array
 * @param {Array} props.columns - Column definitions
 * @param {number} props.estimateSize - Estimated row height in pixels (default: 50)
 * @param {number} props.overscan - Number of rows to render outside viewport (default: 5)
 * @param {Function} props.onLoadMore - Callback when scrolling near bottom
 * @param {boolean} props.hasMore - Whether more data is available
 * @param {boolean} props.loading - Loading state
 * @param {Error} props.error - Error object
 * @param {Function} props.onRowClick - Row click handler
 * @param {Function} props.onRetry - Retry handler for error state
 * @param {Function} props.onCreate - Create handler for empty state
 * @param {string} props.className - Additional CSS classes
 */
export const VirtualizedTable = ({
  data = [],
  columns = [],
  estimateSize = 50,
  overscan = 5,
  onLoadMore,
  hasMore = false,
  loading = false,
  error = null,
  onRowClick,
  onRetry,
  onCreate,
  className = ''
}) => {
  const parentRef = useRef(null)
  
  // Virtual scrolling
  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan
  })
  
  // Check if we need to load more when scrolling near bottom
  useEffect(() => {
    const items = virtualizer.getVirtualItems()
    const lastItem = items[items.length - 1]
    
    if (lastItem && lastItem.index >= data.length - 5 && hasMore && !loading && onLoadMore) {
      onLoadMore()
    }
  }, [virtualItems, data.length, hasMore, loading, onLoadMore]) // eslint-disable-line react-hooks/exhaustive-deps
  
  // Get virtual items
  const virtualItems = virtualizer.getVirtualItems()
  
  // Calculate total width for columns
  const totalWidth = columns.reduce((sum, col) => sum + (col.size || 150), 0)
  
  if (error && data.length === 0) {
    return (
      <div className={className}>
        <Alert variant="error" title="Error loading data">
          <div>
            <p className="mb-4">{error.message || 'An error occurred while loading data. Please try again.'}</p>
            {onRetry && (
              <Button onClick={onRetry} variant="primary" size="sm">
                Retry
              </Button>
            )}
          </div>
        </Alert>
      </div>
    )
  }
  
  if (data.length === 0 && !loading) {
    return (
      <div className={className}>
        <div className="text-center py-12 text-neutral-500">
          <p className="mb-4">No data available</p>
          {onCreate && (
            <Button onClick={onCreate} variant="primary" size="sm">
              Create New
            </Button>
          )}
        </div>
      </div>
    )
  }
  
  return (
    <div className={className}>
      {/* Table Header */}
      <div className="bg-neutral-50 border-b border-neutral-200 sticky top-0 z-10">
        <div className="flex" style={{ width: totalWidth }}>
          {columns.map((column, idx) => (
            <div
              key={idx}
              className="px-4 py-3 text-xs font-semibold text-neutral-700 uppercase tracking-wider border-r border-neutral-200 last:border-r-0"
              style={{ width: column.size || 150 }}
            >
              {column.header ? (typeof column.header === 'function' ? column.header({ column }) : column.header) : column.accessorKey}
            </div>
          ))}
        </div>
      </div>
      
      {/* Virtualized Rows Container */}
      <div
        ref={parentRef}
        className="overflow-auto border-b border-neutral-200"
        style={{ height: '600px' }} // Fixed height for virtual scrolling
      >
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            width: totalWidth,
            position: 'relative'
          }}
        >
          {virtualItems.map((virtualRow) => {
            const row = data[virtualRow.index]
            return (
              <div
                key={virtualRow.key}
                data-index={virtualRow.index}
                ref={virtualizer.measureElement}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`
                }}
              >
                {/* Render row */}
                <div
                  className="flex border-b border-neutral-200 hover:bg-neutral-50 cursor-pointer"
                  onClick={() => onRowClick && onRowClick(row)}
                >
                  {columns.map((column, colIdx) => (
                    <div
                      key={colIdx}
                      className="px-4 py-3 text-sm border-r border-neutral-200 last:border-r-0"
                      style={{ width: column.size || 150 }}
                    >
                      {column.cell ? column.cell({ row: { original: row } }) : (row[column.accessorKey] || '')}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      
      {/* Loading indicator */}
      {loading && data.length > 0 && (
        <div className="flex items-center justify-center py-4 bg-neutral-50">
          <Spinner size="sm" />
          <span className="ml-2 text-sm text-neutral-600">Loading more...</span>
        </div>
      )}
    </div>
  )
}

