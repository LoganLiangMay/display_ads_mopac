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
  },

  /**
   * Get alerts
   * @returns {Promise} Alerts array
   */
  getAlerts: async () => {
    return apiClient(ENDPOINTS.AGENT_ALERTS)
  },

  /**
   * Execute alert action
   * @param {string} actionId - Action ID
   * @param {Object} params - Action parameters
   * @returns {Promise} Execution result
   */
  executeAction: async (actionId, params) => {
    return apiClient(ENDPOINTS.AGENT_EXECUTE_ACTION, {
      method: 'POST',
      body: { actionId, params }
    })
  },

  /**
   * Dismiss alert
   * @param {string} alertId - Alert ID
   * @returns {Promise} Success response
   */
  dismissAlert: async (alertId) => {
    return apiClient(ENDPOINTS.AGENT_ALERT_DISMISS(alertId), {
      method: 'DELETE'
    })
  },

  /**
   * Generate keywords using AI
   * @param {string} url - Landing page URL
   * @param {string} description - Optional product/service description
   * @returns {Promise} Array of generated keywords
   */
  generateKeywords: async (url, description = '') => {
    return apiClient(ENDPOINTS.AGENT_GENERATE_KEYWORDS, {
      method: 'POST',
      body: { url, description }
    })
  },

  /**
   * Generate ad copy (headlines and descriptions) using AI
   * @param {Object} campaignData - Campaign data including name, keywords, url, objective, etc.
   * @returns {Promise} Object with headlines and descriptions arrays
   */
  generateAdCopy: async (campaignData) => {
    return apiClient(ENDPOINTS.AGENT_GENERATE_AD_COPY, {
      method: 'POST',
      body: campaignData
    })
  }
}

