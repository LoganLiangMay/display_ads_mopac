/**
 * API Routes
 * Defines all API endpoints for the application
 */

import { Router, Request, Response } from 'express';
import { getHeadlines, getHeadlinesCount, isDataLoaded } from '../services/headlines.service';
import { generateSuggestion, generateVariants, generateBrainstormStream } from '../services/openai.service';
import { generateVariants as generateAssetVariants } from '../services/variants.service';
import { sanitizeUserMessage } from '../utils/sanitizeUserMessage';
import { extractSuggestions } from '../utils/extractSuggestions';
import { formatMultipleVariants } from '../utils/formatVariants';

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
    const { original_headline, category, context } = req.body;

    // Validate required fields
    if (!original_headline) {
      res.status(400).json({
        error: 'original_headline is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    if (!category) {
      res.status(400).json({
        error: 'category is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Call OpenAI service to generate suggestion
    const result = await generateSuggestion(original_headline, category, context);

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

/**
 * POST /api/brainstorm
 * Generates conversational brainstorming responses with streaming
 */
router.post('/brainstorm', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields
    const { conversation_history, user_message } = req.body;

    // Validate required fields
    if (!user_message || typeof user_message !== 'string') {
      res.status(400).json({
        error: 'user_message is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    if (!Array.isArray(conversation_history)) {
      res.status(400).json({
        error: 'conversation_history must be an array',
        code: 'INVALID_TYPE'
      });
      return;
    }

    // Sanitize user input
    const sanitizedMessage = sanitizeUserMessage(user_message);

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Call streaming service
    const stream = generateBrainstormStream(conversation_history, sanitizedMessage);

    let fullResponse = '';
    let firstChunkTime: number | null = null;

    // Stream chunks to client
    for await (const chunk of stream) {
      // Track time to first token
      if (firstChunkTime === null) {
        firstChunkTime = Date.now();
        const ttft = firstChunkTime - startTime;
        if (ttft >= 2000) {
          console.warn(`⚠️  Brainstorm TTFT (${ttft}ms) exceeds target of <2s`);
        }
      }

      fullResponse += chunk;

      // Send text chunk to client
      res.write(`event: message\n`);
      res.write(`data: ${JSON.stringify({ type: 'text', content: chunk })}\n\n`);
    }

    // Extract suggestions from complete response
    const suggestions = extractSuggestions(fullResponse);

    // Send suggestions event
    res.write(`event: suggestions\n`);
    res.write(`data: ${JSON.stringify({ suggestions })}\n\n`);

    // Send done event
    res.write(`event: done\n`);
    res.write(`data: {}\n\n`);

    res.end();

    // Log success
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/brainstorm 200 ${latency}ms`);

    // Warn if latency exceeds target
    if (latency >= 5000) {
      console.warn(`⚠️  Brainstorm total latency (${latency}ms) exceeds target of <5s`);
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

    console.error(`[${timestamp}] POST /api/brainstorm ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    // Send error event (if headers already sent, we're streaming)
    if (!res.headersSent) {
      res.status(statusCode).json({
        error: errorMessage
      });
    } else {
      res.write(`event: error\n`);
      res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
      res.end();
    }
  }
});

/**
 * POST /api/generate-variants
 * Generates 3 variants for each selected asset (marginal-tweak, emotional, benefit-focused)
 */
router.post('/generate-variants', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields with default value
    const { assetIds, count = 3 } = req.body;

    // Validate required fields
    if (!assetIds || !Array.isArray(assetIds) || assetIds.length === 0) {
      res.status(400).json({
        error: 'assetIds is required and must be a non-empty array',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Validate count (service only supports 3)
    if (count !== 3) {
      res.status(400).json({
        error: 'count must be 3 (only 3 variants supported)',
        code: 'INVALID_COUNT'
      });
      return;
    }

    // Call variants service to generate variants
    const variantsMap = await generateAssetVariants(assetIds, count);

    // Get all headlines to build originals map
    const headlines = getHeadlines();
    const originalsMap = new Map<string, string>();
    headlines.forEach(h => {
      if (assetIds.includes(h.id)) {
        originalsMap.set(h.id, h.text);
      }
    });

    // Format using standardized format
    const formattedResults = formatMultipleVariants(variantsMap, originalsMap);

    // Send response
    res.json(formattedResults);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/generate-variants 200 ${latency}ms`);

    // Warn if latency exceeds target (10s per NFR4)
    if (latency >= 10000) {
      console.warn(`⚠️  Generate-variants latency (${latency}ms) exceeds target of <10s`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    } else if (errorMessage.includes('Invalid asset IDs')) {
      statusCode = 400;
    }

    console.error(`[${timestamp}] POST /api/generate-variants ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(statusCode).json({
      error: errorMessage
    });
  }
});

/**
 * POST /api/categorize-ai
 * Mocked AI categorization endpoint that returns pre-assigned categories from mock data
 */
router.post('/categorize-ai', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Load mock data
    const headlinesData = require('../data/headlines.json');

    // Extract unique categories from mock data
    const categories = [...new Set(headlinesData.headlines.map((h: any) => h.category))];

    // Create assignments object
    const assignments = headlinesData.headlines.reduce((acc: any, h: any) => {
      acc[h.id] = h.category;
      return acc;
    }, {});

    // Add artificial delay for demo realism
    await new Promise(resolve => setTimeout(resolve, 500));

    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();

    // Log success
    console.log(`[${timestamp}] POST /api/categorize-ai 200 ${latency}ms`);

    // Return response
    res.json({
      categories,
      assignments,
      latency_ms: latency
    });

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    console.error(`[${timestamp}] POST /api/categorize-ai 500 ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(500).json({
      error: 'Failed to categorize assets'
    });
  }
});

export default router;
