// Campaign API Endpoints
import { apiClient } from './client'
import { ENDPOINTS } from './endpoints'

export const campaignAPI = {
  /**
   * Get all campaigns
   * @param {Object} params - Query parameters (page, limit, status, sortBy)
   * @returns {Promise} Campaigns array with pagination
   */
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    const endpoint = `${ENDPOINTS.CAMPAIGNS}${queryString ? `?${queryString}` : ''}`
    return apiClient(endpoint)
  },

  /**
   * Get campaign by ID
   * @param {string} id - Campaign ID
   * @returns {Promise} Campaign object
   */
  getById: async (id) => {
    return apiClient(ENDPOINTS.CAMPAIGN_BY_ID(id))
  },

  /**
   * Create new campaign
   * @param {Object} campaign - Campaign data
   * @returns {Promise} Created campaign object
   */
  create: async (campaign) => {
    return apiClient(ENDPOINTS.CAMPAIGNS, {
      method: 'POST',
      body: campaign
    })
  },

  /**
   * Update campaign
   * @param {string} id - Campaign ID
   * @param {Object} updates - Campaign updates
   * @returns {Promise} Updated campaign object
   */
  update: async (id, updates) => {
    return apiClient(ENDPOINTS.CAMPAIGN_BY_ID(id), {
      method: 'PATCH',
      body: updates
    })
  },

  /**
   * Delete campaign
   * @param {string} id - Campaign ID
   * @returns {Promise} Success response
   */
  delete: async (id) => {
    return apiClient(ENDPOINTS.CAMPAIGN_BY_ID(id), {
      method: 'DELETE'
    })
  }
}

