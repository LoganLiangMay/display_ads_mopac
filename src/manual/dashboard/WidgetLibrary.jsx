// WidgetLibrary Component
// Shows available widgets that can be added to dashboard

import { Modal } from '@/common/Modal'
import { Button } from '@/common/Button'
import { BarChart3, Table, TrendingUp, Activity, FileText } from 'lucide-react'

const WIDGET_TYPES = [
  {
    id: 'metrics',
    name: 'Metrics Overview',
    description: 'Display key performance metrics',
    icon: TrendingUp,
    defaultConfig: {
      metrics: ['spend', 'conversions', 'roas', 'impressions']
    }
  },
  {
    id: 'table',
    name: 'Campaign Table',
    description: 'Show campaigns in a table format',
    icon: Table,
    defaultConfig: {
      columns: ['name', 'status', 'spend', 'roas']
    }
  },
  {
    id: 'chart',
    name: 'Chart',
    description: 'Visualize data with charts',
    icon: BarChart3,
    defaultConfig: {
      chartType: 'line'
    }
  },
  {
    id: 'feed',
    name: 'Activity Feed',
    description: 'Recent activity and updates',
    icon: Activity,
    defaultConfig: {}
  },
  {
    id: 'custom',
    name: 'Custom Widget',
    description: 'Create a custom widget',
    icon: FileText,
    defaultConfig: {}
  }
]

/**
 * WidgetLibrary Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onSelectWidget - Callback when widget is selected
 */
export const WidgetLibrary = ({
  isOpen,
  onClose,
  onSelectWidget
}) => {
  const handleSelectWidget = (widgetType) => {
    onSelectWidget?.(widgetType.id)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Widget"
      className="max-w-2xl"
    >
      <div className="space-y-4">
        <p className="text-sm text-neutral-600">
          Select a widget type to add to your dashboard
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {WIDGET_TYPES.map(widgetType => {
            const Icon = widgetType.icon
            return (
              <button
                key={widgetType.id}
                onClick={() => handleSelectWidget(widgetType)}
                className="p-4 border border-neutral-200 rounded-lg hover:border-brand-blue-500 hover:bg-brand-blue-50 transition-colors text-left"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-brand-blue-100 rounded-md">
                    <Icon className="w-5 h-5 text-brand-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-neutral-900 mb-1">
                      {widgetType.name}
                    </h3>
                    <p className="text-sm text-neutral-600">
                      {widgetType.description}
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <div className="flex justify-end pt-4 border-t border-neutral-200">
          <Button onClick={onClose} variant="secondary" size="sm">
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  )
}

