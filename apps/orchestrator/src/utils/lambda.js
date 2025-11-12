/**
 * Lambda invocation utilities for synchronous GET requests
 */

const AWS = require('aws-sdk');

const lambda = new AWS.Lambda({ region: process.env.AWS_REGION || 'us-east-1' });

/**
 * Invoke a Lambda function synchronously
 * @param {string} functionName - Lambda function name or ARN
 * @param {object} payload - Invocation payload
 * @param {object} logger - Logger instance
 * @returns {Promise<object>} Lambda response
 */
async function invokeLambda(functionName, payload, logger) {
  if (!functionName) {
    throw new Error('Function name is required');
  }

  const params = {
    FunctionName: functionName,
    InvocationType: 'RequestResponse', // Synchronous
    Payload: JSON.stringify(payload)
  };

  try {
    logger.debug('Invoking Lambda function', {
      function_name: functionName,
      payload_size: JSON.stringify(payload).length
    });

    const result = await lambda.invoke(params).promise();

    if (result.FunctionError) {
      const errorPayload = JSON.parse(result.Payload);
      logger.error('Lambda function error', null, {
        function_name: functionName,
        error_type: result.FunctionError,
        error_message: errorPayload.errorMessage
      });
      throw new Error(`Lambda invocation failed: ${errorPayload.errorMessage}`);
    }

    const response = JSON.parse(result.Payload);

    logger.info('Lambda function invoked successfully', {
      function_name: functionName,
      status_code: response.statusCode || 'unknown'
    });

    return response;
  } catch (error) {
    logger.error('Failed to invoke Lambda function', error, {
      function_name: functionName
    });
    throw error;
  }
}

module.exports = { invokeLambda };

