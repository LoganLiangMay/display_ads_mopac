// Quick Actions Component
// Shows quick action buttons for common agent tasks and saved prompts

import { Sparkles, FileText, TrendingUp, BookOpen } from 'lucide-react'
import { Button } from '@/common/Button'
import { useUIStore } from '@/stores/useUIStore'
import { useState } from 'react'
import { PromptExecutor } from '@/manual/customization/PromptExecutor'

const QUICK_ACTIONS = [
  {
    id: 'create_campaign',
    label: 'Create Campaign',
    icon: Sparkles,
    prompt: 'Create a new campaign with a $50 daily budget targeting the US market',
    description: 'Start a new advertising campaign'
  },
  {
    id: 'view_reports',
    label: 'View Reports',
    icon: FileText,
    prompt: 'Generate a performance report for the last 7 days',
    description: 'Get campaign performance insights'
  },
  {
    id: 'optimize_copy',
    label: 'Optimize Copy',
    icon: TrendingUp,
    prompt: 'Optimize ad copy for campaigns with low CTR',
    description: 'Improve ad copy performance'
  }
]

export const QuickActions = ({ onActionClick }) => {
  const { savedPrompts } = useUIStore()
  const [executorPrompt, setExecutorPrompt] = useState(null)

  const handleClick = (action) => {
    if (onActionClick) {
      onActionClick(action.prompt)
    }
  }

  const handlePromptClick = (prompt) => {
    setExecutorPrompt(prompt)
  }

  const handleExecutePrompt = (filledPrompt) => {
    if (onActionClick) {
      onActionClick(filledPrompt)
    }
    setExecutorPrompt(null)
  }

  return (
    <>
      <div className="p-4 border-b border-neutral-200">
        <h3 className="text-sm font-semibold text-neutral-700 mb-3">Quick Actions</h3>
        <div className="space-y-2">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.id}
                onClick={() => handleClick(action)}
                className="w-full flex items-start gap-3 p-3 rounded-md border border-neutral-200 hover:border-primary-300 hover:bg-primary-50 transition-colors text-left group"
              >
                <div className="flex-shrink-0 mt-0.5">
                  <Icon className="w-5 h-5 text-neutral-500 group-hover:text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-neutral-900 group-hover:text-primary-700">
                    {action.label}
                  </div>
                  <div className="text-xs text-neutral-500 mt-0.5">
                    {action.description}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Saved Prompts */}
        {savedPrompts.length > 0 && (
          <div className="mt-4 pt-4 border-t border-neutral-200">
            <h3 className="text-sm font-semibold text-neutral-700 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Saved Prompts
            </h3>
            <div className="space-y-2">
              {savedPrompts.slice(0, 3).map((prompt) => (
                <button
                  key={prompt.id}
                  onClick={() => handlePromptClick(prompt)}
                  className="w-full flex items-start gap-3 p-3 rounded-md border border-neutral-200 hover:border-primary-300 hover:bg-primary-50 transition-colors text-left group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-neutral-900 group-hover:text-primary-700">
                      {prompt.name}
                    </div>
                    {prompt.description && (
                      <div className="text-xs text-neutral-500 mt-0.5 line-clamp-1">
                        {prompt.description}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Prompt Executor */}
      {executorPrompt && (
        <PromptExecutor
          isOpen={!!executorPrompt}
          onClose={() => setExecutorPrompt(null)}
          prompt={executorPrompt}
          onExecute={handleExecutePrompt}
        />
      )}
    </>
  )
}

