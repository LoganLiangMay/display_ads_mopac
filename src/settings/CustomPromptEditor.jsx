// CustomPromptEditor Component
// Editor for custom prompt rules with preview and version history

import { useState, useEffect, useMemo } from 'react'
import { Save, History, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/common/Button'
import { TextArea } from '@/common/TextArea'
import { Modal } from '@/common/Modal'
import { Badge } from '@/common/Badge'

/**
 * CustomPromptEditor Component
 * Allows editing custom prompt rules with preview and version history
 */
export const CustomPromptEditor = () => {
  const [rules, setRules] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [versions, setVersions] = useState([])
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  // Load saved rules on mount
  useEffect(() => {
    const savedRules = localStorage.getItem('customPromptRules')
    if (savedRules) {
      setRules(savedRules)
    }

    // Load version history
    const savedVersions = JSON.parse(localStorage.getItem('customPromptVersions') || '[]')
    setVersions(savedVersions)
  }, [])

  // Track unsaved changes
  useEffect(() => {
    const savedRules = localStorage.getItem('customPromptRules') || ''
    setHasUnsavedChanges(rules !== savedRules)
  }, [rules])

  // Format preview of rules
  const previewContent = useMemo(() => {
    if (!rules.trim()) {
      return 'No rules defined. Start typing to see preview...'
    }

    // Simple formatting: split by lines and format
    const lines = rules.split('\n').filter(line => line.trim())
    return lines.map((line, index) => {
      // Detect rule types
      if (line.trim().startsWith('#')) {
        return { type: 'comment', content: line, index }
      }
      if (line.trim().startsWith('IF')) {
        return { type: 'condition', content: line, index }
      }
      if (line.trim().startsWith('THEN')) {
        return { type: 'action', content: line, index }
      }
      return { type: 'rule', content: line, index }
    })
  }, [rules])

  const handleSave = () => {
    if (!rules.trim()) {
      alert('Please enter some rules before saving.')
      return
    }

    // Save current rules
    localStorage.setItem('customPromptRules', rules)

    // Add to version history
    const newVersion = {
      id: `version_${Date.now()}`,
      content: rules,
      timestamp: new Date().toISOString(),
      createdAt: new Date().toLocaleString()
    }

    const updatedVersions = [newVersion, ...versions].slice(0, 10) // Keep last 10 versions
    localStorage.setItem('customPromptVersions', JSON.stringify(updatedVersions))
    setVersions(updatedVersions)
    setHasUnsavedChanges(false)

    alert('Rules saved successfully!')
  }

  const handleLoadVersion = (version) => {
    if (hasUnsavedChanges && !confirm('You have unsaved changes. Load this version anyway?')) {
      return
    }
    setRules(version.content)
    setIsHistoryOpen(false)
  }

  const handleReset = () => {
    if (!confirm('Are you sure you want to reset to default rules? This cannot be undone.')) {
      return
    }
    setRules('')
    setHasUnsavedChanges(true)
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Custom Prompt Editor</h1>
        <p className="text-neutral-600">Define custom rules for the AI agent to follow</p>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowPreview(!showPreview)}
            variant="secondary"
            size="sm"
            className="flex items-center gap-2"
          >
            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </Button>
          <Button
            onClick={() => setIsHistoryOpen(true)}
            variant="secondary"
            size="sm"
            className="flex items-center gap-2"
          >
            <History className="w-4 h-4" />
            Version History ({versions.length})
          </Button>
        </div>
        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <Badge variant="warning" className="mr-2">
              Unsaved changes
            </Badge>
          )}
          <Button
            onClick={handleReset}
            variant="secondary"
            size="sm"
          >
            Reset
          </Button>
          <Button
            onClick={handleSave}
            variant="primary"
            size="sm"
            className="flex items-center gap-2"
            disabled={!rules.trim()}
          >
            <Save className="w-4 h-4" />
            Save Rules
          </Button>
        </div>
      </div>

      {/* Editor and Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Editor */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-neutral-700">
            Rules Editor
          </label>
          <TextArea
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            placeholder={`# Custom Prompt Rules
# Define rules for the AI agent

IF campaign ROAS < 2.0 THEN suggest pause
IF campaign spend > budget THEN alert
IF campaign CTR < 0.01 THEN optimize copy`}
            className="font-mono text-sm min-h-[500px]"
            rows={20}
          />
          <p className="text-xs text-neutral-500">
            Use IF-THEN syntax for rules. Lines starting with # are comments.
          </p>
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-neutral-700">
              Preview
            </label>
            <div className="border border-neutral-200 rounded-md p-4 bg-neutral-50 min-h-[500px] font-mono text-sm">
              {previewContent.length === 0 ? (
                <p className="text-neutral-500 italic">No rules to preview</p>
              ) : (
                <div className="space-y-2">
                  {previewContent.map((item) => (
                    <div
                      key={item.index}
                      className={`
                        p-2 rounded
                        ${item.type === 'comment' ? 'text-neutral-500 italic' : ''}
                        ${item.type === 'condition' ? 'bg-blue-50 text-blue-900' : ''}
                        ${item.type === 'action' ? 'bg-green-50 text-green-900' : ''}
                        ${item.type === 'rule' ? 'text-neutral-900' : ''}
                      `}
                    >
                      <span className="text-xs font-semibold uppercase mr-2">
                        {item.type}
                      </span>
                      {item.content}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Version History Modal */}
      <Modal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        title="Version History"
        className="max-w-3xl"
      >
        <div className="space-y-4">
          {versions.length === 0 ? (
            <p className="text-neutral-500 text-center py-8">No version history available</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {versions.map((version, index) => (
                <div
                  key={version.id}
                  className="p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer"
                  onClick={() => handleLoadVersion(version)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={index === 0 ? 'primary' : 'secondary'}>
                        {index === 0 ? 'Current' : `Version ${versions.length - index}`}
                      </Badge>
                      <span className="text-sm text-neutral-600">
                        {version.createdAt}
                      </span>
                    </div>
                    <Button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleLoadVersion(version)
                      }}
                      variant="ghost"
                      size="sm"
                    >
                      Load
                    </Button>
                  </div>
                  <pre className="text-xs text-neutral-700 bg-neutral-100 p-2 rounded overflow-x-auto">
                    {version.content.substring(0, 200)}
                    {version.content.length > 200 ? '...' : ''}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}

