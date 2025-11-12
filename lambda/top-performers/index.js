/**
 * Lambda Function: Top Performers
 * Get top performing assets based on optimization metric
 */

const logger = require('./shared/logger');

exports.handler = async (event) => {
  try {
    logger.info('Top performers request', {
      method: event.requestContext?.http?.method,
      path: event.requestContext?.http?.path
    });

    // Parse request body
    const body = event.body ? JSON.parse(event.body) : {};
    const { metric = 'ctr', limit = 10, assetIds = [] } = body;

    logger.info('Request parameters', { metric, limit, assetIdsCount: assetIds.length });

    // Mock top performers data
    const mockTopPerformers = [
      {
        id: 1,
        assetText: "Premium Swiss Craftsmanship",
        adId: 100500,
        impressions: 150000,
        clicks: 18000,
        conversions: 900,
        ctr: 12.0,
        cvr: 5.0,
        score: 95.5,
      },
      {
        id: 2,
        assetText: "Timeless Elegance Redefined",
        adId: 100501,
        impressions: 120000,
        clicks: 14400,
        conversions: 800,
        ctr: 12.0,
        cvr: 5.6,
        score: 92.3,
      },
      {
        id: 3,
        assetText: "Luxury You Deserve",
        adId: 100502,
        impressions: 98000,
        clicks: 11270,
        conversions: 620,
        ctr: 11.5,
        cvr: 5.5,
        score: 89.7,
      },
    ];

    logger.info('Returning mock top performers', { count: mockTopPerformers.length });

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        topPerformers: mockTopPerformers,
        metric,
        total: mockTopPerformers.length,
      }),
    };
  } catch (error) {
    logger.error('Error fetching top performers', {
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
