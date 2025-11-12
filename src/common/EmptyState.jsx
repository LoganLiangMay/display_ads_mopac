// EmptyState Component
// Contextual empty states for when there's no data

import { Button } from './Button'

/**
 * EmptyState Component
 * Displays contextual empty states when there's no data
 * 
 * @param {Object} props
 * @param {string} props.icon - Emoji or icon to display
 * @param {string} props.title - Title text
 * @param {string} props.description - Description text
 * @param {Object} props.action - Optional action button
 * @param {string} props.action.label - Action button label
 * @param {Function} props.action.onClick - Action button click handler
 * @param {string} props.action.variant - Action button variant
 */
export const EmptyState = ({
  icon,
  title,
  description,
  action
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {/* Icon */}
      <div className="w-16 h-16 mb-4 flex items-center justify-center text-5xl">
        {icon}
      </div>
      
      {/* Title */}
      <h3 className="text-lg font-semibold text-neutral-900 mb-2">
        {title}
      </h3>
      
      {/* Description */}
      <p className="text-sm text-neutral-600 max-w-md mb-6">
        {description}
      </p>
      
      {/* Action button (optional) */}
      {action && (
        <Button 
          onClick={action.onClick}
          variant={action.variant || 'primary'}
        >
          {action.label}
        </Button>
      )}
    </div>
  )
}

