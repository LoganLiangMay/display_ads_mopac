// Action Menu Component
// Three-dot dropdown menu for row actions

import { useState, useRef, useEffect } from 'react'
import { MoreVertical, Edit, Trash2, Copy, Eye } from 'lucide-react'

const DEFAULT_ACTIONS = [
  { id: 'view', label: 'View Details', icon: Eye },
  { id: 'edit', label: 'Edit', icon: Edit },
  { id: 'duplicate', label: 'Duplicate', icon: Copy },
  { id: 'delete', label: 'Delete', icon: Trash2 }
]

/**
 * ActionMenu Component
 * 
 * @param {Object} props
 * @param {Array} props.actions - Array of action objects {id, label, icon?, onClick}
 * @param {ReactNode} props.trigger - Custom trigger element (default: three dots)
 */
export const ActionMenu = ({ 
  actions = DEFAULT_ACTIONS,
  trigger
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  const handleActionClick = (action) => {
    if (action.onClick) {
      action.onClick()
    }
    setIsOpen(false)
  }
  
  return (
    <div className="relative" ref={menuRef}>
      {trigger ? (
        <div onClick={() => setIsOpen(!isOpen)}>
          {trigger}
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 rounded-md hover:bg-neutral-100 transition-colors"
          aria-label="More actions"
          aria-expanded={isOpen}
        >
          <MoreVertical className="h-4 w-4 text-neutral-600" />
        </button>
      )}
      
      {isOpen && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-neutral-200 rounded-md shadow-lg min-w-[160px] z-50">
          <div className="py-1">
            {actions.map((action) => {
              const Icon = action.icon || Edit
              return (
                <button
                  key={action.id}
                  onClick={() => handleActionClick(action)}
                  className="w-full text-left px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100 transition-colors flex items-center gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {action.label}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

