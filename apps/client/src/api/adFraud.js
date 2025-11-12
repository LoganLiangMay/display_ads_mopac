// Ad Fraud API Endpoints
import { apiClient } from './client'
import { ENDPOINTS } from './endpoints'

export const adFraudAPI = {
  /**
   * List ad fraud data
   * @param {Object} params - Query parameters
   * @returns {Promise} Fraud data array
   */
  list: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    const endpoint = `${ENDPOINTS.AD_FRAUD_LIST}${queryString ? `?${queryString}` : ''}`
    return apiClient(endpoint)
  }
}

