// LogEntry Component
// Displays a single log entry with actor, action, reasoning, and controls

import { useState } from 'react'
import React from 'react'
import { Bot, User, AlertCircle, ChevronDown, ChevronUp, ExternalLink, RotateCcw, CheckCircle, XCircle, Minus } from 'lucide-react'
import { Button } from '@/common/Button'
import { Badge } from '@/common/Badge'
import { Modal } from '@/common/Modal'
import { formatCurrency, formatNumber, formatPercentage } from '@/utils/format'

// Format relative time without date-fns dependency
const formatRelativeTime = (timestamp) => {
  const now = new Date()
  const time = new Date(timestamp)
  const diffMs = now - time
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
  return time.toLocaleDateString()
}

/**
 * Get actor icon
 */
const getActorIcon = (actor) => {
  switch (actor) {
    case 'agent':
      return Bot
    case 'user':
      return User
    case 'system':
      return AlertCircle
    default:
      return User
  }
}

/**
 * Get action label
 */
const getActionLabel = (action) => {
  return action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

/**
 * Format change value for display
 */
const formatChangeValue = (value) => {
  if (value === null || value === undefined) return 'N/A'
  if (typeof value === 'number') {
    if (value < 1000) return formatNumber(value)
    return formatCurrency(value)
  }
  if (typeof value === 'object') {
    return JSON.stringify(value)
  }
  return String(value)
}

/**
 * LogEntry Component
 */
export const LogEntry = React.memo(({ log, onUndo, onViewSubject }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showUndoModal, setShowUndoModal] = useState(false)
  
  const ActorIcon = getActorIcon(log.actor)
  const isUndone = !!log.undoneAt
  
  const handleUndo = () => {
    if (log.undoData?.warning) {
      setShowUndoModal(true)
    } else {
      onUndo(log.id)
    }
  }
  
  const confirmUndo = () => {
    onUndo(log.id)
    setShowUndoModal(false)
  }
  
  const getOutcomeBadgeVariant = (status) => {
    switch (status) {
      case 'improved':
        return 'success'
      case 'worsened':
        return 'error'
      default:
        return 'neutral'
    }
  }
  
  const getOutcomeIcon = (status) => {
    switch (status) {
      case 'improved':
        return CheckCircle
      case 'worsened':
        return XCircle
      default:
        return Minus
    }
  }
  
  return (
    <>
      <div className={`bg-white border border-neutral-200 rounded-lg p-4 mb-4 ${isUndone ? 'opacity-60' : ''}`}>
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            {/* Actor Icon */}
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
              log.actor === 'agent' ? 'bg-blue-100 text-blue-600' :
              log.actor === 'user' ? 'bg-green-100 text-green-600' :
              'bg-neutral-100 text-neutral-600'
            }`}>
              <ActorIcon className="w-5 h-5" />
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-neutral-900">
                  {log.actorName}
                </span>
                <span className="text-sm text-neutral-500">
                  {formatRelativeTime(log.timestamp)}
                </span>
                {isUndone && (
                  <Badge variant="secondary" size="sm">
                    Undone
                  </Badge>
                )}
              </div>
              
              {/* Action Summary */}
              <div className="text-sm text-neutral-700 mb-2">
                <span className="font-medium">{getActionLabel(log.action)}</span>
                {' '}
                <span className="text-neutral-600">
                  {log.subject.type === 'campaign' ? 'campaign' : log.subject.type}
                  {' '}
                  <span className="font-medium">"{log.subject.name}"</span>
                </span>
              </div>
              
              {/* Quick Changes Preview */}
              {log.changes && log.changes.length > 0 && !isExpanded && (
                <div className="text-xs text-neutral-500 mb-2">
                  {log.changes.slice(0, 2).map((change, idx) => (
                    <span key={idx}>
                      {change.field}: {formatChangeValue(change.before)} → {formatChangeValue(change.after)}
                      {idx < Math.min(log.changes.length - 1, 1) && ' • '}
                    </span>
                  ))}
                  {log.changes.length > 2 && ` +${log.changes.length - 2} more`}
                </div>
              )}
              
              {/* AI Reasoning Preview */}
              {log.reasoning && !isExpanded && (
                <div className="text-sm text-neutral-600 bg-blue-50 border border-blue-200 rounded p-2 mt-2">
                  <span className="font-medium">Why:</span> {log.reasoning.why.substring(0, 150)}
                  {log.reasoning.why.length > 150 && '...'}
                </div>
              )}
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-2 ml-4">
            {onViewSubject && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onViewSubject(log.subject)}
                className="flex items-center gap-1"
              >
                <ExternalLink className="w-4 h-4" />
                View
              </Button>
            )}
            {log.undoable && !isUndone && onUndo && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleUndo}
                className="flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Undo
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {isExpanded ? 'Less' : 'Details'}
            </Button>
          </div>
        </div>
        
        {/* Expanded Details */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-neutral-200 space-y-4">
            {/* Changes */}
            {log.changes && log.changes.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-neutral-900 mb-2">Changes:</h4>
                <div className="space-y-2">
                  {log.changes.map((change, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <span className="text-neutral-600 font-medium">{change.field}:</span>
                      <span className="text-neutral-500 line-through">{formatChangeValue(change.before)}</span>
                      <span className="text-neutral-400">→</span>
                      <span className="text-neutral-900 font-medium">{formatChangeValue(change.after)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* AI Reasoning */}
            {log.reasoning && (
              <div>
                <h4 className="text-sm font-semibold text-neutral-900 mb-2">AI Reasoning:</h4>
                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="text-sm text-neutral-700 mb-3">
                    <span className="font-medium">Why:</span> {log.reasoning.why}
                  </p>
                  
                  {/* Context */}
                  {log.reasoning.context && (
                    <div className="space-y-2 text-sm">
                      {Object.keys(log.reasoning.context.metrics || {}).length > 0 && (
                        <div>
                          <span className="font-medium text-neutral-700">Metrics:</span>
                          <ul className="list-disc list-inside ml-4 text-neutral-600">
                            {Object.entries(log.reasoning.context.metrics).map(([key, value]) => (
                              <li key={key}>
                                {key.replace(/([A-Z])/g, ' $1').trim()}: {formatChangeValue(value)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {log.reasoning.context.trends && log.reasoning.context.trends.length > 0 && (
                        <div>
                          <span className="font-medium text-neutral-700">Trends:</span>
                          <ul className="list-disc list-inside ml-4 text-neutral-600">
                            {log.reasoning.context.trends.map((trend, idx) => (
                              <li key={idx}>{trend}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Expected Impact */}
                  {log.reasoning.expectedImpact && (
                    <div className="mt-3 pt-3 border-t border-blue-200">
                      <span className="font-medium text-neutral-700">Expected Impact:</span>
                      <span className="text-neutral-600 ml-2">{log.reasoning.expectedImpact}</span>
                    </div>
                  )}
                  
                  {/* Confidence */}
                  {log.reasoning.confidence !== undefined && (
                    <div className="mt-2 text-xs text-neutral-500">
                      Confidence: {log.reasoning.confidence}%
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Outcome */}
            {log.outcome && (
              <div>
                <h4 className="text-sm font-semibold text-neutral-900 mb-2">Actual Outcome:</h4>
                <div className={`border rounded p-3 ${
                  log.outcome.status === 'improved' ? 'bg-green-50 border-green-200' :
                  log.outcome.status === 'worsened' ? 'bg-red-50 border-red-200' :
                  'bg-neutral-50 border-neutral-200'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {(() => {
                      const OutcomeIcon = getOutcomeIcon(log.outcome.status)
                      return <OutcomeIcon className={`w-4 h-4 ${
                        log.outcome.status === 'improved' ? 'text-green-600' :
                        log.outcome.status === 'worsened' ? 'text-red-600' :
                        'text-neutral-600'
                      }`} />
                    })()}
                    <Badge variant={getOutcomeBadgeVariant(log.outcome.status)} size="sm">
                      {log.outcome.status}
                    </Badge>
                    <span className="text-xs text-neutral-500">
                      Measured {formatRelativeTime(log.outcome.measuredAt)}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-700">{log.outcome.summary}</p>
                  {log.outcome.metrics && Object.keys(log.outcome.metrics).length > 0 && (
                    <div className="mt-2 text-xs text-neutral-600">
                      {Object.entries(log.outcome.metrics).map(([key, value]) => (
                        <span key={key} className="mr-3">
                          {key.replace(/([A-Z])/g, ' $1').trim()}: {formatChangeValue(value)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Tags */}
            {log.tags && log.tags.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-neutral-900 mb-2">Tags:</h4>
                <div className="flex flex-wrap gap-2">
                  {log.tags.map((tag, idx) => (
                    <Badge key={idx} variant="neutral" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Undo Confirmation Modal */}
      <Modal
        isOpen={showUndoModal}
        onClose={() => setShowUndoModal(false)}
        title="Confirm Undo"
      >
        <div className="space-y-4">
          <p className="text-sm text-neutral-700">
            {log.undoData?.warning || 'Are you sure you want to undo this action?'}
          </p>
          {log.undoData?.snapshot && (
            <div className="bg-neutral-50 border border-neutral-200 rounded p-3 text-xs">
              <span className="font-medium">This will restore:</span>
              <pre className="mt-1 text-neutral-600">
                {JSON.stringify(log.undoData.snapshot, null, 2)}
              </pre>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowUndoModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={confirmUndo}>
              Confirm Undo
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}, (prevProps, nextProps) => {
  // Custom comparison: only re-render if log ID or undone status changes
  return prevProps.log.id === nextProps.log.id && 
         !!prevProps.log.undoneAt === !!nextProps.log.undoneAt
})

