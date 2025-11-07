/**
 * API Routes
 * Defines all API endpoints for the application
 */

import { Router, Request, Response } from 'express';
import { getHeadlines, getHeadlinesCount, isDataLoaded } from '../services/headlines.service';
import { generateSuggestion, generateVariants } from '../services/openai.service';

const router = Router();

/**
 * GET /api/headlines
 * Returns all headlines data
 */
router.get('/headlines', (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Check if data is loaded
    if (!isDataLoaded()) {
      console.error('[API] Headlines data not loaded');
      res.status(500).json({
        error: 'Failed to load headlines data'
      });
      return;
    }

    // Get all headlines
    const headlines = getHeadlines();
    const count = getHeadlinesCount();

    // Send response
    res.json({
      headlines,
      count
    });

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/headlines 200 ${latency}ms`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] GET /api/headlines 500 ${latency}ms`);
    console.error('Error:', error);

    res.status(500).json({
      error: 'Failed to load headlines data'
    });
  }
});

/**
 * POST /api/suggestions
 * Generates a single AI-powered headline replacement
 */
router.post('/suggestions', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields
    const { original_headline, context } = req.body;

    // Validate required fields
    if (!original_headline) {
      res.status(400).json({
        error: 'original_headline is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Call OpenAI service to generate suggestion
    const result = await generateSuggestion(original_headline, context);

    // Send response
    res.json(result);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/suggestions 200 ${latency}ms`);

    // Warn if latency exceeds target
    if (latency >= 5000) {
      console.warn(`⚠️  Suggestion latency (${latency}ms) exceeds target of <5s`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    }

    console.error(`[${timestamp}] POST /api/suggestions ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(statusCode).json({
      error: errorMessage
    });
  }
});

/**
 * POST /api/variants
 * Generates 5 alternative headlines for the given original
 */
router.post('/variants', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields with default value
    const { original_headline, variants_count = 5 } = req.body;

    // Validate required fields
    if (!original_headline) {
      res.status(400).json({
        error: 'original_headline is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Validate variants_count (service only supports 5)
    if (variants_count !== 5) {
      res.status(400).json({
        error: 'variants_count must be 5 (only 5 variants supported)',
        code: 'INVALID_VARIANTS_COUNT'
      });
      return;
    }

    // Call OpenAI service to generate variants
    const result = await generateVariants(original_headline, variants_count);

    // Send response
    res.json(result);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/variants 200 ${latency}ms`);

    // Warn if latency exceeds target
    if (latency >= 5000) {
      console.warn(`⚠️  Variants latency (${latency}ms) exceeds target of <5s`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    }

    console.error(`[${timestamp}] POST /api/variants ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(statusCode).json({
      error: errorMessage
    });
  }
});

export default router;
