// SavedViewsDropdown Component
// View selector dropdown with save current view functionality

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Save, Trash2, X } from 'lucide-react'
import { useUIStore } from '@/stores/useUIStore'
import { Modal } from './Modal'
import { Input } from './Input'
import { Button } from './Button'

/**
 * SavedViewsDropdown Component
 * 
 * @param {Object} props
 * @param {Function} props.onViewChange - Callback when view is changed
 * @param {Function} props.getCurrentViewConfig - Function to get current view config
 * @param {string} props.className - Additional CSS classes
 */
export const SavedViewsDropdown = ({
  onViewChange,
  getCurrentViewConfig,
  className = ''
}) => {
  const { savedViews, currentView, loadView, saveView, deleteView } = useUIStore()
  const [isOpen, setIsOpen] = useState(false)
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false)
  const [viewName, setViewName] = useState('')
  const [viewToDelete, setViewToDelete] = useState(null)
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleViewSelect = (viewId) => {
    const view = loadView(viewId)
    if (view && onViewChange) {
      onViewChange(view)
    }
    setIsOpen(false)
  }

  const handleSaveView = () => {
    if (!viewName.trim()) return

    const config = getCurrentViewConfig ? getCurrentViewConfig() : {}
    const newView = saveView(viewName.trim(), config)
    
    if (onViewChange) {
      onViewChange(newView)
    }
    
    setViewName('')
    setIsSaveModalOpen(false)
    setIsOpen(false)
  }

  const handleDeleteClick = (e, viewId) => {
    e.stopPropagation()
    setViewToDelete(viewId)
  }

  const handleConfirmDelete = () => {
    if (viewToDelete) {
      deleteView(viewToDelete)
      setViewToDelete(null)
      setIsOpen(false)
    }
  }

  const currentViewName = currentView?.name || 'Default View'

  return (
    <>
      <div className={`relative ${className}`} ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-md hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-brand-blue-500 focus:ring-offset-2"
          aria-label="Select saved view"
          aria-expanded={isOpen}
        >
          <span>{currentViewName}</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-neutral-300 rounded-md shadow-lg z-50">
            <div className="p-2">
              {savedViews.length > 0 && (
                <>
                  {savedViews.map(view => (
                    <div
                      key={view.id}
                      className="group flex items-center justify-between px-3 py-2 text-sm rounded-md hover:bg-neutral-100 cursor-pointer"
                      onClick={() => handleViewSelect(view.id)}
                    >
                      <span className={currentView?.id === view.id ? 'font-medium text-brand-blue-700' : 'text-neutral-700'}>
                        {view.name}
                      </span>
                      <button
                        onClick={(e) => handleDeleteClick(e, view.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-neutral-400 hover:text-error-600 transition-opacity"
                        aria-label={`Delete ${view.name}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <div className="border-t border-neutral-200 my-1" />
                </>
              )}
              <button
                onClick={() => setIsSaveModalOpen(true)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-brand-blue-600 rounded-md hover:bg-brand-blue-50 transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Current View
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Save View Modal */}
      <Modal
        isOpen={isSaveModalOpen}
        onClose={() => {
          setIsSaveModalOpen(false)
          setViewName('')
        }}
        title="Save View"
      >
        <div className="space-y-4">
          <Input
            label="View Name"
            value={viewName}
            onChange={(e) => setViewName(e.target.value)}
            placeholder="Enter view name"
            required
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter' && viewName.trim()) {
                handleSaveView()
              }
            }}
          />
          <div className="flex gap-2 justify-end">
            <Button
              onClick={() => {
                setIsSaveModalOpen(false)
                setViewName('')
              }}
              variant="secondary"
              size="sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveView}
              variant="primary"
              size="sm"
              disabled={!viewName.trim()}
            >
              Save
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={viewToDelete !== null}
        onClose={() => setViewToDelete(null)}
        title="Delete View"
      >
        <div className="space-y-4">
          <p className="text-neutral-700">
            Are you sure you want to delete "{savedViews.find(v => v.id === viewToDelete)?.name}"? This action cannot be undone.
          </p>
          <div className="flex gap-2 justify-end">
            <Button
              onClick={() => setViewToDelete(null)}
              variant="secondary"
              size="sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmDelete}
              variant="primary"
              size="sm"
              className="bg-error-600 hover:bg-error-700"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}

