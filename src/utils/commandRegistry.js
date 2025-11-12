// Command Registry
// Registry of available commands with handlers

import { Plus, Pause, Play, FileText, Copy } from 'lucide-react'

/**
 * Command Registry
 * Stores all available commands
 */
class CommandRegistry {
  constructor() {
    this.commands = []
    this.recentCommands = []
  }

  /**
   * Register a command
   * 
   * @param {Object} command - Command definition
   */
  register(command) {
    this.commands.push({
      id: command.id || `cmd_${Date.now()}`,
      name: command.name,
      description: command.description,
      keywords: command.keywords || [],
      handler: command.handler,
      icon: command.icon,
      shortcut: command.shortcut,
      category: command.category || 'general'
    })
  }

  /**
   * Get all commands
   * 
   * @returns {Array} All registered commands
   */
  getCommands() {
    return this.commands
  }

  /**
   * Get command by ID
   * 
   * @param {string} id - Command ID
   * @returns {Object|null} Command or null
   */
  getCommand(id) {
    return this.commands.find(cmd => cmd.id === id) || null
  }

  /**
   * Add to recent commands
   * 
   * @param {string} commandId - Command ID
   */
  addRecent(commandId) {
    this.recentCommands = [
      commandId,
      ...this.recentCommands.filter(id => id !== commandId)
    ].slice(0, 5) // Keep last 5
  }

  /**
   * Get recent commands
   * 
   * @returns {Array} Recent command objects
   */
  getRecent() {
    return this.recentCommands
      .map(id => this.getCommand(id))
      .filter(Boolean)
  }
}

// Create singleton instance
export const commandRegistry = new CommandRegistry()

// Register default commands
commandRegistry.register({
  id: 'create_campaign',
  name: 'Create Campaign',
  description: 'Create a new campaign',
  keywords: ['create', 'new', 'campaign'],
  icon: Plus,
  handler: (params) => {
    // This would open create campaign modal
    window.dispatchEvent(new CustomEvent('command:createCampaign', { detail: params }))
  }
})

commandRegistry.register({
  id: 'pause_campaign',
  name: 'Pause Campaign',
  description: 'Pause a campaign by name',
  keywords: ['pause', 'stop', 'campaign'],
  icon: Pause,
  handler: (params) => {
    window.dispatchEvent(new CustomEvent('command:pauseCampaign', { detail: params }))
  }
})

commandRegistry.register({
  id: 'resume_campaign',
  name: 'Resume Campaign',
  description: 'Resume a paused campaign',
  keywords: ['resume', 'start', 'campaign'],
  icon: Play,
  handler: (params) => {
    window.dispatchEvent(new CustomEvent('command:resumeCampaign', { detail: params }))
  }
})

commandRegistry.register({
  id: 'generate_report',
  name: 'Generate Report',
  description: 'Generate a performance report',
  keywords: ['report', 'generate', 'export'],
  icon: FileText,
  handler: (params) => {
    window.dispatchEvent(new CustomEvent('command:generateReport', { detail: params }))
  }
})

commandRegistry.register({
  id: 'duplicate_campaign',
  name: 'Duplicate Campaign',
  description: 'Duplicate an existing campaign',
  keywords: ['duplicate', 'copy', 'clone', 'campaign'],
  icon: Copy,
  handler: (params) => {
    window.dispatchEvent(new CustomEvent('command:duplicateCampaign', { detail: params }))
  }
})

