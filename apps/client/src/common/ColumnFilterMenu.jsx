// ColumnFilterMenu Component
// Dropdown menu for filtering table columns by type
// Type-specific inputs: number (min/max), string (search), enum (checkboxes)

import { useState, useRef, useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'

/**
 * ColumnFilterMenu Component
 * 
 * @param {Object} props
 * @param {string} props.columnId - Column ID
 * @param {string} props.columnType - Column type: 'number' | 'string' | 'enum'
 * @param {Array} props.enumOptions - Options for enum type
 * @param {Object} props.currentFilter - Current filter value
 * @param {Function} props.onApply - Apply filter handler
 * @param {Function} props.onClear - Clear filter handler
 * @param {Function} props.onClose - Close menu handler
 */
export const ColumnFilterMenu = ({
  columnId,
  columnType = 'string',
  enumOptions = [],
  currentFilter = null,
  onApply,
  onClear,
  onClose
}) => {
  const [filterValue, setFilterValue] = useState(currentFilter || getDefaultFilter())
  const menuRef = useRef(null)

  function getDefaultFilter() {
    switch (columnType) {
      case 'number':
        return { min: '', max: '' }
      case 'string':
        return { search: '' }
      case 'enum':
        return { selected: [] }
      default:
        return null
    }
  }

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [onClose])

  const handleApply = () => {
    if (onApply) {
      onApply(columnId, filterValue)
    }
    onClose()
  }

  const handleClear = () => {
    setFilterValue(getDefaultFilter())
    if (onClear) {
      onClear(columnId)
    }
    onClose()
  }

  const handleEnumToggle = (option) => {
    const selected = filterValue.selected || []
    const newSelected = selected.includes(option)
      ? selected.filter(v => v !== option)
      : [...selected, option]
    setFilterValue({ selected: newSelected })
  }

  const hasFilter = () => {
    if (!filterValue) return false
    switch (columnType) {
      case 'number':
        return filterValue.min !== '' || filterValue.max !== ''
      case 'string':
        return filterValue.search !== ''
      case 'enum':
        return filterValue.selected && filterValue.selected.length > 0
      default:
        return false
    }
  }

  return (
    <div
      ref={menuRef}
      className="absolute top-full left-0 mt-1 w-64 bg-white border border-neutral-300 rounded-md shadow-lg z-50 p-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-neutral-900">Filter Column</h3>
        <button
          onClick={onClose}
          className="text-neutral-400 hover:text-neutral-600"
          aria-label="Close filter menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        {/* Number filter: min/max */}
        {columnType === 'number' && (
          <>
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Min Value
              </label>
              <input
                type="number"
                value={filterValue.min || ''}
                onChange={(e) => setFilterValue({ ...filterValue, min: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                placeholder="Min"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Max Value
              </label>
              <input
                type="number"
                value={filterValue.max || ''}
                onChange={(e) => setFilterValue({ ...filterValue, max: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                placeholder="Max"
              />
            </div>
          </>
        )}

        {/* String filter: search */}
        {columnType === 'string' && (
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Search
            </label>
            <input
              type="text"
              value={filterValue.search || ''}
              onChange={(e) => setFilterValue({ search: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
              placeholder="Search..."
            />
          </div>
        )}

        {/* Enum filter: checkboxes */}
        {columnType === 'enum' && enumOptions.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-2">
              Select Values
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {enumOptions.map(option => (
                <label
                  key={option.value || option}
                  className="flex items-center gap-2 cursor-pointer hover:bg-neutral-50 p-1 rounded"
                >
                  <input
                    type="checkbox"
                    checked={(filterValue.selected || []).includes(option.value || option)}
                    onChange={() => handleEnumToggle(option.value || option)}
                    className="rounded border-neutral-300 text-brand-blue-600 focus:ring-brand-blue-500"
                  />
                  <span className="text-sm text-neutral-700">
                    {option.label || option}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-4 pt-3 border-t border-neutral-200">
        <Button
          onClick={handleClear}
          variant="secondary"
          size="sm"
          disabled={!hasFilter()}
          className="flex-1"
        >
          Clear
        </Button>
        <Button
          onClick={handleApply}
          variant="primary"
          size="sm"
          className="flex-1"
        >
          Apply
        </Button>
      </div>
    </div>
  )
}

