/**
 * Error handling utility for Marketing Copilot Reporting Service
 * 
 * Provides structured error responses following Meridian service contract patterns
 * and Google Ads API error conventions.
 */

/**
 * Error types following Google Ads API patterns
 */
const ERROR_TYPES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  QUERY_ERROR: 'QUERY_ERROR',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR'
};

/**
 * Create a structured error response
 * 
 * @param {string} code - Error code (from ERROR_TYPES)
 * @param {string} message - Human-readable error message
 * @param {string} hint - Optional actionable guidance
 * @param {Array<string>} offendingFields - Optional list of fields that caused the error
 * @param {Object} context - Optional additional context for logging
 * @returns {Object} Structured error response
 */
function createErrorResponse(code, message, hint = null, offendingFields = null, context = {}) {
  const error = {
    code,
    message
  };

  if (hint) {
    error.hint = hint;
  }

  if (offendingFields && offendingFields.length > 0) {
    error.offending_fields = offendingFields;
  }

  return {
    success: false,
    error
  };
}

/**
 * Log error to CloudWatch with structured format
 * 
 * @param {Error|string} error - Error object or message
 * @param {string} level - Log level (ERROR, WARN)
 * @param {Object} context - Additional context (requestId, customerId, etc.)
 */
function logError(error, level = 'ERROR', context = {}) {
  const logEntry = {
    level,
    timestamp: new Date().toISOString(),
    ...context
  };

  if (error instanceof Error) {
    logEntry.error = {
      message: error.message,
      code: error.code,
      name: error.name,
      stack: error.stack
    };
  } else {
    logEntry.error = {
      message: error
    };
  }

  // Use console.error for ERROR, console.warn for WARN
  if (level === 'ERROR') {
    console.error(JSON.stringify(logEntry));
  } else {
    console.warn(JSON.stringify(logEntry));
  }
}

/**
 * Handle and format errors from AWS services
 * 
 * @param {Error} error - AWS SDK error
 * @param {string} operation - Operation that failed (e.g., 'getOAuthToken')
 * @param {Object} context - Additional context
 * @returns {Object} Structured error response
 */
function handleAWSError(error, operation, context = {}) {
  // Log the error with context
  logError(error, 'ERROR', {
    operation,
    ...context
  });

  // Map AWS error codes to our error types
  // Check both error.code and error message for AWS SDK v2 patterns
  if (error.code === 'ResourceNotFoundException' || 
      error.message?.includes("can't find the specified secret") ||
      error.message?.includes('ResourceNotFoundException')) {
    return createErrorResponse(
      ERROR_TYPES.RESOURCE_NOT_FOUND,
      error.message || `Resource not found during ${operation}`,
      `Verify the resource exists and the naming convention is correct`,
      null,
      context
    );
  }

  if (error.code === 'AccessDeniedException') {
    return createErrorResponse(
      ERROR_TYPES.AUTHENTICATION_ERROR,
      error.message || `Access denied during ${operation}`,
      `Check IAM permissions for this operation`,
      null,
      context
    );
  }

  if (error.code === 'DecryptionFailureException') {
    return createErrorResponse(
      ERROR_TYPES.AUTHENTICATION_ERROR,
      error.message || `Failed to decrypt resource during ${operation}`,
      `Check KMS permissions and key configuration`,
      null,
      context
    );
  }

  // Generic AWS error
  return createErrorResponse(
    ERROR_TYPES.INTERNAL_ERROR,
    error.message || `AWS service error during ${operation}`,
    `Check AWS service status and configuration`,
    null,
    context
  );
}

/**
 * Handle validation errors
 * 
 * @param {string} field - Field name that failed validation
 * @param {string} reason - Reason for validation failure
 * @param {string} hint - Optional hint for fixing the issue
 * @returns {Object} Structured error response
 */
function handleValidationError(field, reason, hint = null) {
  return createErrorResponse(
    ERROR_TYPES.VALIDATION_ERROR,
    `${field}: ${reason}`,
    hint || `Provide a valid ${field}`,
    [field]
  );
}

/**
 * Handle network/timeout errors
 * 
 * @param {Error} error - Network error
 * @param {string} operation - Operation that failed
 * @param {Object} context - Additional context
 * @returns {Object} Structured error response
 */
function handleNetworkError(error, operation, context = {}) {
  logError(error, 'ERROR', {
    operation,
    errorType: 'NETWORK_ERROR',
    ...context
  });

  // Check if it's a timeout
  if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
    return createErrorResponse(
      ERROR_TYPES.TIMEOUT_ERROR,
      `Request timeout during ${operation}`,
      `The operation took too long. Try again or check service availability`,
      null,
      context
    );
  }

  // Generic network error
  return createErrorResponse(
    ERROR_TYPES.NETWORK_ERROR,
    error.message || `Network error during ${operation}`,
    `Check network connectivity and service availability`,
    null,
    context
  );
}

/**
 * Handle unexpected errors (catch-all)
 * 
 * @param {Error} error - Unexpected error
 * @param {Object} context - Additional context
 * @returns {Object} Structured error response
 */
function handleUnexpectedError(error, context = {}) {
  logError(error, 'ERROR', {
    errorType: 'UNEXPECTED_ERROR',
    ...context
  });

  return createErrorResponse(
    ERROR_TYPES.INTERNAL_ERROR,
    'An unexpected error occurred',
    'Check logs for details. If this persists, contact support',
    null,
    context
  );
}

module.exports = {
  ERROR_TYPES,
  createErrorResponse,
  logError,
  handleAWSError,
  handleValidationError,
  handleNetworkError,
  handleUnexpectedError
};

