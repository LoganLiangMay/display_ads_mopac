// Date Range Selector Component
// Dropdown for selecting date range (persists to localStorage)

import { useState, useRef, useEffect } from 'react'
import { Calendar, ChevronDown } from 'lucide-react'

const DATE_RANGES = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'custom', label: 'Custom range...' }
]

const getStoredDateRange = () => {
  return localStorage.getItem('dateRange') || '30d'
}

const setStoredDateRange = (range) => {
  localStorage.setItem('dateRange', range)
}

export const DateRangeSelector = ({ onChange }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedRange, setSelectedRange] = useState(getStoredDateRange())
  const dropdownRef = useRef(null)
  
  const selectedOption = DATE_RANGES.find(r => r.id === selectedRange) || DATE_RANGES[1]
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  const handleSelect = (rangeId) => {
    if (rangeId === 'custom') {
      // TODO: Open custom date picker modal
      console.log('Custom date range - to be implemented')
      setIsOpen(false)
      return
    }
    
    setSelectedRange(rangeId)
    setStoredDateRange(rangeId)
    setIsOpen(false)
    
    if (onChange) {
      onChange(rangeId)
    }
  }
  
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-neutral-100 transition-colors text-sm text-neutral-700"
        aria-label="Select date range"
        aria-expanded={isOpen}
      >
        <Calendar className="h-4 w-4 text-neutral-500" />
        <span>{selectedOption.label}</span>
        <ChevronDown className={`h-4 w-4 text-neutral-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 mt-1 bg-white border border-neutral-200 rounded-md shadow-lg min-w-[180px] z-50">
          <div className="py-1">
            {DATE_RANGES.map((range) => (
              <button
                key={range.id}
                onClick={() => handleSelect(range.id)}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-neutral-100 transition-colors ${
                  range.id === selectedRange ? 'bg-brand-blue-50 text-brand-blue-700 font-medium' : 'text-neutral-700'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

