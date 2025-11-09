import './TextArea.css'

const TextArea = ({ 
  label,
  error,
  helperText,
  id,
  className = '',
  rows = 4,
  ...props 
}) => {
  const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`
  const hasError = !!error

  return (
    <div className={`textarea-wrapper ${className}`}>
      {label && (
        <label htmlFor={textareaId} className="textarea-label">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`textarea ${hasError ? 'textarea-error' : ''}`}
        {...props}
      />
      {error && <span className="textarea-error-text">{error}</span>}
      {!error && helperText && <span className="textarea-helper-text">{helperText}</span>}
    </div>
  )
}

export default TextArea

