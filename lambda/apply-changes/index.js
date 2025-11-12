/**
 * Lambda Function: Apply Changes
 * Apply changes and labels to ads via Dispatcher
 */

const logger = require('./shared/logger');

exports.handler = async (event) => {
  try {
    logger.info('Apply changes request', {
      method: event.requestContext?.http?.method,
      path: event.requestContext?.http?.path
    });

    // Parse request body
    const body = event.body ? JSON.parse(event.body) : {};
    const { changes = [], label } = body;

    logger.info('Request parameters', { changesCount: changes.length, label });

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock response
    const result = {
      success: true,
      applied: changes.length,
      label: label || null,
      timestamp: new Date().toISOString(),
      changes: changes.map((change, index) => ({
        id: index + 1,
        adId: change.adId || `mock-ad-${index}`,
        status: 'applied',
        message: 'Change applied successfully',
      })),
    };

    logger.info('Changes applied successfully', {
      applied: result.applied,
      label: result.label
    });

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify(result),
    };
  } catch (error) {
    logger.error('Error applying changes', {
      error: error.message,
      stack: error.stack
    });

    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Internal server error',
        message: error.message
      }),
    };
  }
};
