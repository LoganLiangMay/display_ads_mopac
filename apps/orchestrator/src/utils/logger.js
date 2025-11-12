/**
 * Structured JSON logging with tenant context
 * CloudWatch-optimized format
 */

function createLogger(requestId, tenantId, userId) {
  const baseContext = {
    request_id: requestId,
    tenant_id: tenantId,
    user_id: userId,
    timestamp: new Date().toISOString(),
    service: 'orchestrator'
  };

  return {
    info: (message, data = {}) => {
      console.log(JSON.stringify({
        level: 'INFO',
        message,
        ...baseContext,
        ...data
      }));
    },

    error: (message, error = null, data = {}) => {
      console.error(JSON.stringify({
        level: 'ERROR',
        message,
        ...baseContext,
        ...data,
        error: error ? {
          name: error.name,
          message: error.message,
          stack: error.stack
        } : null
      }));
    },

    warn: (message, data = {}) => {
      console.warn(JSON.stringify({
        level: 'WARN',
        message,
        ...baseContext,
        ...data
      }));
    },

    debug: (message, data = {}) => {
      if (process.env.LOG_LEVEL === 'DEBUG') {
        console.log(JSON.stringify({
          level: 'DEBUG',
          message,
          ...baseContext,
          ...data
        }));
      }
    }
  };
}

module.exports = { createLogger };

