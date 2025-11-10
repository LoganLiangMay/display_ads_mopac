// API Client - Base fetch wrapper with auth headers and error parsing

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

/**
 * API Error Class
 * Custom error class for API errors with code and details
 */
export class APIError extends Error {
  constructor(code, message, details = null) {
    super(message)
    this.name = 'APIError'
    this.code = code
    this.details = details
  }
}

/**
 * Get auth token from localStorage
 * Note: In production, this will use useAuthStore from Kiran's auth work
 */
const getAuthToken = () => {
  // TODO: Replace with useAuthStore when Kiran's auth is ready
  // const token = useAuthStore.getState().token
  // return token
  
  // For now, get from localStorage (set by Kiran's auth)
  return localStorage.getItem('auth_token')
}

/**
 * Base API client function
 * Handles authentication, error parsing, and response transformation
 * 
 * @param {string} endpoint - API endpoint (e.g., '/campaigns')
 * @param {Object} options - Fetch options (method, body, headers, etc.)
 * @returns {Promise} Parsed JSON response
 * @throws {APIError} If request fails
 */
export const apiClient = async (endpoint, options = {}) => {
  const token = getAuthToken()
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    }
  }
  
  // Add body if provided
  if (options.body) {
    if (typeof options.body === 'object' && !(options.body instanceof FormData)) {
      config.body = JSON.stringify(options.body)
    } else {
      config.body = options.body
    }
  }
  
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config)
    
    // Parse error response
    if (!response.ok) {
      let errorData
      try {
        errorData = await response.json()
      } catch {
        // If response is not JSON, create error from status
        errorData = {
          code: `HTTP_${response.status}`,
          message: response.statusText || 'An error occurred',
          details: null
        }
      }
      
      throw new APIError(
        errorData.code || 'UNKNOWN_ERROR',
        errorData.message || 'An error occurred',
        errorData.details
      )
    }
    
    // Parse successful response
    const data = await response.json()
    return data
  } catch (error) {
    // Re-throw APIError as-is
    if (error instanceof APIError) {
      throw error
    }
    
    // Handle network errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new APIError(
        'NETWORK_ERROR',
        'Unable to connect. Please check your internet connection.',
        null
      )
    }
    
    // Handle other errors
    throw new APIError(
      'UNKNOWN_ERROR',
      error.message || 'An unexpected error occurred',
      null
    )
  }
}

