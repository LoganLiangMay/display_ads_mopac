// CustomMetricBuilder Component
// Form for creating custom metrics with formula editor and preview

import { useState, useMemo } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { TextArea } from '@/common/TextArea'
import { Button } from '@/common/Button'
import { MetricFormulaEditor } from './MetricFormulaEditor'
import { calculateMetric } from '@/utils/metricCalculator'

/**
 * CustomMetricBuilder Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onSave - Callback when metric is saved
 * @param {Object} props.existingMetric - Existing metric to edit (optional)
 */
export const CustomMetricBuilder = ({
  isOpen,
  onClose,
  onSave,
  existingMetric = null
}) => {
  const [name, setName] = useState(existingMetric?.name || '')
  const [formula, setFormula] = useState(existingMetric?.formula || '')
  const [format, setFormat] = useState(existingMetric?.format || 'number')
  const [decimals, setDecimals] = useState(existingMetric?.decimals || 2)
  const [description, setDescription] = useState(existingMetric?.description || '')
  const [previewData, setPreviewData] = useState({
    google_revenue: 10000,
    google_spend: 5000,
    meta_revenue: 8000,
    meta_spend: 4000,
    conversions: 100,
    clicks: 5000,
    impressions: 50000
  })

  // Calculate preview value
  const previewValue = useMemo(() => {
    if (!formula.trim()) return null
    
    try {
      const result = calculateMetric({ formula }, previewData)
      return result
    } catch (err) {
      return null
    }
  }, [formula, previewData])

  // Format preview value
  const formattedPreview = useMemo(() => {
    if (previewValue === null) return 'Invalid formula'
    
    if (format === 'currency') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(previewValue)
    }
    
    if (format === 'percent') {
      return `${(previewValue * 100).toFixed(decimals)}%`
    }
    
    if (format === 'multiplier') {
      return `${previewValue.toFixed(decimals)}x`
    }
    
    return previewValue.toFixed(decimals)
  }, [previewValue, format, decimals])

  const handleSave = () => {
    if (!name.trim() || !formula.trim()) {
      return
    }

    const metric = {
      id: existingMetric?.id || `metric_${Date.now()}`,
      name: name.trim(),
      formula: formula.trim(),
      format,
      decimals,
      description: description.trim() || undefined
    }

    onSave(metric)
    handleClose()
  }

  const handleClose = () => {
    setName('')
    setFormula('')
    setFormat('number')
    setDecimals(2)
    setDescription('')
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={existingMetric ? 'Edit Custom Metric' : 'Create Custom Metric'}
      className="max-w-3xl"
    >
      <div className="space-y-6">
        {/* Basic Info */}
        <div className="space-y-4">
          <Input
            label="Metric Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Blended ROAS"
            required
            autoFocus
          />

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Description (optional)
            </label>
            <TextArea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this metric calculates..."
              rows={2}
            />
          </div>
        </div>

        {/* Formula Editor */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Formula
          </label>
          <MetricFormulaEditor
            value={formula}
            onChange={setFormula}
            availableFields={[
              'google_revenue',
              'google_spend',
              'meta_revenue',
              'meta_spend',
              'conversions',
              'clicks',
              'impressions'
            ]}
          />
        </div>

        {/* Format Options */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-brand-blue-500 focus:border-brand-blue-500"
            >
              <option value="number">Number</option>
              <option value="currency">Currency</option>
              <option value="percent">Percentage</option>
              <option value="multiplier">Multiplier (e.g., 3.5x)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Decimal Places
            </label>
            <input
              type="number"
              min="0"
              max="10"
              value={decimals}
              onChange={(e) => setDecimals(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-brand-blue-500 focus:border-brand-blue-500"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-neutral-700">Preview</span>
            <span className="text-xs text-neutral-500">Using sample data</span>
          </div>
          <div className="text-2xl font-semibold text-neutral-900">
            {formattedPreview}
          </div>
          {previewValue === null && formula.trim() && (
            <div className="mt-2 text-sm text-error-600">
              Formula error: Check your syntax
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end pt-4 border-t border-neutral-200">
          <Button onClick={handleClose} variant="secondary" size="sm">
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="primary"
            size="sm"
            disabled={!name.trim() || !formula.trim()}
          >
            {existingMetric ? 'Update Metric' : 'Create Metric'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

