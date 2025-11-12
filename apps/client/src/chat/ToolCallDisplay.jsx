// Tool Call Display Component
// Shows tool call execution details with animation stages

import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, CheckCircle, Clock, Loader2 } from 'lucide-react'

const STATUS_CONFIG = {
  pending: {
    icon: Clock,
    text: 'Queued',
    color: 'text-neutral-500',
    bg: 'bg-neutral-50'
  },
  executing: {
    icon: Loader2,
    text: 'Executing',
    color: 'text-primary-600',
    bg: 'bg-primary-50',
    animate: true
  },
  complete: {
    icon: CheckCircle,
    text: 'Complete',
    color: 'text-success-600',
    bg: 'bg-success-50'
  }
}

const getToolDisplayName = (tool) => {
  const toolNames = {
    create_campaign: 'Campaign Created',
    update_campaign: 'Campaign Updated',
    optimize_copy: 'Copy Optimized',
    generate_report: 'Report Generated'
  }
  return toolNames[tool] || 'Tool Executed'
}

export const ToolCallDisplay = ({ toolCall, onReportClick }) => {
  const [expanded, setExpanded] = useState(false)
  // If tool call has a result, it's already complete (for old messages)
  const [status, setStatus] = useState(toolCall.result ? 'complete' : 'pending')
  const [executionStart] = useState(Date.now())
  const [duration, setDuration] = useState(toolCall.result ? 1500 : null)
  
  // Simulate execution stages (only if not already complete)
  useEffect(() => {
    if (toolCall.result) {
      // Already complete, skip animation
      return
    }
    
    const timer1 = setTimeout(() => setStatus('executing'), 300)
    const timer2 = setTimeout(() => {
      setStatus('complete')
      setDuration(Date.now() - executionStart)
    }, 1500)
    
    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [executionStart, toolCall.result])
  
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.complete
  const Icon = config.icon
  
  const isReport = toolCall.tool === 'generate_report'
  const isClickable = isReport && toolCall.result && onReportClick && status === 'complete'
  
  const handleClick = (e) => {
    // If it's a report tool call, always navigate (never expand)
    if (isReport && toolCall.result && onReportClick && status === 'complete') {
      e.preventDefault()
      e.stopPropagation()
      console.log('ToolCallDisplay: Report clicked, calling onReportClick with:', toolCall.result)
      onReportClick(toolCall.result)
      return
    }
    // For report tool calls without handler, log warning
    if (isReport && !onReportClick) {
      console.warn('ToolCallDisplay: Report tool call has no handler!', { toolCall, hasResult: !!toolCall.result, status })
      e.preventDefault()
      e.stopPropagation()
      return
    }
    // For non-report tool calls, toggle expand/collapse
    setExpanded(!expanded)
  }
  
  return (
    <div className="border border-neutral-300 rounded-md overflow-hidden transition-all">
      <button
        onClick={handleClick}
        className={`w-full flex items-center justify-between p-2 ${config.bg} ${isClickable ? 'hover:bg-primary-100 cursor-pointer' : 'hover:opacity-90'} transition-colors text-left`}
        title={isClickable ? 'Click to view report in Reports page' : expanded ? 'Click to collapse' : 'Click to expand'}
      >
        <div className="flex items-center gap-2">
          <Icon 
            className={`w-4 h-4 ${config.color} ${config.animate ? 'animate-spin' : ''}`}
          />
          <span className="text-sm font-medium text-neutral-900 font-mono">
            {getToolDisplayName(toolCall.tool)}
          </span>
          <span className={`text-xs ${config.color}`}>{config.text}</span>
          {status === 'complete' && duration && (
            <span className="text-xs text-neutral-500">{duration}ms</span>
          )}
          {isClickable && (
            <span className="text-xs text-primary-600 ml-1 font-medium">(Click to view report)</span>
          )}
        </div>
        {/* Only show expand/collapse chevron for non-report tool calls */}
        {!isReport && (
          expanded ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )
        )}
      </button>
      
      {/* Never show expanded JSON for report tool calls - they navigate instead */}
      {/* Only show expanded view for non-report tool calls */}
      {expanded && status === 'complete' && !isReport && (
        <div className="p-3 bg-white border-t border-neutral-200 animate-in slide-in-from-top">
          <div className="text-xs font-medium text-neutral-600 mb-2">Tool: {toolCall.tool}</div>
          <div className="text-xs text-neutral-700 mb-2">
            <div className="font-medium mb-1">Arguments:</div>
            <pre className="bg-neutral-50 p-2 rounded text-xs overflow-x-auto">
              {JSON.stringify(toolCall.args, null, 2)}
            </pre>
          </div>
          {toolCall.result && (
            <div className="text-xs text-neutral-700">
              <div className="font-medium mb-1">Result:</div>
              <pre className="bg-neutral-50 p-2 rounded text-xs overflow-x-auto">
                {JSON.stringify(toolCall.result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

