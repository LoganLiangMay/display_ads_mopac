// CommandPalette Component
// Modal with search for keyboard-driven workflow

import { useState, useEffect, useMemo } from 'react'
import { Modal } from './Modal'
import { Input } from './Input'
import { Search, Command } from 'lucide-react'
import { commandRegistry } from '@/utils/commandRegistry'
import { parseCommand } from '@/utils/commandParser'

/**
 * CommandPalette Component
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether palette is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onExecute - Callback when command is executed
 */
export const CommandPalette = ({
  isOpen,
  onClose,
  onExecute
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Get available commands
  const commands = useMemo(() => {
    return commandRegistry.getCommands()
  }, [])

  // Filter commands by search term
  const filteredCommands = useMemo(() => {
    if (!searchTerm.trim()) {
      return commands.slice(0, 10) // Show top 10 when no search
    }

    const term = searchTerm.toLowerCase()
    return commands.filter(cmd => {
      return (
        cmd.name.toLowerCase().includes(term) ||
        cmd.description?.toLowerCase().includes(term) ||
        cmd.keywords?.some(kw => kw.toLowerCase().includes(term))
      )
    }).slice(0, 10)
  }, [commands, searchTerm])

  // Reset selection when search changes
  useEffect(() => {
    setSelectedIndex(0)
  }, [searchTerm])

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => 
          prev < filteredCommands.length - 1 ? prev + 1 : prev
        )
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => prev > 0 ? prev - 1 : 0)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (filteredCommands[selectedIndex]) {
          handleExecuteCommand(filteredCommands[selectedIndex])
        }
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, filteredCommands, selectedIndex, onClose])

  const handleExecuteCommand = (command) => {
    try {
      // Parse command if it contains parameters
      const parsed = parseCommand(searchTerm, command)
      command.handler(parsed)
      onExecute?.(command, parsed)
      onClose()
      setSearchTerm('')
    } catch (err) {
      console.error('Command execution error:', err)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      className="max-w-2xl"
      hideHeader
    >
      <div className="space-y-2">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Type a command or search..."
            className="pl-10"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filteredCommands.length > 0) {
                e.preventDefault()
                handleExecuteCommand(filteredCommands[selectedIndex])
              }
            }}
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1 text-xs text-neutral-400">
            <kbd className="px-1.5 py-0.5 bg-neutral-100 border border-neutral-300 rounded">⌘</kbd>
            <kbd className="px-1.5 py-0.5 bg-neutral-100 border border-neutral-300 rounded">K</kbd>
          </div>
        </div>

        {/* Commands List */}
        {filteredCommands.length > 0 ? (
          <div className="border border-neutral-200 rounded-md max-h-96 overflow-y-auto">
            {filteredCommands.map((command, index) => (
              <button
                key={command.id}
                onClick={() => handleExecuteCommand(command)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-neutral-50 transition-colors
                  ${index === selectedIndex ? 'bg-brand-blue-50 border-l-2 border-brand-blue-500' : ''}
                `}
              >
                {command.icon && (
                  <div className="flex-shrink-0">
                    {typeof command.icon === 'string' ? (
                      <span className="text-lg">{command.icon}</span>
                    ) : (
                      <command.icon className="w-5 h-5 text-neutral-400" />
                    )}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-neutral-900">{command.name}</div>
                  {command.description && (
                    <div className="text-sm text-neutral-500 truncate">
                      {command.description}
                    </div>
                  )}
                </div>
                {command.shortcut && (
                  <div className="flex items-center gap-1 text-xs text-neutral-400">
                    {command.shortcut.split('+').map(key => (
                      <kbd key={key} className="px-1.5 py-0.5 bg-neutral-100 border border-neutral-300 rounded">
                        {key}
                      </kbd>
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        ) : searchTerm.trim() ? (
          <div className="p-8 text-center text-neutral-500 border border-neutral-200 rounded-md">
            No commands found matching "{searchTerm}"
          </div>
        ) : (
          <div className="p-8 text-center text-neutral-500 border border-neutral-200 rounded-md">
            Start typing to search commands...
          </div>
        )}

        {/* Recent Commands */}
        {!searchTerm.trim() && (
          <div className="pt-2 border-t border-neutral-200">
            <div className="text-xs font-medium text-neutral-500 mb-2 px-2">Recent</div>
            <div className="text-xs text-neutral-400 px-2">
              Recent commands will appear here
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

