// TemplateLibrary Component
// Shows list of campaign templates with CRUD operations

import { useState, useEffect } from 'react'
import { useUIStore } from '@/stores/useUIStore'
import { templatesAPI } from '@/api/customization'
import { Button } from '@/common/Button'
import { Modal } from '@/common/Modal'
import { Input } from '@/common/Input'
import { TextArea } from '@/common/TextArea'
import { Plus, Edit2, Trash2, Copy, Calendar } from 'lucide-react'
import { toast } from '@/common/Toast'

/**
 * TemplateLibrary Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onUseTemplate - Callback when template is used
 */
export const TemplateLibrary = ({
  isOpen,
  onClose,
  onUseTemplate
}) => {
  const { templates } = useUIStore()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [templateToDelete, setTemplateToDelete] = useState(null)

  const handleCreateTemplate = () => {
    setIsCreateModalOpen(true)
  }

  const handleEditTemplate = (template) => {
    setSelectedTemplate(template)
    setIsEditModalOpen(true)
  }

  const handleDeleteTemplate = async (templateId) => {
    try {
      await templatesAPI.delete(templateId)
      toast.success('Template deleted')
      // Refresh templates from store
    } catch (err) {
      toast.error('Failed to delete template')
    }
  }

  const handleUseTemplate = (template) => {
    onUseTemplate?.(template)
    onClose()
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Campaign Templates"
        className="max-w-4xl"
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-600">
              Create reusable campaign templates for common workflows
            </p>
            <Button
              onClick={handleCreateTemplate}
              variant="primary"
              size="sm"
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Template
            </Button>
          </div>

          {/* Templates Grid */}
          {templates.length === 0 ? (
            <div className="p-12 text-center border border-neutral-200 rounded-lg">
              <p className="text-neutral-600 mb-4">No templates yet</p>
              <Button onClick={handleCreateTemplate} variant="secondary" size="sm">
                Create Your First Template
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map(template => (
                <div
                  key={template.id}
                  className="p-4 border border-neutral-200 rounded-lg hover:border-brand-blue-500 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-neutral-900">{template.name}</h3>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEditTemplate(template)}
                        className="p-1 text-neutral-400 hover:text-neutral-600"
                        aria-label="Edit template"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setTemplateToDelete(template.id)}
                        className="p-1 text-neutral-400 hover:text-error-600"
                        aria-label="Delete template"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {template.description && (
                    <p className="text-sm text-neutral-600 mb-3">{template.description}</p>
                  )}
                  
                  {template.lastUsed && (
                    <div className="flex items-center gap-1 text-xs text-neutral-500 mb-3">
                      <Calendar className="w-3 h-3" />
                      Last used: {new Date(template.lastUsed).toLocaleDateString()}
                    </div>
                  )}
                  
                  <Button
                    onClick={() => handleUseTemplate(template)}
                    variant="primary"
                    size="sm"
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    Use Template
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Create/Edit Template Modal */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <TemplateEditor
          isOpen={isCreateModalOpen || isEditModalOpen}
          onClose={() => {
            setIsCreateModalOpen(false)
            setIsEditModalOpen(false)
            setSelectedTemplate(null)
          }}
          template={selectedTemplate}
        />
      )}

      {/* Delete Confirmation */}
      {templateToDelete && (
        <Modal
          isOpen={!!templateToDelete}
          onClose={() => setTemplateToDelete(null)}
          title="Delete Template"
        >
          <div className="space-y-4">
            <p className="text-neutral-700">
              Are you sure you want to delete this template? This action cannot be undone.
            </p>
            <div className="flex gap-2 justify-end">
              <Button
                onClick={() => setTemplateToDelete(null)}
                variant="secondary"
                size="sm"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  handleDeleteTemplate(templateToDelete)
                  setTemplateToDelete(null)
                }}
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

