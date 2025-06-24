import twilio from 'twilio';
import { logger } from '../server.js';

/**
 * Validate Twilio webhook requests
 * Ensures requests are coming from Twilio for security
 */
export const validateWebhook = (req, res, next) => {
  // Skip validation in development mode for testing
  if (process.env.NODE_ENV === 'development' && process.env.SKIP_TWILIO_AUTH === 'true') {
    return next();
  }
  
  const twilioSignature = req.headers['x-twilio-signature'];
  const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  
  if (!twilioSignature || !authToken) {
    logger.warn({
      event: 'webhook_validation_failed',
      reason: 'Missing signature or auth token',
      url
    });
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const isValid = twilio.validateRequest(
    authToken,
    twilioSignature,
    url,
    req.body
  );
  
  if (!isValid) {    logger.warn({
      event: 'webhook_validation_failed',
      reason: 'Invalid signature',
      url,
      signature: twilioSignature
    });
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  next();
};