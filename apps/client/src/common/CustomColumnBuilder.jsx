// CustomColumnBuilder Component
// Form for creating custom table columns with formulas

import { useState, useMemo } from 'react'
import { Modal } from './Modal'
import { Input } from './Input'
import { TextArea } from './TextArea'
import { Button } from './Button'
import { MetricFormulaEditor } from '@/manual/customization/MetricFormulaEditor'
import { calculateMetric } from '@/utils/metricCalculator'

/**
 * CustomColumnBuilder Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onSave - Callback when column is saved
 * @param {Object} props.existingColumn - Existing column to edit (optional)
 */
export const CustomColumnBuilder = ({
  isOpen,
  onClose,
  onSave,
  existingColumn = null
}) => {
  const [name, setName] = useState(existingColumn?.name || '')
  const [formula, setFormula] = useState(existingColumn?.formula || '')
  const [format, setFormat] = useState(existingColumn?.format || 'number')
  const [decimals, setDecimals] = useState(existingColumn?.decimals || 2)
  
  // Preview data
  const previewData = useMemo(() => ({
    spend: 5000,
    conversions: 100,
    clicks: 5000,
    impressions: 50000,
    roas: 3.5,
    budget: 10000
  }), [])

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
    
    if (format === 'text') {
      return String(previewValue)
    }
    
    return previewValue.toFixed(decimals)
  }, [previewValue, format, decimals])

  const handleSave = () => {
    if (!name.trim() || !formula.trim()) {
      return
    }

    const column = {
      id: existingColumn?.id || `column_${Date.now()}`,
      name: name.trim(),
      formula: formula.trim(),
      format,
      decimals
    }

    onSave(column)
    handleClose()
  }

  const handleClose = () => {
    setName('')
    setFormula('')
    setFormat('number')
    setDecimals(2)
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={existingColumn ? 'Edit Custom Column' : 'Create Custom Column'}
      className="max-w-2xl"
    >
      <div className="space-y-4">
        <Input
          label="Column Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Days Until Budget Runs Out"
          required
          autoFocus
        />

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Formula
          </label>
          <MetricFormulaEditor
            value={formula}
            onChange={setFormula}
            availableFields={[
              'spend',
              'conversions',
              'clicks',
              'impressions',
              'roas',
              'budget'
            ]}
          />
        </div>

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
              <option value="text">Text</option>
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
            {existingColumn ? 'Update Column' : 'Create Column'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

