// Notifications Bell Component
// Bell icon with notification badge

import { useState, useRef, useEffect } from 'react'
import { Bell } from 'lucide-react'

export const NotificationsBell = ({ count = 1, onNotificationClick }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  const handleClick = () => {
    setIsOpen(!isOpen)
    if (onNotificationClick) {
      onNotificationClick()
    }
  }
  
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleClick}
        className="relative p-2 rounded-md hover:bg-neutral-100 transition-colors"
        aria-label={`Notifications${count > 0 ? ` (${count} unread)` : ''}`}
        aria-expanded={isOpen}
      >
        <Bell className="h-5 w-5 text-neutral-700" />
        {count > 0 && (
          <span className="absolute top-1 right-1 h-2 w-2 bg-error-red-500 rounded-full border-2 border-white" />
        )}
        {count > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-4 px-1 bg-error-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-neutral-200 rounded-md shadow-lg z-50">
          <div className="p-4 border-b border-neutral-200">
            <h3 className="text-sm font-semibold text-neutral-900">Notifications</h3>
          </div>
          <div className="p-4">
            <p className="text-sm text-neutral-500 text-center py-4">
              {count > 0 ? `You have ${count} unread notification${count > 1 ? 's' : ''}` : 'No new notifications'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

