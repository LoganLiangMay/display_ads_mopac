// Copy Refresh API Endpoints
import { apiClient } from './client'
import { ENDPOINTS } from './endpoints'

export const copyRefreshAPI = {
  /**
   * List campaigns with copy performance
   * @returns {Promise} Campaigns array with copy performance data
   */
  list: async () => {
    return apiClient(ENDPOINTS.COPY_REFRESH_LIST)
  },

  /**
   * Optimize copy for a campaign
   * @param {string} campaignId - Campaign ID
   * @returns {Promise} Optimized copy variants
   */
  optimize: async (campaignId) => {
    return apiClient(ENDPOINTS.COPY_REFRESH_OPTIMIZE, {
      method: 'POST',
      body: { campaignId }
    })
  }
}

