// Logs API Endpoints
import { apiClient } from './client'
import { ENDPOINTS } from './endpoints'

export const logsAPI = {
  /**
   * Get all logs
   * @param {Object} params - Query parameters (actor, action, startDate, endDate, accountId)
   * @returns {Promise} Logs array
   */
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    const endpoint = `${ENDPOINTS.LOGS}${queryString ? `?${queryString}` : ''}`
    return apiClient(endpoint)
  },

  /**
   * Undo a log action
   * @param {string} logId - Log entry ID
   * @returns {Promise} Success response
   */
  undo: async (logId) => {
    return apiClient(ENDPOINTS.LOGS_UNDO(logId), {
      method: 'POST'
    })
  },

  /**
   * Export logs
   * @param {Object} filters - Filter parameters
   * @returns {Promise} CSV data as text
   */
  export: async (filters = {}) => {
    const queryString = new URLSearchParams(filters).toString()
    const endpoint = `${ENDPOINTS.LOGS_EXPORT}${queryString ? `?${queryString}` : ''}`
    
    // For CSV export, we need to fetch as text, not JSON
    const API_BASE = import.meta.env.VITE_API_BASE || '/api'
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'X-Account-Id': localStorage.getItem('account-store') 
          ? JSON.parse(localStorage.getItem('account-store')).state?.currentAccountId || '1'
          : '1'
      }
    })
    
    if (!response.ok) {
      throw new Error(`Export failed: ${response.statusText}`)
    }
    
    return response.text()
  }
}

