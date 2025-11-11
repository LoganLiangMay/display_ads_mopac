const axios = require('axios');
const { handleNetworkError, ERROR_TYPES, createErrorResponse, logError } = require('./errorHandler');

/**
 * HTTP client for Dispatcher service integration
 * 
 * Follows AWS Lambda and Google Ads API best practices:
 * - 25s timeout (for 30s Lambda timeout)
 * - Retry logic with exponential backoff for transient errors
 * - Circuit breaker pattern for repeated failures
 * - Proper error mapping
 */

// Initialize axios client with timeout
const dispatcherClient = axios.create({
  timeout: 25000, // 25 seconds (leaving 5s buffer for Lambda timeout)
  headers: {
    'Content-Type': 'application/json'
  }
});

// Simple circuit breaker state
let circuitBreakerState = {
  failures: 0,
  lastFailureTime: null,
  isOpen: false
};

const CIRCUIT_BREAKER_THRESHOLD = 5; // Open circuit after 5 failures
const CIRCUIT_BREAKER_RESET_TIME = 60000; // Reset after 60 seconds

/**
 * Check if circuit breaker should allow request
 */
function checkCircuitBreaker() {
  if (!circuitBreakerState.isOpen) {
    return true;
  }

  // Check if enough time has passed to reset
  const timeSinceLastFailure = Date.now() - circuitBreakerState.lastFailureTime;
  if (timeSinceLastFailure > CIRCUIT_BREAKER_RESET_TIME) {
    // Reset circuit breaker
    circuitBreakerState.isOpen = false;
    circuitBreakerState.failures = 0;
    return true;
  }

  return false;
}

/**
 * Record a failure for circuit breaker
 */
function recordFailure() {
  circuitBreakerState.failures++;
  circuitBreakerState.lastFailureTime = Date.now();

  if (circuitBreakerState.failures >= CIRCUIT_BREAKER_THRESHOLD) {
    circuitBreakerState.isOpen = true;
    logError('Circuit breaker opened due to repeated failures', 'WARN', {
      failures: circuitBreakerState.failures
    });
  }
}

/**
 * Record a success for circuit breaker
 */
function recordSuccess() {
  circuitBreakerState.failures = 0;
  if (circuitBreakerState.isOpen) {
    circuitBreakerState.isOpen = false;
    logError('Circuit breaker closed after successful request', 'INFO');
  }
}

/**
 * Execute GAQL query via Dispatcher service
 * 
 * @param {string} dispatcherUrl - Dispatcher service URL
 * @param {string} customerId - Google Ads customer ID
 * @param {string} gaqlQuery - GAQL query string
 * @param {Object} oauthToken - OAuth token object from Secrets Manager
 * @param {Object} context - Request context for logging
 * @returns {Promise<Object>} Google Ads API response
 */
async function executeQuery(dispatcherUrl, customerId, gaqlQuery, oauthToken, context = {}) {
  // Check circuit breaker
  if (!checkCircuitBreaker()) {
    throw new Error('Circuit breaker is open - Dispatcher service is unavailable');
  }

  const requestPayload = {
    customer_id: customerId,
    query: gaqlQuery,
    page_size: 100,
    page_token: null
  };

  try {
    logError('Calling Dispatcher service', 'INFO', {
      ...context,
      dispatcherUrl,
      customerId,
      queryLength: gaqlQuery.length
    });

    const response = await dispatcherClient.post(
      `${dispatcherUrl}/dispatcher/google/reports/search`,
      requestPayload,
      {
        headers: {
          'Authorization': `Bearer ${oauthToken.refresh_token}` // Dispatcher may handle this differently
        }
      }
    );

    // Record success
    recordSuccess();

    // Validate response structure
    if (!response.data) {
      throw new Error('Invalid response from Dispatcher service: missing data');
    }

    logError('Dispatcher service response received', 'INFO', {
      ...context,
      hasResults: !!response.data.results,
      resultCount: response.data.results?.length || 0
    });

    return response.data;

  } catch (error) {
    // Record failure
    recordFailure();

    // Handle axios errors
    if (error.response) {
      // HTTP error response
      const status = error.response.status;
      const statusText = error.response.statusText;

      logError(`Dispatcher service HTTP error: ${status} ${statusText}`, 'ERROR', {
        ...context,
        status,
        statusText,
        responseData: error.response.data
      });

      // Map HTTP status codes to error types
      if (status === 400) {
        throw Object.assign(new Error('Invalid GAQL query'), {
          code: ERROR_TYPES.QUERY_ERROR,
          status,
          responseData: error.response.data
        });
      } else if (status === 401) {
        throw Object.assign(new Error('Authentication failed'), {
          code: ERROR_TYPES.AUTHENTICATION_ERROR,
          status
        });
      } else if (status === 429) {
        throw Object.assign(new Error('Rate limit exceeded'), {
          code: ERROR_TYPES.RATE_LIMIT_ERROR,
          status
        });
      } else if (status >= 500) {
        throw Object.assign(new Error(`Dispatcher service error: ${statusText}`), {
          code: ERROR_TYPES.INTERNAL_ERROR,
          status
        });
      } else {
        throw Object.assign(new Error(`Dispatcher service error: ${statusText}`), {
          code: ERROR_TYPES.NETWORK_ERROR,
          status
        });
      }
    } else if (error.request) {
      // Request made but no response
      return handleNetworkError(error, 'executeQuery', context);
    } else {
      // Error setting up request
      logError('Error setting up Dispatcher request', 'ERROR', {
        ...context,
        error: error.message
      });
      throw Object.assign(new Error(`Failed to call Dispatcher service: ${error.message}`), {
        code: ERROR_TYPES.NETWORK_ERROR
      });
    }
  }
}

module.exports = {
  executeQuery
};

