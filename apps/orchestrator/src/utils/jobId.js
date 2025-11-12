/**
 * Job ID generation utilities
 */

const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

/**
 * Generate a UUID v4 job ID
 */
function generateJobId() {
  return uuidv4();
}

/**
 * Generate a deduplication ID for SQS FIFO queues
 * Based on content hash to prevent duplicate messages
 */
function generateDeduplicationId(messageBody) {
  const content = typeof messageBody === 'string' 
    ? messageBody 
    : JSON.stringify(messageBody);
  
  return crypto
    .createHash('sha256')
    .update(content)
    .digest('hex')
    .substring(0, 128); // SQS limit is 128 chars
}

module.exports = {
  generateJobId,
  generateDeduplicationId
};

