// MetricFormulaEditor Component
// Code editor for writing metric formulas with available fields display

import { useState } from 'react'
import { TextArea } from '@/common/TextArea'
import { Info } from 'lucide-react'

/**
 * MetricFormulaEditor Component
 * 
 * @param {Object} props
 * @param {string} props.value - Current formula value
 * @param {Function} props.onChange - Change handler
 * @param {Array<string>} props.availableFields - Available field names
 */
export const MetricFormulaEditor = ({
  value,
  onChange,
  availableFields = []
}) => {
  const [showFields, setShowFields] = useState(false)

  const handleFieldClick = (field) => {
    const cursorPos = document.activeElement?.selectionStart || value.length
    const newValue = 
      value.slice(0, cursorPos) + 
      field + 
      value.slice(cursorPos)
    onChange(newValue)
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <TextArea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., (google_revenue + meta_revenue) / (google_spend + meta_spend)"
          rows={4}
          className="font-mono text-sm"
        />
        <button
          onClick={() => setShowFields(!showFields)}
          className="absolute top-2 right-2 p-1 text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Show available fields"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {/* Available Fields */}
      {showFields && (
        <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-md">
          <div className="text-xs font-medium text-neutral-700 mb-2">
            Available Fields (click to insert):
          </div>
          <div className="flex flex-wrap gap-2">
            {availableFields.map(field => (
              <button
                key={field}
                onClick={() => handleFieldClick(field)}
                className="px-2 py-1 text-xs bg-white border border-neutral-300 rounded hover:bg-brand-blue-50 hover:border-brand-blue-500 transition-colors font-mono"
              >
                {field}
              </button>
            ))}
          </div>
          <div className="mt-2 text-xs text-neutral-600">
            You can use JavaScript operators: +, -, *, /, (, )
          </div>
        </div>
      )}
    </div>
  )
}

