import { Request, Response, NextFunction } from 'express';

/**
 * Custom error interface to support status codes and error codes
 */
interface CustomError extends Error {
  statusCode?: number;
  code?: string;
}

/**
 * Global error handler middleware
 * Must be the LAST middleware registered (after all routes)
 *
 * Handles different error types:
 * - Validation errors (400)
 * - OpenAI API errors (500)
 * - Rate limit errors (503)
 * - General errors (500)
 */
export function errorHandler(
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Log error with timestamp
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] ERROR: ${err.message}`);
  console.error('Stack:', err.stack);

  // Determine status code (default to 500 for server errors)
  const statusCode = err.statusCode || 500;

  // Determine error code (default to INTERNAL_ERROR)
  const errorCode = err.code || 'INTERNAL_ERROR';

  // Send error response
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
    code: errorCode,
    // Include stack trace in development mode only
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}
