// DateRangePicker Component
// Date range picker with presets and custom date selection
// Position near grid level (not top nav)

import { useState, useRef, useEffect } from 'react'
import { Calendar, ChevronDown } from 'lucide-react'
import { useFilterStore } from '@/stores/useFilterStore'

const PRESETS = [
  { id: 'today', label: 'Today', getDates: () => {
    const today = new Date()
    return { startDate: today, endDate: today }
  }},
  { id: 'last7', label: 'Last 7 days', getDates: () => {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 6)
    return { startDate, endDate }
  }},
  { id: 'last30', label: 'Last 30 days', getDates: () => {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 29)
    return { startDate, endDate }
  }},
  { id: 'custom', label: 'Custom', getDates: null }
]

/**
 * Format date for display
 */
const formatDate = (date) => {
  if (!date) return ''
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/**
 * Format date for input value (YYYY-MM-DD)
 */
const formatDateInput = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * DateRangePicker Component
 * 
 * @param {Object} props
 * @param {string} props.className - Additional CSS classes
 */
export const DateRangePicker = ({ className = '' }) => {
  const { dateRange, setDateRange } = useFilterStore()
  const [isOpen, setIsOpen] = useState(false)
  const [activePreset, setActivePreset] = useState('last30')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [showCustomInputs, setShowCustomInputs] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
        setShowCustomInputs(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Initialize with last 30 days if no date range set
  useEffect(() => {
    if (!dateRange.startDate && !dateRange.endDate) {
      const preset = PRESETS.find(p => p.id === 'last30')
      if (preset && preset.getDates) {
        const { startDate, endDate } = preset.getDates()
        setDateRange(startDate.toISOString(), endDate.toISOString())
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handlePresetSelect = (preset) => {
    if (preset.id === 'custom') {
      setShowCustomInputs(true)
      setActivePreset('custom')
      return
    }

    if (preset.getDates) {
      const { startDate, endDate } = preset.getDates()
      setDateRange(startDate.toISOString(), endDate.toISOString())
      setActivePreset(preset.id)
      setShowCustomInputs(false)
      setIsOpen(false)
    }
  }

  const handleCustomDateChange = () => {
    if (customStartDate && customEndDate) {
      const startDate = new Date(customStartDate)
      const endDate = new Date(customEndDate)
      
      if (startDate <= endDate) {
        setDateRange(startDate.toISOString(), endDate.toISOString())
        setIsOpen(false)
        setShowCustomInputs(false)
      }
    }
  }

  const getDisplayText = () => {
    if (dateRange.startDate && dateRange.endDate) {
      const start = dateRange.startDate instanceof Date ? dateRange.startDate : new Date(dateRange.startDate)
      const end = dateRange.endDate instanceof Date ? dateRange.endDate : new Date(dateRange.endDate)
      
      // Check if dates are valid
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return 'Last 30 days'
      }
      
      // Check if it matches a preset
      for (const preset of PRESETS) {
        if (preset.getDates) {
          const { startDate: presetStart, endDate: presetEnd } = preset.getDates()
          if (
            formatDateInput(start) === formatDateInput(presetStart) &&
            formatDateInput(end) === formatDateInput(presetEnd)
          ) {
            return preset.label
          }
        }
      }
      
      // Custom range
      return `${formatDate(start)} - ${formatDate(end)}`
    }
    
    return 'Last 30 days'
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-md hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-brand-blue-500 focus:ring-offset-2"
        aria-label="Select date range"
        aria-expanded={isOpen}
      >
        <Calendar className="w-4 h-4" aria-hidden="true" />
        <span>{getDisplayText()}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-neutral-300 rounded-md shadow-lg z-50">
          <div className="p-2">
            {!showCustomInputs ? (
              <>
                {PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    onClick={() => handlePresetSelect(preset)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-md hover:bg-neutral-100 transition-colors ${
                      activePreset === preset.id ? 'bg-brand-blue-50 text-brand-blue-700' : 'text-neutral-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    min={customStartDate}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCustomDateChange}
                    disabled={!customStartDate || !customEndDate}
                    className="flex-1 px-3 py-2 text-sm font-medium text-white bg-brand-blue-600 rounded-md hover:bg-brand-blue-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
                  >
                    Apply
                  </button>
                  <button
                    onClick={() => {
                      setShowCustomInputs(false)
                      setCustomStartDate('')
                      setCustomEndDate('')
                    }}
                    className="px-3 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 rounded-md hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-500"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

