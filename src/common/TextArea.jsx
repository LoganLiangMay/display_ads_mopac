// TextArea Component
// Multi-line text input with same features as Input

import { forwardRef } from 'react'

/**
 * TextArea Component
 * 
 * @param {Object} props
 * @param {string} props.label - TextArea label
 * @param {string} props.error - Error message to display
 * @param {boolean} props.required - Show required indicator
 * @param {number} props.rows - Number of rows (default: 3)
 * @param {string} props.className - Additional CSS classes
 */
export const TextArea = forwardRef(({
  label,
  error,
  required = false,
  rows = 3,
  className = '',
  id,
  ...props
}, ref) => {
  const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`
  
  const textareaClasses = [
    'block w-full rounded-md border px-3 py-2 text-sm',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    error
      ? 'border-error-500 focus:border-error-500 focus:ring-error-500'
      : 'border-neutral-300 focus:border-primary-500 focus:ring-primary-500',
    'disabled:bg-neutral-50 disabled:text-neutral-500 disabled:cursor-not-allowed',
    'resize-y',
    className
  ].filter(Boolean).join(' ')
  
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={textareaId} className="block text-sm font-medium text-neutral-700 mb-1">
          {label}
          {required && <span className="text-error-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={textareaClasses}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${textareaId}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${textareaId}-error`} className="mt-1 text-sm text-error-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
})

TextArea.displayName = 'TextArea'

