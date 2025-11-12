const AWS = require('aws-sdk');

/**
 * Secrets Manager utility for retrieving Google OAuth tokens
 * 
 * Follows Meridian architecture patterns using AWS SDK v2.
 * Implements caching to avoid repeated API calls within the same Lambda execution context.
 */

// Initialize Secrets Manager client outside handler for connection reuse
// This is a best practice - the client is reused across invocations in the same container
const secretsManager = new AWS.SecretsManager({
  region: process.env.AWS_REGION || 'us-east-1'
});

// Cache for secrets (scoped to Lambda execution context)
// This cache persists within a single Lambda container but resets on cold starts
const secretCache = {};

/**
 * Get Google OAuth token from AWS Secrets Manager
 * 
 * Secret naming convention: meridian/google/oauth/{customer_id}
 * Secret format: JSON with { refresh_token, client_id, client_secret }
 * 
 * @param {string} customerId - Google Ads customer ID
 * @returns {Promise<Object>} OAuth token object with refresh_token, client_id, client_secret
 * @throws {Error} If secret doesn't exist or access is denied
 */
async function getOAuthToken(customerId) {
  if (!customerId) {
    throw new Error('Customer ID is required');
  }

  const secretName = `meridian/google/oauth/${customerId}`;

  // Check cache first (Lambda execution context cache)
  if (secretCache[secretName]) {
    console.log('Using cached OAuth token', { customerId, secretName });
    return secretCache[secretName];
  }

  try {
    console.log('Retrieving OAuth token from Secrets Manager', { customerId, secretName });

    const result = await secretsManager.getSecretValue({
      SecretId: secretName
    }).promise();

    // Parse the secret (Secrets Manager stores as string)
    let secretValue;
    if (result.SecretString) {
      secretValue = JSON.parse(result.SecretString);
    } else {
      // If binary secret, decode it
      const buff = Buffer.from(result.SecretBinary, 'base64');
      secretValue = JSON.parse(buff.toString('ascii'));
    }

    // Validate secret structure
    if (!secretValue.refresh_token) {
      throw new Error(`Invalid secret format: missing refresh_token for ${secretName}`);
    }

    // Cache the secret for this execution context
    secretCache[secretName] = secretValue;

    console.log('Successfully retrieved OAuth token', { 
      customerId, 
      secretName,
      hasRefreshToken: !!secretValue.refresh_token,
      hasClientId: !!secretValue.client_id,
      hasClientSecret: !!secretValue.client_secret
    });

    return secretValue;

  } catch (error) {
    // Preserve AWS error codes for proper error handling upstream
    // Create new error but preserve the original code
    const awsError = new Error(`Failed to retrieve OAuth token for customer ${customerId}: ${error.message}`);
    awsError.code = error.code; // Preserve AWS error code
    awsError.originalError = error; // Preserve original error for logging
    
    // Log specific AWS errors
    if (error.code === 'ResourceNotFoundException') {
      console.error('Secret not found', { customerId, secretName, error: error.message });
      awsError.message = `OAuth token not found for customer ${customerId}. Secret name: ${secretName}`;
    } else if (error.code === 'AccessDeniedException') {
      console.error('Access denied to secret', { customerId, secretName, error: error.message });
      awsError.message = `Access denied to OAuth token for customer ${customerId}. Check IAM permissions.`;
    } else if (error.code === 'DecryptionFailureException') {
      console.error('Failed to decrypt secret', { customerId, secretName, error: error.message });
      awsError.message = `Failed to decrypt OAuth token for customer ${customerId}. Check KMS permissions.`;
    } else {
      // Generic error
      console.error('Error retrieving OAuth token', { 
        customerId, 
        secretName, 
        error: error.message,
        code: error.code 
      });
    }
    
    throw awsError;
  }
}

/**
 * Clear the secret cache (useful for testing or forced refresh)
 */
function clearCache() {
  Object.keys(secretCache).forEach(key => delete secretCache[key]);
  console.log('Secret cache cleared');
}

module.exports = {
  getOAuthToken,
  clearCache
};

