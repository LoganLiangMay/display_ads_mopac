// PromptLibrary Component
// Shows list of saved AI prompts with CRUD operations

import { useState } from 'react'
import { useUIStore } from '@/stores/useUIStore'
import { Button } from '@/common/Button'
import { Modal } from '@/common/Modal'
import { Plus, Edit2, Trash2, Play } from 'lucide-react'
import { PromptEditor } from './PromptEditor'
import { PromptExecutor } from './PromptExecutor'
import { toast } from '@/common/Toast'

/**
 * PromptLibrary Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onExecutePrompt - Callback when prompt is executed
 */
export const PromptLibrary = ({
  isOpen,
  onClose,
  onExecutePrompt
}) => {
  const { savedPrompts, deletePrompt } = useUIStore()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isExecutorOpen, setIsExecutorOpen] = useState(false)
  const [selectedPrompt, setSelectedPrompt] = useState(null)
  const [promptToDelete, setPromptToDelete] = useState(null)

  const handleCreatePrompt = () => {
    setSelectedPrompt(null)
    setIsCreateModalOpen(true)
  }

  const handleEditPrompt = (prompt) => {
    setSelectedPrompt(prompt)
    setIsEditModalOpen(true)
  }

  const handleExecutePrompt = (prompt) => {
    setSelectedPrompt(prompt)
    setIsExecutorOpen(true)
  }

  const handleDeletePrompt = async (promptId) => {
    try {
      deletePrompt(promptId)
      toast.success('Prompt deleted')
      setPromptToDelete(null)
    } catch (err) {
      toast.error('Failed to delete prompt')
    }
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="AI Prompt Library"
        className="max-w-4xl"
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-600">
              Save and reuse AI prompts for your workflows
            </p>
            <Button
              onClick={handleCreatePrompt}
              variant="primary"
              size="sm"
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Prompt
            </Button>
          </div>

          {/* Prompts Grid */}
          {savedPrompts.length === 0 ? (
            <div className="p-12 text-center border border-neutral-200 rounded-lg">
              <p className="text-neutral-600 mb-4">No saved prompts yet</p>
              <Button onClick={handleCreatePrompt} variant="secondary" size="sm">
                Create Your First Prompt
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedPrompts.map(prompt => (
                <div
                  key={prompt.id}
                  className="p-4 border border-neutral-200 rounded-lg hover:border-brand-blue-500 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-neutral-900">{prompt.name}</h3>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEditPrompt(prompt)}
                        className="p-1 text-neutral-400 hover:text-neutral-600"
                        aria-label="Edit prompt"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setPromptToDelete(prompt.id)}
                        className="p-1 text-neutral-400 hover:text-error-600"
                        aria-label="Delete prompt"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {prompt.description && (
                    <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
                      {prompt.description}
                    </p>
                  )}
                  
                  {prompt.variables && prompt.variables.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs text-neutral-500 mb-1">Variables:</div>
                      <div className="flex flex-wrap gap-1">
                        {prompt.variables.map(variable => (
                          <span
                            key={variable}
                            className="px-2 py-0.5 text-xs bg-neutral-100 border border-neutral-300 rounded"
                          >
                            {variable}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <Button
                    onClick={() => handleExecutePrompt(prompt)}
                    variant="primary"
                    size="sm"
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Use Prompt
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Create/Edit Prompt Modal */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <PromptEditor
          isOpen={isCreateModalOpen || isEditModalOpen}
          onClose={() => {
            setIsCreateModalOpen(false)
            setIsEditModalOpen(false)
            setSelectedPrompt(null)
          }}
          prompt={selectedPrompt}
        />
      )}

      {/* Prompt Executor Modal */}
      {isExecutorOpen && selectedPrompt && (
        <PromptExecutor
          isOpen={isExecutorOpen}
          onClose={() => {
            setIsExecutorOpen(false)
            setSelectedPrompt(null)
          }}
          prompt={selectedPrompt}
          onExecute={onExecutePrompt}
        />
      )}

      {/* Delete Confirmation */}
      {promptToDelete && (
        <Modal
          isOpen={!!promptToDelete}
          onClose={() => setPromptToDelete(null)}
          title="Delete Prompt"
        >
          <div className="space-y-4">
            <p className="text-neutral-700">
              Are you sure you want to delete this prompt? This action cannot be undone.
            </p>
            <div className="flex gap-2 justify-end">
              <Button
                onClick={() => setPromptToDelete(null)}
                variant="secondary"
                size="sm"
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleDeletePrompt(promptToDelete)}
                variant="primary"
                size="sm"
                className="bg-error-600 hover:bg-error-700"
              >
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}

