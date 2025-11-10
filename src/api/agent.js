// Agent API Endpoints
import { apiClient } from './client'
import { ENDPOINTS } from './endpoints'

export const agentAPI = {
  /**
   * Execute agent command
   * @param {string} prompt - User's natural language prompt
   * @returns {Promise} Agent response with tool calls
   */
  execute: async (prompt) => {
    return apiClient(ENDPOINTS.AGENT_EXECUTE, {
      method: 'POST',
      body: { prompt }
    })
  },

  /**
   * Get agent execution logs
   * @param {Object} params - Query parameters (limit, offset)
   * @returns {Promise} Logs array
   */
  getLogs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    const endpoint = `${ENDPOINTS.AGENT_LOGS}${queryString ? `?${queryString}` : ''}`
    return apiClient(endpoint)
  }
}

