// DataTable Component
// Generic table component with sorting, loading, error states
// Built on @tanstack/react-table

import { useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender
} from '@tanstack/react-table'
import { useState } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, Filter } from 'lucide-react'
import { Spinner } from './Spinner'
import { Alert } from './Alert'
import { Button } from './Button'
import { ColumnFilterMenu } from './ColumnFilterMenu'

/**
 * DataTable Component
 * 
 * @param {Object} props
 * @param {Array} props.data - Table data array
 * @param {Array} props.columns - Column definitions
 * @param {boolean} props.loading - Show loading state
 * @param {Error} props.error - Error object to display
 * @param {Function} props.onRowClick - Row click handler
 * @param {Function} props.onRetry - Retry handler for error state
 * @param {Function} props.onCreate - Create handler for empty state
 * @param {string} props.className - Additional CSS classes
 */
export const DataTable = ({
  data = [],
  columns = [],
  loading = false,
  error = null,
  onRowClick,
  onRetry,
  onCreate,
  onFilterChange,
  className = ''
}) => {
  const [hoveredColumnId, setHoveredColumnId] = useState(null)
  const [openFilterMenu, setOpenFilterMenu] = useState(null)
  const [columnFilters, setColumnFilters] = useState({})

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: []
    }
  })

  const handleFilterApply = (columnId, filterValue) => {
    const newFilters = { ...columnFilters, [columnId]: filterValue }
    setColumnFilters(newFilters)
    if (onFilterChange) {
      onFilterChange(newFilters)
    }
  }

  const handleFilterClear = (columnId) => {
    const newFilters = { ...columnFilters }
    delete newFilters[columnId]
    setColumnFilters(newFilters)
    if (onFilterChange) {
      onFilterChange(newFilters)
    }
  }

  const getColumnType = (column) => {
    // Determine column type from column definition or accessor
    if (column.columnDef.filterType) {
      return column.columnDef.filterType
    }
    const accessor = column.columnDef.accessorKey
    if (accessor === 'spend' || accessor === 'roas' || accessor === 'ctr' || accessor === 'cpc' || accessor === 'conversions') {
      return 'number'
    }
    if (accessor === 'status') {
      return 'enum'
    }
    return 'string'
  }

  const getEnumOptions = (column) => {
    // Get enum options from column definition or provide defaults
    if (column.columnDef.filterOptions) {
      return column.columnDef.filterOptions
    }
    if (column.columnDef.accessorKey === 'status') {
      return [
        { value: 'active', label: 'Active' },
        { value: 'paused', label: 'Paused' },
        { value: 'ended', label: 'Ended' }
      ]
    }
    return []
  }
  
  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Spinner size="lg" />
        <span className="ml-3 text-neutral-600">Loading...</span>
      </div>
    )
  }
  
  // Error state
  if (error) {
    return (
      <div className="p-8">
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
  
  // Empty state
  if (data.length === 0) {
    return (
      <div className="text-center py-12 px-4">
        <p className="text-neutral-600 text-base mb-2">No campaigns found.</p>
        <p className="text-neutral-500 text-sm mb-4">Create your first campaign to get started.</p>
        {onCreate && (
          <Button onClick={onCreate} variant="primary" size="sm">
            Create Campaign
          </Button>
        )}
      </div>
    )
  }
  
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full divide-y divide-neutral-200">
        <thead className="bg-neutral-50">
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map(header => {
                const canSort = header.column.getCanSort()
                const sortDirection = header.column.getIsSorted()
                const columnId = header.column.id
                const showFilter = header.column.columnDef.enableFiltering !== false && columnId !== 'select' && columnId !== 'actions'
                const isHovered = hoveredColumnId === columnId
                const isFilterOpen = openFilterMenu === columnId
                const hasActiveFilter = columnFilters[columnId]
                
                return (
                  <th
                    key={header.id}
                    className={`px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider relative ${
                      canSort ? 'cursor-pointer hover:bg-neutral-100' : ''
                    }`}
                    onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                    onMouseEnter={() => setHoveredColumnId(columnId)}
                    onMouseLeave={() => setHoveredColumnId(null)}
                  >
                    <div className="flex items-center gap-2">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {canSort && (
                        <span className="text-neutral-400">
                          {sortDirection === 'asc' ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : sortDirection === 'desc' ? (
                            <ArrowDown className="h-3 w-3" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3" />
                          )}
                        </span>
                      )}
                      {showFilter && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setOpenFilterMenu(isFilterOpen ? null : columnId)
                          }}
                          className={`ml-auto p-1 rounded hover:bg-neutral-200 transition-colors ${
                            hasActiveFilter ? 'text-brand-blue-600' : 'text-neutral-400'
                          } ${isHovered || isFilterOpen ? 'opacity-100' : 'opacity-0'}`}
                          aria-label={`Filter ${columnId}`}
                        >
                          <Filter className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    {isFilterOpen && (
                      <ColumnFilterMenu
                        columnId={columnId}
                        columnType={getColumnType(header.column)}
                        enumOptions={getEnumOptions(header.column)}
                        currentFilter={columnFilters[columnId]}
                        onApply={handleFilterApply}
                        onClear={handleFilterClear}
                        onClose={() => setOpenFilterMenu(null)}
                      />
                    )}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody className="bg-white divide-y divide-neutral-200">
          {table.getRowModel().rows.map(row => (
            <tr
              key={row.id}
              className={`${onRowClick ? 'cursor-pointer hover:bg-neutral-50 transition-colors' : ''} border-b border-neutral-200`}
              onClick={() => onRowClick?.(row.original)}
            >
              {row.getVisibleCells().map(cell => (
                <td key={cell.id} className="px-4 py-3 whitespace-nowrap text-sm text-neutral-900">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

