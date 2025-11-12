/**
 * DynamoDB utilities for job status tracking
 */

const AWS = require('aws-sdk');

const dynamodb = new AWS.DynamoDB.DocumentClient({
  region: process.env.AWS_REGION || 'us-east-1'
});

const JOBS_TABLE = process.env.DYNAMODB_JOBS_TABLE;

/**
 * Create a job record in DynamoDB
 * @param {string} tenantId - Tenant ID (partition key)
 * @param {string} jobId - Job ID (sort key)
 * @param {string} service - Service name
 * @param {object} logger - Logger instance
 * @returns {Promise<void>}
 */
async function createJobRecord(tenantId, jobId, service, logger) {
  if (!JOBS_TABLE) {
    logger.warn('DYNAMODB_JOBS_TABLE not configured, skipping job record creation');
    return;
  }

  const now = new Date().toISOString();
  const expiresAt = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60); // 7 days TTL

  const params = {
    TableName: JOBS_TABLE,
    Item: {
      tenant_id: tenantId,
      job_id: jobId,
      service: service,
      status: 'queued',
      created_at: now,
      updated_at: now,
      expires_at: expiresAt
    }
  };

  try {
    await dynamodb.put(params).promise();
    logger.debug('Job record created', {
      job_id: jobId,
      tenant_id: tenantId,
      service: service
    });
  } catch (error) {
    logger.error('Failed to create job record', error, {
      job_id: jobId,
      tenant_id: tenantId
    });
    // Don't throw - job record creation failure shouldn't block request
  }
}

/**
 * Get job status from DynamoDB
 * @param {string} tenantId - Tenant ID (partition key)
 * @param {string} jobId - Job ID (sort key)
 * @param {object} logger - Logger instance
 * @returns {Promise<object|null>} Job record or null if not found
 */
async function getJobStatus(tenantId, jobId, logger) {
  if (!JOBS_TABLE) {
    throw new Error('DYNAMODB_JOBS_TABLE not configured');
  }

  const params = {
    TableName: JOBS_TABLE,
    Key: {
      tenant_id: tenantId,
      job_id: jobId
    }
  };

  try {
    const result = await dynamodb.get(params).promise();
    
    if (!result.Item) {
      logger.debug('Job not found', {
        job_id: jobId,
        tenant_id: tenantId
      });
      return null;
    }

    return result.Item;
  } catch (error) {
    logger.error('Failed to get job status', error, {
      job_id: jobId,
      tenant_id: tenantId
    });
    throw error;
  }
}

/**
 * Update job status in DynamoDB
 * @param {string} tenantId - Tenant ID (partition key)
 * @param {string} jobId - Job ID (sort key)
 * @param {string} status - New status
 * @param {object} result - Optional result data
 * @param {object} error - Optional error data
 * @param {object} logger - Logger instance
 * @returns {Promise<void>}
 */
async function updateJobStatus(tenantId, jobId, status, result = null, error = null, logger) {
  if (!JOBS_TABLE) {
    logger.warn('DYNAMODB_JOBS_TABLE not configured, skipping job status update');
    return;
  }

  const updateExpression = ['status = :status', 'updated_at = :updated_at'];
  const expressionAttributeValues = {
    ':status': status,
    ':updated_at': new Date().toISOString()
  };

  if (result !== null) {
    updateExpression.push('result = :result');
    expressionAttributeValues[':result'] = result;
  }

  if (error !== null) {
    updateExpression.push('error = :error');
    expressionAttributeValues[':error'] = error;
  }

  const params = {
    TableName: JOBS_TABLE,
    Key: {
      tenant_id: tenantId,
      job_id: jobId
    },
    UpdateExpression: `SET ${updateExpression.join(', ')}`,
    ExpressionAttributeValues: expressionAttributeValues
  };

  try {
    await dynamodb.update(params).promise();
    logger.debug('Job status updated', {
      job_id: jobId,
      tenant_id: tenantId,
      status: status
    });
  } catch (error) {
    logger.error('Failed to update job status', error, {
      job_id: jobId,
      tenant_id: tenantId
    });
    // Don't throw - status update failure shouldn't block processing
  }
}

module.exports = {
  createJobRecord,
  getJobStatus,
  updateJobStatus
};

