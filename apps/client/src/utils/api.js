import { fetchAuthSession } from 'aws-amplify/auth'
import { apiConfig } from '../aws-config.js'

/**
 * Make an authenticated API request
 * @param {string} endpoint - API endpoint path (e.g., '/api/direct/ad-fraud')
 * @param {object} options - Fetch options (method, body, etc.)
 * @returns {Promise<object>} Response data
 */
export const apiRequest = async (endpoint, options = {}) => {
  try {
    // Get the auth token from Cognito
    const session = await fetchAuthSession()
    const token = session.tokens?.idToken?.toString()

    if (!token) {
      throw new Error('No authentication token available')
    }

    // Prepare request options
    const requestOptions = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    }

    // Add body if present
    if (options.body) {
      requestOptions.body = JSON.stringify(options.body)
    }

    // Make the request
    const response = await fetch(`${apiConfig.endpoint}${endpoint}`, requestOptions)
    const data = await response.json()

    // Handle error responses
    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`)
    }

    return data
  } catch (error) {
    // Re-throw with additional context
    throw new Error(`API request failed: ${error.message}`)
  }
}

/**
 * Make a POST request to a service module
 * @param {string} serviceId - Service identifier (e.g., 'ad-fraud')
 * @param {object} data - Request data
 * @returns {Promise<object>} Response data
 */
export const callService = async (serviceId, data) => {
  return apiRequest(`/api/direct/${serviceId}`, {
    method: 'POST',
    body: { data },
  })
}

/**
 * Submit a request to the agent
 * @param {string} request - Natural language request
 * @returns {Promise<object>} Response with jobId
 */
export const submitToAgent = async (request) => {
  return apiRequest('/api/agent', {
    method: 'POST',
    body: { request },
  })
}

/**
 * Poll for agent job status
 * @param {string} jobId - Job identifier
 * @returns {Promise<object>} Job status and result
 */
export const getAgentStatus = async (jobId) => {
  return apiRequest(`/api/agent/status/${jobId}`)
}

/**
 * Poll for agent results with automatic retry
 * @param {string} jobId - Job identifier
 * @param {function} onStatusUpdate - Callback for status updates
 * @param {number} maxAttempts - Maximum polling attempts (default: 30)
 * @param {number} interval - Polling interval in ms (default: 2000)
 * @returns {Promise<object>} Final result
 */
export const pollAgentResult = async (
  jobId, 
  onStatusUpdate = () => {}, 
  maxAttempts = 30, 
  interval = 2000
) => {
  let attempts = 0

  const poll = async () => {
    try {
      const data = await getAgentStatus(jobId)

      if (data.status === 'completed') {
        return data.result
      } else if (data.status === 'failed') {
        throw new Error(data.error || 'Agent processing failed')
      } else if (attempts < maxAttempts) {
        attempts++
        onStatusUpdate(data.status, attempts, maxAttempts)
        await new Promise(resolve => setTimeout(resolve, interval))
        return poll()
      } else {
        throw new Error('Request timed out')
      }
    } catch (error) {
      throw new Error(`Error polling for results: ${error.message}`)
    }
  }

  return poll()
}

