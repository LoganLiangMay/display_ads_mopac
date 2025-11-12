/**
 * Lambda Function: Delete Assets
 * Delete assets with optional labels for audit trail
 */

const logger = require('./shared/logger');

exports.handler = async (event) => {
  try {
    logger.info('Delete assets request', {
      method: event.requestContext?.http?.method,
      path: event.requestContext?.http?.path
    });

    // Parse request body
    const body = event.body ? JSON.parse(event.body) : {};
    const { assetIds = [], label } = body;

    logger.info('Request parameters', {
      assetIdsCount: assetIds.length,
      label: label || 'none'
    });

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock response
    const result = {
      success: true,
      deleted: assetIds.length,
      label: label || null,
      timestamp: new Date().toISOString(),
      assetIds: assetIds,
      message: label
        ? `Deleted ${assetIds.length} assets and applied label "${label}" to affected ads`
        : `Deleted ${assetIds.length} assets`,
    };

    logger.info('Assets deleted successfully', {
      deleted: result.deleted,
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
    logger.error('Error deleting assets', {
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
