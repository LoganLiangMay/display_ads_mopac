/**
 * Structured logging utility for Lambda functions
 */

exports.log = (level, message, context = {}) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  };
  console.log(JSON.stringify(logEntry));
};

exports.info = (message, context) => exports.log('INFO', message, context);
exports.error = (message, context) => exports.log('ERROR', message, context);
exports.warn = (message, context) => exports.log('WARN', message, context);
