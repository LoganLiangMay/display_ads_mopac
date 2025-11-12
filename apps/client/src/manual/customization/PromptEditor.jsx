// PromptEditor Component
// Form for editing AI prompts with variables

import { useState, useEffect } from 'react'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { TextArea } from '@/common/TextArea'
import { Button } from '@/common/Button'
import { useUIStore } from '@/stores/useUIStore'
import { toast } from '@/common/Toast'

/**
 * PromptEditor Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Object} props.prompt - Existing prompt to edit (optional)
 */
export const PromptEditor = ({
  isOpen,
  onClose,
  prompt = null
}) => {
  const { createPrompt, updatePrompt } = useUIStore()
  const [name, setName] = useState('')
  const [promptText, setPromptText] = useState('')
  const [description, setDescription] = useState('')
  const [variables, setVariables] = useState([])
  const [newVariable, setNewVariable] = useState('')

  useEffect(() => {
    if (prompt) {
      setName(prompt.name || '')
      setPromptText(prompt.prompt || '')
      setDescription(prompt.description || '')
      setVariables(prompt.variables || [])
    } else {
      setName('')
      setPromptText('')
      setDescription('')
      setVariables([])
    }
  }, [prompt, isOpen])

  // Extract variables from prompt text
  const extractVariables = (text) => {
    const variablePattern = /\[(\w+)\]/g
    const matches = []
    let match
    while ((match = variablePattern.exec(text)) !== null) {
      if (!matches.includes(match[1])) {
        matches.push(match[1])
      }
    }
    return matches
  }

  useEffect(() => {
    if (promptText) {
      const extracted = extractVariables(promptText)
      setVariables(extracted)
    }
  }, [promptText])

  const handleAddVariable = () => {
    if (newVariable.trim() && !variables.includes(newVariable.trim())) {
      setVariables([...variables, newVariable.trim()])
      setNewVariable('')
    }
  }

  const handleRemoveVariable = (variable) => {
    setVariables(variables.filter(v => v !== variable))
  }

  const handleSave = () => {
    if (!name.trim() || !promptText.trim()) {
      toast.error('Name and prompt text are required')
      return
    }

    const promptData = {
      id: prompt?.id || `prompt_${Date.now()}`,
      name: name.trim(),
      prompt: promptText.trim(),
      description: description.trim() || undefined,
      variables: variables
    }

    if (prompt) {
      updatePrompt(prompt.id, promptData)
      toast.success('Prompt updated')
    } else {
      createPrompt(promptData)
      toast.success('Prompt created')
    }

    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={prompt ? 'Edit Prompt' : 'Create Prompt'}
      className="max-w-2xl"
    >
      <div className="space-y-4">
        <Input
          label="Prompt Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Launch Seasonal Sale"
          required
          autoFocus
        />

        <TextArea
          label="Prompt Text"
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
          placeholder='e.g., Create a seasonal campaign using my Holiday Sale template. Set budget to $200/day, update all copy to include [SALE_NAME], and set automated rules to pause if ROAS drops below 2.5x'
          rows={6}
          required
        />

        <div className="text-xs text-neutral-500">
          Use [VARIABLE_NAME] syntax to create variables that can be filled when executing the prompt.
        </div>

        {/* Variables */}
        {variables.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Variables
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {variables.map(variable => (
                <span
                  key={variable}
                  className="px-2 py-1 text-sm bg-brand-blue-50 border border-brand-blue-200 rounded flex items-center gap-1"
                >
                  [{variable}]
                  <button
                    onClick={() => handleRemoveVariable(variable)}
                    className="text-brand-blue-600 hover:text-brand-blue-800"
                    aria-label={`Remove ${variable}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <TextArea
          label="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe when to use this prompt..."
          rows={2}
        />

        <div className="flex gap-2 justify-end pt-4 border-t border-neutral-200">
          <Button onClick={onClose} variant="secondary" size="sm">
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="primary"
            size="sm"
            disabled={!name.trim() || !promptText.trim()}
          >
            {prompt ? 'Update Prompt' : 'Create Prompt'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

