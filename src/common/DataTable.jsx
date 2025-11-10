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
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { Spinner } from './Spinner'
import { Alert } from './Alert'

/**
 * DataTable Component
 * 
 * @param {Object} props
 * @param {Array} props.data - Table data array
 * @param {Array} props.columns - Column definitions
 * @param {boolean} props.loading - Show loading state
 * @param {Error} props.error - Error object to display
 * @param {Function} props.onRowClick - Row click handler
 * @param {string} props.className - Additional CSS classes
 */
export const DataTable = ({
  data = [],
  columns = [],
  loading = false,
  error = null,
  onRowClick,
  className = ''
}) => {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: []
    }
  })
  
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
      <Alert variant="error" title="Error loading data">
        {error.message || 'An error occurred while loading data'}
      </Alert>
    )
  }
  
  // Empty state
  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-neutral-500">
        <p>No data available</p>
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
                
                return (
                  <th
                    key={header.id}
                    className={`px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider ${
                      canSort ? 'cursor-pointer hover:bg-neutral-100' : ''
                    }`}
                    onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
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
                    </div>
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

