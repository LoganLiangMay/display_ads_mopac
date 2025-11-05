/**
 * API Routes
 * Defines all API endpoints for the application
 */

import { Router, Request, Response } from 'express';
import { getHeadlines, getHeadlinesCount, isDataLoaded } from '../services/headlines.service';
import { setThresholds, validateThresholds, hasThresholds } from '../services/reportState.service';
import { generatePerformanceReport } from '../services/performanceReport.service';
import { generateSuggestion, generateVariants, generateBrainstormStream } from '../services/openai.service';
import { sanitizeUserMessage } from '../utils/sanitizeUserMessage';
import { extractSuggestions } from '../utils/extractSuggestions';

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
 * POST /api/generate-report
 * Accepts user-configured thresholds and stores them in backend memory
 */
router.post('/generate-report', (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract thresholds from request body
    const { thresholds } = req.body;

    // Validate thresholds
    validateThresholds(thresholds);

    // Store thresholds in memory
    setThresholds(thresholds);

    // Send success response
    res.json({
      success: true,
      reportGenerated: true
    });

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/generate-report 200 ${latency}ms`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Invalid threshold values';

    console.error(`[${timestamp}] POST /api/generate-report 400 ${latency}ms`);
    console.error('Validation error:', errorMessage);

    res.status(400).json({
      error: errorMessage,
      code: 'VALIDATION_ERROR'
    });
  }
});

/**
 * GET /api/performance-report
 * Returns aggregated performance data for low and high performers
 */
router.get('/performance-report', (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Check if thresholds have been configured
    if (!hasThresholds()) {
      const latency = Date.now() - startTime;
      const timestamp = new Date().toISOString();
      console.error(`[${timestamp}] GET /api/performance-report 400 ${latency}ms - Thresholds not configured`);

      res.status(400).json({
        error: 'Thresholds not configured. Please submit thresholds via POST /api/generate-report first',
        code: 'THRESHOLDS_REQUIRED'
      });
      return;
    }

    // Generate performance report
    const report = generatePerformanceReport();

    // Send response
    res.json(report);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/performance-report 200 ${latency}ms`);

    // Warn if latency exceeds target
    if (latency >= 100) {
      console.warn(`⚠️  Performance report latency (${latency}ms) exceeds target of <100ms`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] GET /api/performance-report 500 ${latency}ms`);
    console.error('Error:', error);

    res.status(500).json({
      error: 'Failed to generate performance report'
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

export default router;
