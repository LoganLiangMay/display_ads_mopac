// DashboardWidget Component
// Wrapper component for all widget types with configuration modal

import { useState } from 'react'
import { Settings, X } from 'lucide-react'
import { Button } from './Button'
import { Modal } from './Modal'

/**
 * DashboardWidget Component
 * Wrapper for dashboard widgets with configuration modal
 * 
 * @param {Object} props
 * @param {string} props.id - Widget ID
 * @param {string} props.type - Widget type ('metrics' | 'table' | 'chart' | 'feed' | 'custom')
 * @param {Object} props.config - Widget configuration
 * @param {Function} props.onConfigChange - Callback when config changes
 * @param {Function} props.onDelete - Callback when widget is deleted
 * @param {React.ReactNode} props.children - Widget content
 * @param {boolean} props.isEditing - Whether dashboard is in edit mode
 */
export const DashboardWidget = ({
  id,
  type,
  config = {},
  onConfigChange,
  onDelete,
  children,
  isEditing = false
}) => {
  const [isConfigOpen, setIsConfigOpen] = useState(false)

  const handleConfigSave = (newConfig) => {
    if (onConfigChange) {
      onConfigChange(id, { ...config, ...newConfig })
    }
    setIsConfigOpen(false)
  }

  return (
    <div className="relative h-full w-full bg-white rounded-lg border border-neutral-200 shadow-sm">
      {/* Widget Header */}
      <div className="flex items-center justify-between p-3 border-b border-neutral-200">
        <h3 className="text-sm font-medium text-neutral-700 capitalize">
          {type === 'metrics' && 'Metrics Overview'}
          {type === 'table' && 'Campaign Table'}
          {type === 'chart' && 'Chart'}
          {type === 'feed' && 'Activity Feed'}
          {type === 'custom' && config.name || 'Custom Widget'}
        </h3>
        {isEditing && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsConfigOpen(true)}
              className="p-1 text-neutral-400 hover:text-neutral-600 transition-colors"
              aria-label="Configure widget"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete?.(id)}
              className="p-1 text-neutral-400 hover:text-error-600 transition-colors"
              aria-label="Delete widget"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Widget Content */}
      <div className="p-0 overflow-visible">
        {children}
      </div>

      {/* Configuration Modal */}
      {isConfigOpen && (
        <WidgetConfigModal
          isOpen={isConfigOpen}
          onClose={() => setIsConfigOpen(false)}
          type={type}
          config={config}
          onSave={handleConfigSave}
        />
      )}
    </div>
  )
}

/**
 * WidgetConfigModal Component
 * Modal for configuring widget settings
 */
const WidgetConfigModal = ({ isOpen, onClose, type, config, onSave }) => {
  const [localConfig, setLocalConfig] = useState(config)

  const handleSave = () => {
    onSave(localConfig)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Configure ${type} Widget`}
      className="max-w-md"
    >
      <div className="space-y-4">
        {/* Type-specific configuration */}
        {type === 'metrics' && (
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Select Metrics
            </label>
            <div className="space-y-2">
              {['spend', 'conversions', 'roas', 'impressions'].map(metric => (
                <label key={metric} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={localConfig.metrics?.includes(metric) || false}
                    onChange={(e) => {
                      const metrics = localConfig.metrics || []
                      if (e.target.checked) {
                        setLocalConfig({ ...localConfig, metrics: [...metrics, metric] })
                      } else {
                        setLocalConfig({ ...localConfig, metrics: metrics.filter(m => m !== metric) })
                      }
                    }}
                    className="rounded border-neutral-300 text-brand-blue-600 focus:ring-brand-blue-500"
                  />
                  <span className="text-sm text-neutral-700 capitalize">{metric}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {type === 'chart' && (
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Chart Type
            </label>
            <select
              value={localConfig.chartType || 'line'}
              onChange={(e) => setLocalConfig({ ...localConfig, chartType: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-brand-blue-500 focus:border-brand-blue-500"
            >
              <option value="line">Line Chart</option>
              <option value="bar">Bar Chart</option>
              <option value="pie">Pie Chart</option>
            </select>
          </div>
        )}

        <div className="flex gap-2 justify-end pt-4 border-t border-neutral-200">
          <Button onClick={onClose} variant="secondary" size="sm">
            Cancel
          </Button>
          <Button onClick={handleSave} variant="primary" size="sm">
            Save
          </Button>
        </div>
      </div>
    </Modal>
  )
}

