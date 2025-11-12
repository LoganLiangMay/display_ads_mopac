// PromptExecutor Component
// Executes prompt with variable substitution

import { useState, useMemo } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { Button } from '@/common/Button'
import { TextArea } from '@/common/TextArea'
import { Play } from 'lucide-react'

/**
 * PromptExecutor Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Object} props.prompt - Prompt to execute
 * @param {Function} props.onExecute - Callback when prompt is executed
 */
export const PromptExecutor = ({
  isOpen,
  onClose,
  prompt,
  onExecute
}) => {
  const [variableValues, setVariableValues] = useState({})

  // Initialize variable values
  useState(() => {
    if (prompt?.variables) {
      const initialValues = {}
      prompt.variables.forEach(variable => {
        initialValues[variable] = ''
      })
      setVariableValues(initialValues)
    }
  }, [prompt])

  // Substitute variables in prompt text
  const filledPrompt = useMemo(() => {
    if (!prompt?.prompt) return ''

    let filled = prompt.prompt
    prompt.variables?.forEach(variable => {
      const value = variableValues[variable] || `[${variable}]`
      filled = filled.replace(new RegExp(`\\[${variable}\\]`, 'g'), value)
    })

    return filled
  }, [prompt, variableValues])

  const handleExecute = () => {
    // Check if all variables are filled
    const missingVariables = prompt.variables?.filter(
      variable => !variableValues[variable] || variableValues[variable].trim() === ''
    )

    if (missingVariables && missingVariables.length > 0) {
      alert(`Please fill in all variables: ${missingVariables.join(', ')}`)
      return
    }

    onExecute?.(filledPrompt, variableValues)
    onClose()
  }

  if (!prompt) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Execute: ${prompt.name}`}
      className="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Variable Inputs */}
        {prompt.variables && prompt.variables.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-neutral-700">Fill Variables</h3>
            {prompt.variables.map(variable => (
              <Input
                key={variable}
                label={variable.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                value={variableValues[variable] || ''}
                onChange={(e) => setVariableValues({
                  ...variableValues,
                  [variable]: e.target.value
                })}
                placeholder={`Enter ${variable}`}
                required
              />
            ))}
          </div>
        )}

        {/* Preview */}
        <div>
          <h3 className="text-sm font-medium text-neutral-700 mb-2">Preview</h3>
          <TextArea
            value={filledPrompt}
            readOnly
            rows={6}
            className="bg-neutral-50 font-mono text-sm"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end pt-4 border-t border-neutral-200">
          <Button onClick={onClose} variant="secondary" size="sm">
            Cancel
          </Button>
          <Button
            onClick={handleExecute}
            variant="primary"
            size="sm"
            className="flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            Execute Prompt
          </Button>
        </div>
      </div>
    </Modal>
  )
}

