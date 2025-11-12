/**
 * Lambda Function: Fetch Assets
 * Fetch assets with filters, sorting, and pagination
 */

const logger = require('./shared/logger');

exports.handler = async (event) => {
  try {
    logger.info('Fetch assets request', {
      method: event.requestContext?.http?.method,
      path: event.requestContext?.http?.path
    });

    // Parse request body
    const body = event.body ? JSON.parse(event.body) : {};
    const { filters = {}, sort = {}, pagination = {} } = body;

    logger.info('Request parameters', { filters, sort, pagination });

    // Mock assets data
    const mockAssets = [
      {
        id: 1,
        adId: 100379,
        assetText: "Make a Statement with Style",
        adGroup: "Luxury Watches - Generic",
        campaign: "Watch Clearance Sale",
        impressions: 99438,
        clicks: 11356,
        conversions: 396,
        ctr: 11.42,
        cvr: 3.49,
      },
      {
        id: 2,
        adId: 100147,
        assetText: "Chic Vintage Inspirations",
        adGroup: "Luxury Watches - Generic",
        campaign: "Watch Clearance Sale",
        impressions: 45020,
        clicks: 5060,
        conversions: 252,
        ctr: 5.11,
        cvr: 4.98,
      },
      {
        id: 3,
        adId: 100214,
        assetText: "Your Next Dive Watch Awaits",
        adGroup: "Category Keywords",
        campaign: "Watch Clearance Sale",
        impressions: 98466,
        clicks: 8370,
        conversions: 668,
        ctr: 8.50,
        cvr: 7.98,
      },
    ];

    logger.info('Returning mock assets', { count: mockAssets.length });

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        assets: mockAssets,
        total: mockAssets.length,
        page: pagination.page || 1,
        pageSize: pagination.pageSize || 100,
      }),
    };
  } catch (error) {
    logger.error('Error fetching assets', {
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
