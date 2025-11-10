// Tool Call Display Component
// Shows tool call execution details in expandable format

import { useState } from 'react'
import { ChevronDown, ChevronUp, CheckCircle } from 'lucide-react'

export const ToolCallDisplay = ({ toolCall }) => {
  const [expanded, setExpanded] = useState(false)
  
  return (
    <div className="border border-neutral-300 rounded-md overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-2 bg-neutral-50 hover:bg-neutral-100 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-success-500" />
          <span className="text-sm font-medium text-neutral-900">
            {toolCall.tool === 'create_campaign' && 'Campaign Created'}
            {toolCall.tool === 'update_campaign' && 'Campaign Updated'}
            {toolCall.tool === 'optimize_copy' && 'Copy Optimized'}
            {!toolCall.tool && 'Tool Executed'}
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-neutral-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-neutral-500" />
        )}
      </button>
      
      {expanded && (
        <div className="p-3 bg-white border-t border-neutral-200">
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

