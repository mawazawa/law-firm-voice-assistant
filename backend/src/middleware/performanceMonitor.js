import { logger } from '../server.js';

// Store for tracking response times
const responseTimeStore = new Map();

export const performanceMonitor = (req, res, next) => {
  const start = process.hrtime.bigint();
  const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  req.id = requestId;
  
  // Monkey-patch res.end to capture response time
  const originalEnd = res.end;
  res.end = function(...args) {
    const duration = Number(process.hrtime.bigint() - start) / 1000000; // Convert to ms
    
    // Log if response time exceeds SLA (200ms for voice endpoints)
    const isVoiceEndpoint = req.path.includes('/voice');
    const slaExceeded = isVoiceEndpoint && duration > 200;
    
    if (slaExceeded) {
      logger.warn({
        message: 'SLA exceeded',
        requestId,
        path: req.path,
        method: req.method,
        duration: `${duration}ms`,
        sla: '200ms'
      });
    }
    
    // Store performance metrics
    responseTimeStore.set(requestId, {      path: req.path,
      method: req.method,
      statusCode: res.statusCode,
      duration,
      timestamp: new Date().toISOString()
    });
    
    // Clean up old entries (keep last 1000)
    if (responseTimeStore.size > 1000) {
      const oldestKey = responseTimeStore.keys().next().value;
      responseTimeStore.delete(oldestKey);
    }
    
    // Add performance headers
    res.set('X-Response-Time', `${duration}ms`);
    res.set('X-Request-ID', requestId);
    
    originalEnd.apply(res, args);
  };
  
  next();
};

// Export function to get performance metrics
export const getPerformanceMetrics = () => {
  const metrics = Array.from(responseTimeStore.values());
  const last100 = metrics.slice(-100);
  
  return {
    totalRequests: metrics.length,
    averageResponseTime: last100.reduce((sum, m) => sum + m.duration, 0) / last100.length,
    p95ResponseTime: last100.sort((a, b) => b.duration - a.duration)[Math.floor(last100.length * 0.05)]?.duration || 0,
    p99ResponseTime: last100.sort((a, b) => b.duration - a.duration)[Math.floor(last100.length * 0.01)]?.duration || 0
  };
};