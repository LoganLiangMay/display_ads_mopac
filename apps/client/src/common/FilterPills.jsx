// Filter Pills Component
// Horizontal filter chips for campaign filtering

/**
 * FilterPills Component
 * 
 * @param {Object} props
 * @param {Array<{id: string, label: string}>} props.options - Filter options
 * @param {string} props.active - Active filter ID
 * @param {Function} props.onChange - Callback when filter changes
 */
export const FilterPills = ({ 
  options = [], 
  active, 
  onChange 
}) => {
  return (
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Campaign filters">
      {options.map((option) => {
        const isActive = active === option.id
        return (
          <button
            key={option.id}
            onClick={() => onChange?.(option.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              isActive
                ? 'bg-brand-blue-600 text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
            aria-pressed={isActive}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

