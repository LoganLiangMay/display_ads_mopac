// Input Bar Component
// Input field for sending messages to agent

import { useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/common/Button'

export const InputBar = ({ onSend, disabled = false }) => {
  const [input, setInput] = useState('')
  
  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSend(input.trim())
      setInput('')
    }
  }
  
  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask the agent to create a campaign..."
        disabled={disabled}
        className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-neutral-50 disabled:text-neutral-500"
      />
      <Button
        type="submit"
        variant="primary"
        size="sm"
        disabled={disabled || !input.trim()}
      >
        <Send className="w-4 h-4" />
      </Button>
    </form>
  )
}

