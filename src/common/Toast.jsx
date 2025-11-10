// Toast Notification System
// Toast notifications that appear and auto-dismiss

import { create } from 'zustand'
import { createPortal } from 'react-dom'
import { useEffect } from 'react'
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'

// Toast Store
const useToastStore = create((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast = { id, ...toast, createdAt: Date.now() }
    set((state) => ({ toasts: [...state.toasts, newToast] }))
    
    // Auto-dismiss after duration (default 5 seconds)
    const duration = toast.duration || 5000
    setTimeout(() => {
      useToastStore.getState().removeToast(id)
    }, duration)
    
    return id
  },
  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter(t => t.id !== id) }))
  }
}))

// Toast Component
const Toast = ({ toast, onDismiss }) => {
  const variantConfig = {
    success: {
      bg: 'bg-success-50',
      border: 'border-success-500',
      text: 'text-success-700',
      icon: CheckCircle,
      iconColor: 'text-success-500'
    },
    error: {
      bg: 'bg-error-50',
      border: 'border-error-500',
      text: 'text-error-700',
      icon: XCircle,
      iconColor: 'text-error-500'
    },
    warning: {
      bg: 'bg-warning-50',
      border: 'border-warning-500',
      text: 'text-warning-700',
      icon: AlertTriangle,
      iconColor: 'text-warning-500'
    },
    info: {
      bg: 'bg-info-50',
      border: 'border-info-500',
      text: 'text-info-700',
      icon: Info,
      iconColor: 'text-info-500'
    }
  }
  
  const config = variantConfig[toast.variant] || variantConfig.info
  const Icon = config.icon
  
  return (
    <div
      className={`
        border-l-4 rounded-md p-4 shadow-lg mb-2
        ${config.bg} ${config.border} ${config.text}
        animate-in slide-in-from-right
      `}
      role="alert"
    >
      <div className="flex items-start">
        <Icon className={`w-5 h-5 ${config.iconColor} flex-shrink-0 mt-0.5`} />
        <div className="ml-3 flex-1">
          {toast.title && (
            <h3 className="text-sm font-semibold mb-1">
              {toast.title}
            </h3>
          )}
          <div className="text-sm">
            {toast.message}
          </div>
        </div>
        <button
          onClick={() => onDismiss(toast.id)}
          className={`ml-4 ${config.text} hover:opacity-75 transition-opacity`}
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// Toast Container Component
export const ToastContainer = () => {
  const toasts = useToastStore((state) => state.toasts)
  const removeToast = useToastStore((state) => state.removeToast)
  
  if (toasts.length === 0) return null
  
  return createPortal(
    <div className="fixed top-4 right-4 z-50 w-full max-w-sm space-y-2">
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onDismiss={removeToast} />
      ))}
    </div>,
    document.body
  )
}

// Toast Hook
export const useToast = () => {
  const addToast = useToastStore((state) => state.addToast)
  
  return {
    toast: (message, options = {}) => {
      return addToast({ message, ...options })
    },
    success: (message, options = {}) => {
      return addToast({ message, variant: 'success', ...options })
    },
    error: (message, options = {}) => {
      return addToast({ message, variant: 'error', duration: 7000, ...options })
    },
    warning: (message, options = {}) => {
      return addToast({ message, variant: 'warning', ...options })
    },
    info: (message, options = {}) => {
      return addToast({ message, variant: 'info', ...options })
    }
  }
}

// Export toast function for convenience
export const toast = {
  success: (message, options) => useToastStore.getState().addToast({ message, variant: 'success', ...options }),
  error: (message, options) => useToastStore.getState().addToast({ message, variant: 'error', duration: 7000, ...options }),
  warning: (message, options) => useToastStore.getState().addToast({ message, variant: 'warning', ...options }),
  info: (message, options) => useToastStore.getState().addToast({ message, variant: 'info', ...options })
}

