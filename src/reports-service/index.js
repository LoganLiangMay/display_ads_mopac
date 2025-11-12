const AWS = require('aws-sdk');
const { getOAuthToken } = require('./secretsManager');
const {
  ERROR_TYPES,
  createErrorResponse,
  logError,
  handleAWSError,
  handleValidationError,
  handleNetworkError,
  handleUnexpectedError
} = require('./errorHandler');
const { getQueryForTemplate, getColumnsForTemplate, templateExists } = require('./templates');
const { injectDateFilter } = require('./queryBuilder');
const { executeQuery } = require('./dispatcherClient');
const { normalizeResponse } = require('./responseNormalizer');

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
  const requestId = context.requestId || context.awsRequestId || 'unknown';
  const startTime = Date.now();

  try {
    // Structured logging for request start
    console.log(JSON.stringify({
      level: 'INFO',
      timestamp: new Date().toISOString(),
      requestId,
      action: event.action,
      environment: process.env.ENVIRONMENT,
      dispatcherUrl: process.env.DISPATCHER_URL ? 'configured' : 'missing',
      user: event.user?.sub || 'unknown',
      message: 'Reporting Service invoked'
    }));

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
      try {
        // Validate required fields
        const customerId = data.customer_id;
        const templateId = data.template_id;
        const dateRange = data.date_range; // Optional date range parameter

        if (!customerId) {
          return handleValidationError(
            'customer_id',
            'is required',
            'Provide a valid Google Ads customer ID in the data object'
          );
        }

        if (!templateId) {
          return handleValidationError(
            'template_id',
            'is required',
            'Provide a valid template ID in the data object'
          );
        }

        // Validate template exists
        if (!templateExists(templateId)) {
          return createErrorResponse(
            ERROR_TYPES.RESOURCE_NOT_FOUND,
            `Template '${templateId}' not found`,
            `Available templates: campaign_performance, campaign_basic`,
            ['template_id']
          );
        }

        // Get base GAQL query for template (no WHERE clause)
        const baseQuery = getQueryForTemplate(templateId);
        const columns = getColumnsForTemplate(templateId);

        // Inject date filter into query
        let gaqlQuery;
        try {
          gaqlQuery = injectDateFilter(baseQuery, dateRange);
        } catch (error) {
          // Handle date range validation errors
          return handleValidationError(
            'date_range',
            error.message,
            'Provide a valid date_range with preset (LAST_7_DAYS, LAST_30_DAYS, LAST_90_DAYS) or start_date/end_date (YYYY-MM-DD)'
          );
        }

        logError('Executing GAQL query', 'INFO', {
          requestId,
          customerId,
          templateId,
          dateRange: dateRange ? JSON.stringify(dateRange) : 'default',
          queryLength: gaqlQuery.length,
          queryPreview: gaqlQuery.substring(0, 150) + (gaqlQuery.length > 150 ? '...' : '')
        });

        // Retrieve OAuth token from Secrets Manager
        let oauthToken;
        try {
          oauthToken = await getOAuthToken(customerId);
        } catch (error) {
          // Handle AWS Secrets Manager errors
          return handleAWSError(error, 'getOAuthToken', {
            requestId,
            customerId,
            templateId
          });
        }

        // Execute query via Dispatcher service
        const dispatcherUrl = process.env.DISPATCHER_URL;
        if (!dispatcherUrl) {
          return createErrorResponse(
            ERROR_TYPES.INTERNAL_ERROR,
            'Dispatcher URL not configured',
            'Verify DISPATCHER_URL environment variable is set',
            null,
            { requestId }
          );
        }

        let googleAdsResponse;
        try {
          googleAdsResponse = await executeQuery(
            dispatcherUrl,
            customerId,
            gaqlQuery,
            oauthToken,
            { requestId, customerId, templateId }
          );
        } catch (error) {
          // Handle Dispatcher service errors
          if (error.code) {
            // Error already has a code from dispatcherClient
            return createErrorResponse(
              error.code,
              error.message,
              error.hint || 'Check Dispatcher service status and configuration',
              null,
              { requestId, customerId, templateId }
            );
          }
          // Network or unexpected error
          return handleNetworkError(error, 'executeQuery', {
            requestId,
            customerId,
            templateId
          });
        }

        // Normalize response to Meridian service contract format
        const normalizedResponse = normalizeResponse(googleAdsResponse, columns);

        logError('Query executed successfully', 'INFO', {
          requestId,
          customerId,
          templateId,
          rowCount: normalizedResponse.rows.length
        });

        return {
          success: true,
          result: normalizedResponse
        };
      } catch (error) {
        // Handle unexpected errors in get_report action
        return handleUnexpectedError(error, {
          requestId,
          action: 'get_report',
          customerId: data.customer_id,
          templateId: data.template_id
        });
      }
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
    logError(
      `Unknown action: ${action}`,
      'WARN',
      { requestId, action }
    );

    return createErrorResponse(
      ERROR_TYPES.VALIDATION_ERROR,
      `Action '${action}' is not supported`,
      `Supported actions: list_templates, get_report, validate_report`,
      ['action']
    );
  } catch (error) {
    // Top-level error handler - catch any unexpected errors
    const duration = Date.now() - startTime;
    
    logError(error, 'ERROR', {
      requestId,
      duration,
      errorType: 'TOP_LEVEL_ERROR'
    });

    return handleUnexpectedError(error, {
      requestId,
      duration
    });
  } finally {
    // Log request completion
    const duration = Date.now() - startTime;
    console.log(JSON.stringify({
      level: 'INFO',
      timestamp: new Date().toISOString(),
      requestId,
      duration,
      message: 'Request completed'
    }));
  }
};

