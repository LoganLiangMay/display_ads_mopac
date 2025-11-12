/**
 * SQS helper utilities for FIFO queue operations
 */

const AWS = require('aws-sdk');
const { generateDeduplicationId } = require('./jobId');

const sqs = new AWS.SQS({ region: process.env.AWS_REGION || 'us-east-1' });

/**
 * Enqueue a message to an SQS FIFO queue
 * @param {string} queueUrl - SQS FIFO queue URL
 * @param {object} messageBody - Message payload
 * @param {string} tenantId - Tenant ID for MessageGroupId (required for FIFO)
 * @param {object} logger - Logger instance
 * @returns {Promise<object>} SQS send message result
 */
async function enqueueMessage(queueUrl, messageBody, tenantId, logger) {
  if (!queueUrl) {
    throw new Error('Queue URL is required');
  }

  if (!tenantId) {
    throw new Error('Tenant ID is required for FIFO queue MessageGroupId');
  }

  // Ensure queue URL ends with .fifo
  if (!queueUrl.endsWith('.fifo')) {
    throw new Error(`Queue URL must be a FIFO queue (end with .fifo): ${queueUrl}`);
  }

  const messageBodyString = JSON.stringify(messageBody);
  const deduplicationId = generateDeduplicationId(messageBodyString);

  const params = {
    QueueUrl: queueUrl,
    MessageBody: messageBodyString,
    MessageGroupId: tenantId, // Ensures FIFO ordering per tenant
    MessageDeduplicationId: deduplicationId
  };

  try {
    logger.debug('Enqueueing message to SQS', {
      queue_url: queueUrl,
      message_group_id: tenantId,
      message_size: messageBodyString.length
    });

    const result = await sqs.sendMessage(params).promise();

    logger.info('Message enqueued successfully', {
      queue_url: queueUrl,
      message_id: result.MessageId,
      sequence_number: result.SequenceNumber
    });

    return result;
  } catch (error) {
    logger.error('Failed to enqueue message to SQS', error, {
      queue_url: queueUrl,
      tenant_id: tenantId
    });
    throw error;
  }
}

module.exports = { enqueueMessage };

