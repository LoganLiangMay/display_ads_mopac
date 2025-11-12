// Command Parser Utility
// Parses command strings and extracts parameters

/**
 * Parse command string and extract parameters
 * 
 * @param {string} input - User input string
 * @param {Object} command - Command definition
 * @returns {Object} Parsed command with parameters
 */
export const parseCommand = (input, command) => {
  const parts = input.trim().split(/\s+/)
  const commandName = parts[0]?.toLowerCase()
  
  // Extract parameters based on command type
  const params = {}

  switch (command.id) {
    case 'create_campaign':
      // "create campaign Summer Sale"
      if (parts.length > 2) {
        params.name = parts.slice(2).join(' ')
      }
      break

    case 'pause_campaign':
    case 'resume_campaign':
      // "pause campaign Summer Sale"
      if (parts.length > 2) {
        params.campaignName = parts.slice(2).join(' ')
      }
      break

    case 'duplicate_campaign':
      // "duplicate campaign Summer Sale as Winter Sale"
      const asIndex = parts.findIndex(p => p.toLowerCase() === 'as')
      if (asIndex > 0 && parts.length > asIndex + 1) {
        params.sourceName = parts.slice(2, asIndex).join(' ')
        params.newName = parts.slice(asIndex + 1).join(' ')
      } else if (parts.length > 2) {
        params.sourceName = parts.slice(2).join(' ')
      }
      break

    case 'generate_report':
      // "generate report for last 7 days"
      const daysMatch = input.match(/(\d+)\s*days?/i)
      if (daysMatch) {
        params.days = parseInt(daysMatch[1])
      }
      break

    default:
      // Generic parameter extraction
      if (parts.length > 1) {
        params.query = parts.slice(1).join(' ')
      }
  }

  return {
    command: command.id,
    params,
    rawInput: input
  }
}

/**
 * Match command from input string
 * 
 * @param {string} input - User input
 * @param {Array} commands - Available commands
 * @returns {Object|null} Matched command or null
 */
export const matchCommand = (input, commands) => {
  const inputLower = input.toLowerCase().trim()
  
  // Try exact match first
  const exactMatch = commands.find(cmd => 
    cmd.name.toLowerCase() === inputLower ||
    cmd.keywords?.some(kw => kw.toLowerCase() === inputLower)
  )
  
  if (exactMatch) return exactMatch

  // Try partial match
  const partialMatch = commands.find(cmd => {
    const nameMatch = cmd.name.toLowerCase().includes(inputLower)
    const keywordMatch = cmd.keywords?.some(kw => 
      kw.toLowerCase().includes(inputLower) || 
      inputLower.includes(kw.toLowerCase())
    )
    return nameMatch || keywordMatch
  })

  return partialMatch || null
}

