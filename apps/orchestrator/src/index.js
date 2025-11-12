/**
 * Orchestrator Service
 * Routes API Gateway requests to backend services via SQS FIFO queues or direct Lambda invocation
 */

const express = require('express');
const serverless = require('serverless-http');
const { authMiddleware } = require('./middleware/auth');
const { createLogger } = require('./utils/logger');

// Import route handlers
const campaignsRoutes = require('./routes/campaigns');
const copyRefreshRoutes = require('./routes/copy-refresh');
const reportingRoutes = require('./routes/reporting');
const fraudguardRoutes = require('./routes/fraudguard');
const jobsRoutes = require('./routes/jobs');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request ID middleware
app.use((req, res, next) => {
  req.headers['x-request-id'] = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  next();
});

// Health check endpoint (no auth required)
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'orchestrator',
    timestamp: new Date().toISOString()
  });
});

// Authentication middleware (applies to all routes below)
app.use(authMiddleware);

// Service routes
app.use('/api/campaigns', campaignsRoutes);
app.use('/api/copy-refresh', copyRefreshRoutes);
app.use('/api/reporting', reportingRoutes);
app.use('/api/fraudguard', fraudguardRoutes);

// Job status routes
app.use('/api/jobs', jobsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  const requestId = req.headers['x-request-id'] || `req-${Date.now()}`;
  const tenantId = req.tenantId || 'unknown';
  const userId = req.userId || 'unknown';
  const logger = createLogger(requestId, tenantId, userId);

  logger.error('Unhandled error', err, {
    path: req.path,
    method: req.method
  });

  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    request_id: requestId
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Lambda handler
exports.handler = serverless(app, {
  request: (request, event, context) => {
    // Attach Lambda event to request for middleware access
    request.apiGateway = {
      event,
      context
    };
  }
});

// For local development
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Orchestrator service running on port ${PORT}`);
  });
}

module.exports = app;

