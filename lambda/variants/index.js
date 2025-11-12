/**
 * Lambda Function: Variants
 * Generate AI-powered headline variants
 */

const logger = require('./shared/logger');

exports.handler = async (event) => {
  try {
    logger.info('Variants generation request', {
      method: event.requestContext?.http?.method,
      path: event.requestContext?.http?.path
    });

    // Parse request body
    const body = event.body ? JSON.parse(event.body) : {};
    const { headlines = [], count = 3 } = body;

    logger.info('Request parameters', { headlinesCount: headlines.length, count });

    // Mock variants data
    const mockVariants = headlines.map((headline, index) => ({
      original: headline,
      variants: [
        `${headline} - Variant A`,
        `${headline} - Variant B`,
        `${headline} - Variant C`,
      ].slice(0, count),
    }));

    // If no headlines provided, return sample variants
    if (headlines.length === 0) {
      mockVariants.push({
        original: "Sample Headline",
        variants: [
          "Discover Timeless Style",
          "Elevate Your Look Today",
          "Crafted for Excellence",
        ],
      });
    }

    logger.info('Returning mock variants', { count: mockVariants.length });

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        variants: mockVariants,
        total: mockVariants.length,
      }),
    };
  } catch (error) {
    logger.error('Error generating variants', {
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
