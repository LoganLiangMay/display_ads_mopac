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
 * Cache account ID in memory to avoid localStorage reads on every API call
 */
let cachedAccountId = null
let cacheInitialized = false

/**
 * Initialize account ID cache from localStorage
 */
const initializeAccountIdCache = () => {
  if (cacheInitialized) return cachedAccountId || '1'
  
  try {
    const accountStore = localStorage.getItem('account-store')
    if (accountStore) {
      const parsed = JSON.parse(accountStore)
      cachedAccountId = parsed.state?.currentAccountId || '1'
    } else {
      cachedAccountId = '1'
    }
  } catch {
    cachedAccountId = '1'
  }
  
  cacheInitialized = true
  return cachedAccountId
}

/**
 * Update account ID cache (called when account changes)
 */
export const updateAccountIdCache = (accountId) => {
  cachedAccountId = accountId || '1'
  cacheInitialized = true
}

/**
 * Get current account ID from cache (reads localStorage only on first call)
 */
const getCurrentAccountId = () => {
  if (!cacheInitialized) {
    return initializeAccountIdCache()
  }
  return cachedAccountId || '1'
}

/**
 * Request deduplication cache
 * Prevents duplicate API calls by caching in-flight requests
 */
const requestCache = new Map()

/**
 * Generate request key for deduplication
 */
const getRequestKey = (endpoint, options = {}) => {
  const method = options.method || 'GET'
  const body = options.body ? (typeof options.body === 'string' ? options.body : JSON.stringify(options.body)) : ''
  return `${method}:${endpoint}:${body}`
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
  // Check for duplicate request
  const requestKey = getRequestKey(endpoint, options)
  if (requestCache.has(requestKey)) {
    return requestCache.get(requestKey)
  }
  
  const token = getAuthToken()
  const accountId = getCurrentAccountId()
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Account-Id': accountId, // Include account ID in headers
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
  
  // Create request promise
  const requestPromise = (async () => {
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
    const contentType = response.headers.get('content-type') || ''
    
    // Clone response before reading (in case we need to read it multiple times)
    const clonedResponse = response.clone()
    
    try {
      if (contentType.includes('application/json')) {
        const data = await response.json()
        return data
      } else {
        // If response is not JSON, it might be HTML (404 page, etc.)
        const text = await response.text()
        throw new APIError(
          `HTTP_${response.status}`,
          `Server returned ${contentType || 'non-JSON'} response. This usually means the endpoint doesn't exist or MSW isn't intercepting the request.`,
          { status: response.status, contentType, preview: text.substring(0, 200) }
        )
      }
    } catch (parseError) {
      // If JSON parsing fails, it might be HTML
      if (parseError instanceof SyntaxError || (parseError.message && parseError.message.includes('JSON'))) {
        // Try to get text to see what we got
        const text = await clonedResponse.text()
        throw new APIError(
          'INVALID_RESPONSE',
          'Server returned invalid JSON. This usually means the endpoint doesn\'t exist or MSW isn\'t intercepting the request. Check that MSW is initialized (VITE_USE_MOCKS=true) and the endpoint is correct.',
          { originalError: parseError.message, preview: text.substring(0, 200) }
        )
      }
      throw parseError
    }
  } catch (error) {
    // Re-throw APIError as-is
    if (error instanceof APIError) {
      throw error
    }
    
    // Handle JSON parse errors (usually means HTML response)
    if (error instanceof SyntaxError && error.message.includes('JSON')) {
      throw new APIError(
        'INVALID_RESPONSE',
        'Server returned invalid JSON. This usually means the endpoint doesn\'t exist or MSW isn\'t intercepting the request. Check that MSW is initialized and the endpoint is correct.',
        { originalError: error.message }
      )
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
  })()
  
  // Cache the promise
  requestCache.set(requestKey, requestPromise)
  
  // Clean up cache after request completes (success or failure)
  requestPromise.finally(() => {
    // Small delay to allow duplicate requests to use cached promise
    setTimeout(() => {
      requestCache.delete(requestKey)
    }, 100)
  })
  
  return requestPromise
}

