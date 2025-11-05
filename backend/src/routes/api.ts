/**
 * API Routes
 * Defines all API endpoints for the application
 */

import { Router, Request, Response } from 'express';
import { getHeadlines, getHeadlinesCount, isDataLoaded } from '../services/headlines.service';
import { setThresholds, validateThresholds } from '../services/reportState.service';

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

export default router;
