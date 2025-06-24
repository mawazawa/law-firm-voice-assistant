import { logger } from '../server.js';

export const requestLogger = (req, res, next) => {
  // Skip logging for health checks
  if (req.path === '/health') {
    return next();
  }
  
  // Log incoming request
  logger.info({
    type: 'request',
    method: req.method,
    path: req.path,
    query: req.query,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    timestamp: new Date().toISOString()
  });
  
  next();
};