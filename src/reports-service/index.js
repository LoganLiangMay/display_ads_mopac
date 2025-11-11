const AWS = require('aws-sdk');

/**
 * AWS Lambda handler for Marketing Copilot Reporting Service
 * 
 * This function handles Google Ads report requests via GAQL queries.
 * It integrates with the Dispatcher service for OAuth token management
 * and rate limiting.
 * 
 * This Lambda is invoked by the Orchestrator, not directly via API Gateway.
 * The event format follows the Meridian service contract:
 * {
 *   "action": "get_report" | "list_templates" | "validate_report",
 *   "data": { customer_id, template_id, ... },
 *   "user": { sub, email, ... },
 *   "mode": "direct" | "agentic"
 * }
 * 
 * @param {Object} event - Orchestrator event object
 * @param {Object} context - Lambda context object
 * @returns {Promise<Object>} Service response object
 */
exports.handler = async (event, context) => {
  try {
    console.log('Reporting Service invoked', {
      requestId: context.requestId,
      action: event.action,
      environment: process.env.ENVIRONMENT,
      dispatcherUrl: process.env.DISPATCHER_URL ? 'configured' : 'missing',
      user: event.user?.sub || 'unknown'
    });

    // Log environment variables (without sensitive values)
    console.log('Environment configuration:', {
      ENVIRONMENT: process.env.ENVIRONMENT,
      DISPATCHER_URL: process.env.DISPATCHER_URL ? 'set' : 'not set',
      POSTGRES_HOST: process.env.POSTGRES_HOST ? 'set' : 'not set',
      REDIS_HOST: process.env.REDIS_HOST ? 'set' : 'not set'
    });

    // Route based on action
    const action = event.action;
    const data = event.data || {};
    const user = event.user || {};

    if (action === 'list_templates') {
      // TODO: Implement list_templates action (Task 8)
      return {
        success: true,
        result: {
          templates: [],
          message: 'list_templates action - to be implemented'
        }
      };
    }

    if (action === 'get_report') {
      // TODO: Implement get_report action (Task 9)
      return {
        success: true,
        result: {
          message: 'get_report action - to be implemented',
          received: data
        }
      };
    }

    if (action === 'validate_report') {
      // TODO: Implement validate_report action (optional, MVP)
      return {
        success: true,
        result: {
          message: 'validate_report action - to be implemented',
          received: data
        }
      };
    }

    // Unknown action
    return {
      success: false,
      error: 'Unknown action',
      message: `Action '${action}' is not supported. Supported actions: list_templates, get_report, validate_report`
    };
  } catch (error) {
    console.error('Error in reporting service:', error);
    
    return {
      success: false,
      error: 'Internal server error',
      message: error.message
    };
  }
};

