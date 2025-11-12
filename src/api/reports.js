// Reports API Endpoints
import { apiClient } from './client'
import { ENDPOINTS } from './endpoints'

export const reportsAPI = {
  /**
   * Generate report
   * @param {Object} params - Report parameters (startDate, endDate)
   * @returns {Promise} Report data with metrics and top/bottom campaigns
   */
  generate: async (params) => {
    return apiClient(ENDPOINTS.REPORTS_GENERATE, {
      method: 'POST',
      body: params
    })
  }
}

