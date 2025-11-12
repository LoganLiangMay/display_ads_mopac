/**
 * Copy Refresh service routes
 * Routes requests to copy-refresh service via SQS (async) or Lambda (sync)
 */

const express = require('express');
const { enqueueMessage } = require('../utils/sqs');
const { invokeLambda } = require('../utils/lambda');
const { createJobRecord } = require('../utils/dynamodb');
const { generateJobId } = require('../utils/jobId');
const { createLogger } = require('../utils/logger');

const router = express.Router();

const SERVICE_NAME = 'copy-refresh';
const QUEUE_URL = process.env.SQS_COPYREFRESH_QUEUE_URL;
const LAMBDA_FUNCTION = process.env.LAMBDA_COPYREFRESH_FUNCTION;

/**
 * Route handler for all copy-refresh endpoints
 * GET: Synchronous (direct Lambda invoke)
 * POST/PUT/DELETE: Asynchronous (SQS queue)
 */
router.all('*', async (req, res) => {
  const { tenantId, userId } = req;
  const requestId = req.headers['x-request-id'] || `req-${Date.now()}`;
  const logger = createLogger(requestId, tenantId, userId);

  try {
    const method = req.method.toUpperCase();
    const path = req.path;

    // GET requests: Synchronous (direct Lambda invoke)
    if (method === 'GET') {
      if (!LAMBDA_FUNCTION) {
        return res.status(500).json({
          error: 'Internal Server Error',
          message: 'Copy Refresh Lambda function not configured'
        });
      }

      logger.info('Invoking copy-refresh Lambda synchronously', {
        method,
        path,
        function: LAMBDA_FUNCTION
      });

      // Prepare Lambda payload
      const lambdaPayload = {
        httpMethod: method,
        path: path,
        pathParameters: req.params,
        queryStringParameters: req.query,
        headers: req.headers,
        body: req.body ? JSON.stringify(req.body) : null,
        requestContext: {
          authorizer: {
            claims: {
              'custom:tenant_id': tenantId,
              sub: userId
            }
          }
        }
      };

      const lambdaResponse = await invokeLambda(LAMBDA_FUNCTION, lambdaPayload, logger);

      // Return Lambda response
      const statusCode = lambdaResponse.statusCode || 200;
      const body = lambdaResponse.body || lambdaResponse;

      res.status(statusCode).json(typeof body === 'string' ? JSON.parse(body) : body);
      return;
    }

    // POST/PUT/DELETE: Asynchronous (SQS queue)
    if (!QUEUE_URL) {
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Copy Refresh SQS queue not configured'
      });
    }

    // Generate job ID
    const jobId = generateJobId();

    logger.info('Enqueueing copy-refresh request', {
      method,
      path,
      job_id: jobId
    });

    // Create job record in DynamoDB
    await createJobRecord(tenantId, jobId, SERVICE_NAME, logger);

    // Prepare SQS message
    const messageBody = {
      job_id: jobId,
      tenant_id: tenantId,
      user_id: userId,
      method: method,
      path: path,
      path_parameters: req.params,
      query_string_parameters: req.query,
      headers: req.headers,
      body: req.body,
      timestamp: new Date().toISOString()
    };

    // Enqueue to SQS
    await enqueueMessage(QUEUE_URL, messageBody, tenantId, logger);

    // Return queued response
    res.status(202).json({
      status: 'queued',
      job_id: jobId,
      poll_url: `/api/jobs/${jobId}/status`
    });

  } catch (error) {
    logger.error('Failed to route copy-refresh request', error, {
      method: req.method,
      path: req.path
    });

    if (error.message.includes('Queue URL')) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'Queue service unavailable',
        retry_after: 5
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to process request'
    });
  }
});

module.exports = router;

