// ColumnChooserModal Component
// Modal for choosing which columns to show/hide, reordering, and resetting

import { useState, useMemo } from 'react'
import { Search, GripVertical, X, RotateCcw } from 'lucide-react'
import { Modal } from './Modal'
import { Input } from './Input'
import { Button } from './Button'
import { useUIStore } from '@/stores/useUIStore'

/**
 * ColumnChooserModal Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Array} props.columns - Column definitions
 * @param {Array} props.visibleColumnIds - Currently visible column IDs
 * @param {Function} props.onColumnVisibilityChange - Callback when visibility changes
 * @param {Function} props.onColumnOrderChange - Callback when order changes
 * @param {Array} props.defaultColumns - Default column order/visibility
 * @param {string} props.tableId - Table ID for persisting settings
 */
export const ColumnChooserModal = ({
  isOpen,
  onClose,
  columns = [],
  visibleColumnIds = [],
  onColumnVisibilityChange,
  onColumnOrderChange,
  defaultColumns = [],
  tableId = 'default'
}) => {
  const { columnOrders, setColumnOrder } = useUIStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [localVisibleIds, setLocalVisibleIds] = useState(visibleColumnIds)
  const [localOrder, setLocalOrder] = useState(() => {
    const savedOrder = columnOrders?.[tableId]
    return savedOrder || columns.map(col => col.id || col.accessorKey)
  })
  const [draggedIndex, setDraggedIndex] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)

  // Filter columns by search term
  const filteredColumns = useMemo(() => {
    if (!searchTerm) return columns
    
    const term = searchTerm.toLowerCase()
    return columns.filter(col => {
      const header = typeof col.header === 'string' ? col.header : col.accessorKey || col.id
      return header?.toLowerCase().includes(term)
    })
  }, [columns, searchTerm])

  // Get column order respecting saved order
  const orderedColumns = useMemo(() => {
    return localOrder
      .map(id => columns.find(col => (col.id || col.accessorKey) === id))
      .filter(Boolean)
      .concat(columns.filter(col => !localOrder.includes(col.id || col.accessorKey)))
  }, [columns, localOrder])

  const handleToggleVisibility = (columnId) => {
    const newVisibleIds = localVisibleIds.includes(columnId)
      ? localVisibleIds.filter(id => id !== columnId)
      : [...localVisibleIds, columnId]
    setLocalVisibleIds(newVisibleIds)
  }

  const handleDragStart = (index) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e, index) => {
    e.preventDefault()
    setDragOverIndex(index)
  }

  const handleDrop = (e, dropIndex) => {
    e.preventDefault()
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null)
      setDragOverIndex(null)
      return
    }

    const newOrder = [...localOrder]
    const draggedId = newOrder[draggedIndex]
    newOrder.splice(draggedIndex, 1)
    newOrder.splice(dropIndex, 0, draggedId)
    
    setLocalOrder(newOrder)
    setDraggedIndex(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
    setDragOverIndex(null)
  }

  const handleReset = () => {
    const defaultOrder = defaultColumns.length > 0 
      ? defaultColumns 
      : columns.map(col => col.id || col.accessorKey)
    const defaultVisible = defaultColumns.length > 0
      ? defaultColumns
      : columns.map(col => col.id || col.accessorKey)
    
    setLocalOrder(defaultOrder)
    setLocalVisibleIds(defaultVisible)
  }

  const handleApply = () => {
    // Save column order
    setColumnOrder(tableId, localOrder)
    
    // Notify parent components
    if (onColumnVisibilityChange) {
      onColumnVisibilityChange(localVisibleIds)
    }
    
    if (onColumnOrderChange) {
      onColumnOrderChange(localOrder)
    }
    
    onClose()
  }

  const getColumnLabel = (column) => {
    if (typeof column.header === 'string') {
      return column.header
    }
    if (column.accessorKey) {
      return column.accessorKey.charAt(0).toUpperCase() + column.accessorKey.slice(1).replace(/([A-Z])/g, ' $1')
    }
    return column.id || 'Column'
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Choose Columns"
      className="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search columns..."
            className="pl-10"
          />
        </div>

        {/* Column List */}
        <div className="border border-neutral-200 rounded-md max-h-96 overflow-y-auto">
          {filteredColumns.length === 0 ? (
            <div className="p-8 text-center text-neutral-500">
              No columns found matching "{searchTerm}"
            </div>
          ) : (
            <div className="divide-y divide-neutral-200">
              {orderedColumns
                .filter(col => filteredColumns.includes(col))
                .map((column, index) => {
                  const columnId = column.id || column.accessorKey
                  const isVisible = localVisibleIds.includes(columnId)
                  const isDragging = draggedIndex === index
                  const isDragOver = dragOverIndex === index
                  
                  return (
                    <div
                      key={columnId}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDrop={(e) => handleDrop(e, index)}
                      onDragEnd={handleDragEnd}
                      className={`
                        flex items-center gap-3 p-3 hover:bg-neutral-50 transition-colors
                        ${isDragging ? 'opacity-50' : ''}
                        ${isDragOver ? 'border-t-2 border-brand-blue-500' : ''}
                      `}
                    >
                      <GripVertical className="w-4 h-4 text-neutral-400 cursor-grab active:cursor-grabbing flex-shrink-0" />
                      <input
                        type="checkbox"
                        checked={isVisible}
                        onChange={() => handleToggleVisibility(columnId)}
                        className="rounded border-neutral-300 text-brand-blue-600 focus:ring-brand-blue-500"
                        id={`column-${columnId}`}
                      />
                      <label
                        htmlFor={`column-${columnId}`}
                        className="flex-1 cursor-pointer text-sm text-neutral-700"
                      >
                        {getColumnLabel(column)}
                      </label>
                    </div>
                  )
                })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
          <Button
            onClick={handleReset}
            variant="secondary"
            size="sm"
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Defaults
          </Button>
          <div className="flex gap-2">
            <Button
              onClick={onClose}
              variant="secondary"
              size="sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              variant="primary"
              size="sm"
            >
              Apply
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

