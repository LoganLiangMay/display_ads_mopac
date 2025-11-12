/**
 * Job status routes
 */

const express = require('express');
const { getJobStatus } = require('../utils/dynamodb');
const { createLogger } = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/jobs/:job_id/status
 * Get job status by job_id
 */
router.get('/:job_id/status', async (req, res) => {
  const { job_id } = req.params;
  const { tenantId, userId } = req;
  const requestId = req.headers['x-request-id'] || `req-${Date.now()}`;

  const logger = createLogger(requestId, tenantId, userId);

  try {
    if (!job_id) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'job_id is required'
      });
    }

    logger.info('Getting job status', { job_id });

    const job = await getJobStatus(tenantId, job_id, logger);

    if (!job) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Job ${job_id} not found`
      });
    }

    // Return job status
    const response = {
      job_id: job.job_id,
      status: job.status,
      service: job.service,
      created_at: job.created_at,
      updated_at: job.updated_at
    };

    if (job.result) {
      response.result = job.result;
    }

    if (job.error) {
      response.error = job.error;
    }

    res.json(response);
  } catch (error) {
    logger.error('Failed to get job status', error, { job_id });
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve job status'
    });
  }
});

module.exports = router;

