// DashboardEditor Component
// Edit mode for rearranging dashboard widgets with drag-and-drop

import { useState, useCallback } from 'react'
import GridLayout from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import { Button } from '@/common/Button'
import { Plus } from 'lucide-react'
import { WidgetLibrary } from './WidgetLibrary'

/**
 * DashboardEditor Component
 * 
 * @param {Object} props
 * @param {boolean} props.isEditing - Whether in edit mode
 * @param {Array} props.widgets - Array of widget objects
 * @param {Function} props.onWidgetsChange - Callback when widgets change
 * @param {Function} props.onAddWidget - Callback to add widget
 * @param {Function} props.onDeleteWidget - Callback to delete widget
 * @param {Function} props.onConfigChange - Callback when widget config changes
 * @param {React.ReactNode} props.children - Widget components to render
 */
export const DashboardEditor = ({
  isEditing = false,
  widgets = [],
  onWidgetsChange,
  onAddWidget,
  onDeleteWidget,
  onConfigChange,
  children
}) => {
  const [showWidgetLibrary, setShowWidgetLibrary] = useState(false)

  // Convert widgets to grid layout format
  const layout = widgets.map(widget => ({
    i: widget.id,
    x: widget.position?.x || 0,
    y: widget.position?.y || 0,
    w: widget.position?.w || 4,
    h: widget.position?.h || 3,
    minW: 2,
    minH: 2,
    maxW: 12,
    maxH: 8
  }))

  // Handle layout change
  const handleLayoutChange = useCallback((newLayout) => {
    const updatedWidgets = widgets.map(widget => {
      const layoutItem = newLayout.find(item => item.i === widget.id)
      if (layoutItem) {
        return {
          ...widget,
          position: {
            x: layoutItem.x,
            y: layoutItem.y,
            w: layoutItem.w,
            h: layoutItem.h
          }
        }
      }
      return widget
    })
    onWidgetsChange?.(updatedWidgets)
  }, [widgets, onWidgetsChange])

  // Handle widget add
  const handleAddWidget = (widgetType) => {
    const newWidget = {
      id: `widget_${Date.now()}`,
      type: widgetType,
      position: {
        x: 0,
        y: 0,
        w: 4,
        h: 3
      },
      config: {}
    }
    onAddWidget?.(newWidget)
    setShowWidgetLibrary(false)
  }

  if (!isEditing) {
    // Render widgets in a simple grid when not editing
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {children}
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Edit Mode Header */}
      <div className="mb-4 flex items-center justify-between p-4 bg-neutral-50 border border-neutral-200 rounded-lg">
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">Edit Dashboard</h3>
          <p className="text-sm text-neutral-600">Drag widgets to rearrange, resize by dragging corners</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setShowWidgetLibrary(true)}
            variant="secondary"
            size="sm"
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Widget
          </Button>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="relative w-full">
        <GridLayout
          className="layout"
          layout={layout}
          cols={12}
          rowHeight={60}
          width={typeof window !== 'undefined' ? window.innerWidth - 64 : 1200}
          onLayoutChange={handleLayoutChange}
          isDraggable={isEditing}
          isResizable={isEditing}
          draggableHandle=".widget-drag-handle"
        >
          {widgets.map(widget => (
            <div key={widget.id} className="widget-drag-handle">
              {children.find(child => child.props.widgetId === widget.id) || (
                <div className="p-4 bg-neutral-100 border border-neutral-200 rounded">
                  Widget {widget.id}
                </div>
              )}
            </div>
          ))}
        </GridLayout>
      </div>

      {/* Widget Library Modal */}
      {showWidgetLibrary && (
        <WidgetLibrary
          isOpen={showWidgetLibrary}
          onClose={() => setShowWidgetLibrary(false)}
          onSelectWidget={handleAddWidget}
        />
      )}
    </div>
  )
}

