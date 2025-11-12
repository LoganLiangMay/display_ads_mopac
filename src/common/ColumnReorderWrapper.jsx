// ColumnReorderWrapper Component
// Wrapper for DataTable that enables drag and drop column reordering
// Persists column order to useUIStore

import { useState, useCallback } from 'react'
import { GripVertical } from 'lucide-react'
import { useUIStore } from '@/stores/useUIStore'

/**
 * ColumnReorderWrapper Component
 * Wraps DataTable and adds column reordering functionality
 * 
 * @param {Object} props
 * @param {Array} props.columns - Column definitions
 * @param {React.Component} props.children - DataTable component
 * @param {string} props.tableId - Unique table ID for persisting column order
 */
export const ColumnReorderWrapper = ({
  columns: originalColumns,
  children,
  tableId = 'default'
}) => {
  const { columnOrders, setColumnOrder } = useUIStore()
  const [draggedColumnId, setDraggedColumnId] = useState(null)
  const [dragOverColumnId, setDragOverColumnId] = useState(null)

  // Get saved column order or use original order
  const savedOrder = columnOrders?.[tableId] || originalColumns.map(col => col.id || col.accessorKey)
  
  // Reorder columns based on saved order
  const reorderedColumns = originalColumns.sort((a, b) => {
    const aId = a.id || a.accessorKey
    const bId = b.id || b.accessorKey
    const aIndex = savedOrder.indexOf(aId)
    const bIndex = savedOrder.indexOf(bId)
    
    // If column not in saved order, keep original position
    if (aIndex === -1 && bIndex === -1) return 0
    if (aIndex === -1) return 1
    if (bIndex === -1) return -1
    
    return aIndex - bIndex
  })

  // Add drag handle to column headers
  const columnsWithDragHandle = reorderedColumns.map(column => ({
    ...column,
    header: (props) => {
      const columnId = column.id || column.accessorKey
      const isDragging = draggedColumnId === columnId
      const isDragOver = dragOverColumnId === columnId
      
      return (
        <div
          className={`flex items-center gap-2 group ${isDragging ? 'opacity-50' : ''} ${isDragOver ? 'border-l-2 border-brand-blue-500 pl-2' : ''}`}
          draggable
          onDragStart={(e) => {
            setDraggedColumnId(columnId)
            e.dataTransfer.effectAllowed = 'move'
            e.dataTransfer.setData('text/plain', columnId)
          }}
          onDragOver={(e) => {
            e.preventDefault()
            e.dataTransfer.dropEffect = 'move'
            if (dragOverColumnId !== columnId) {
              setDragOverColumnId(columnId)
            }
          }}
          onDragLeave={() => {
            setDragOverColumnId(null)
          }}
          onDrop={(e) => {
            e.preventDefault()
            const draggedId = e.dataTransfer.getData('text/plain')
            
            if (draggedId !== columnId) {
              const newOrder = [...savedOrder]
              const draggedIndex = newOrder.indexOf(draggedId)
              const dropIndex = newOrder.indexOf(columnId)
              
              // Remove dragged item
              newOrder.splice(draggedIndex, 1)
              // Insert at new position
              newOrder.splice(dropIndex, 0, draggedId)
              
              // Save to store
              setColumnOrder(tableId, newOrder)
            }
            
            setDraggedColumnId(null)
            setDragOverColumnId(null)
          }}
          onDragEnd={() => {
            setDraggedColumnId(null)
            setDragOverColumnId(null)
          }}
        >
          <GripVertical 
            className="w-4 h-4 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing" 
            aria-hidden="true"
          />
          {typeof column.header === 'function' 
            ? column.header(props)
            : column.header || column.accessorKey
          }
        </div>
      )
    }
  }))

  return children(columnsWithDragHandle)
}

