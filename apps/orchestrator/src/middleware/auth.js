/**
 * Authentication middleware
 * Extracts tenant_id and user_id from validated JWT claims
 * JWT is already validated by API Gateway Cognito Authorizer
 */

/**
 * Extract tenant_id and user_id from API Gateway event
 * @param {object} event - API Gateway Lambda event
 * @returns {object} { tenantId, userId }
 */
function extractAuthContext(event) {
  // JWT is validated by API Gateway Cognito Authorizer
  // Claims are available in event.requestContext.authorizer.claims
  const claims = event.requestContext?.authorizer?.claims || {};

  const tenantId = claims['custom:tenant_id'];
  const userId = claims.sub || claims['cognito:username'];

  if (!tenantId) {
    throw new Error('Missing tenant_id in JWT claims');
  }

  if (!userId) {
    throw new Error('Missing user identifier in JWT claims');
  }

  return { tenantId, userId };
}

/**
 * Express middleware to attach auth context to request
 * @param {object} req - Express request
 * @param {object} res - Express response
 * @param {function} next - Express next middleware
 */
function authMiddleware(req, res, next) {
  try {
    // Extract from Lambda event (attached by serverless-http)
    const event = req.apiGateway?.event || req.lambda?.event;

    if (!event) {
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Lambda event not available'
      });
    }

    const { tenantId, userId } = extractAuthContext(event);

    // Attach to request object
    req.tenantId = tenantId;
    req.userId = userId;

    // Security check: Reject if request body contains tenant_id that doesn't match JWT
    if (req.body && req.body.tenant_id && req.body.tenant_id !== tenantId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Tenant ID mismatch - access denied'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: error.message
    });
  }
}

module.exports = { authMiddleware, extractAuthContext };

