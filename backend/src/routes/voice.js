import express from 'express';
import twilio from 'twilio';
import { VoiceResponse } from 'twilio/lib/twiml/VoiceResponse.js';
import { logger } from '../server.js';
import { validateWebhook } from '../utils/twilioAuth.js';
import { GeminiVoiceHandler } from '../services/geminiVoice.js';
import { CallSessionManager } from '../services/callSession.js';

const router = express.Router();

// Initialize services
const geminiHandler = new GeminiVoiceHandler();
const sessionManager = new CallSessionManager();

// Twilio webhook validation middleware
router.use('/webhook/*', validateWebhook);

/**
 * Handle incoming call
 * Performance SLA: <200ms response time
 */
router.post('/webhook/incoming', async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { CallSid, From, To } = req.body;
    
    logger.info({
      event: 'incoming_call',
      callSid: CallSid,
      from: From,
      to: To
    });
    
    // Create call session    const session = await sessionManager.createSession(CallSid, From);
    
    // Initialize Gemini voice stream
    const streamUrl = await geminiHandler.initializeStream(CallSid);
    
    // Build TwiML response
    const response = new VoiceResponse();
    
    response.say({
      voice: 'Polly.Matthew',
      language: 'en-US'
    }, 'Hello, this is your legal assistant. How may I help you today?');
    
    // Connect to WebSocket stream for real-time processing
    const connect = response.connect();
    connect.stream({
      url: streamUrl,
      track: 'both_tracks'
    });
    
    // Log response time
    const responseTime = Date.now() - startTime;
    logger.info({
      event: 'incoming_call_response',
      callSid: CallSid,
      responseTime: `${responseTime}ms`,
      slaStatus: responseTime < 200 ? 'PASS' : 'FAIL'
    });
    
    res.type('text/xml');
    res.send(response.toString());
    
  } catch (error) {    logger.error({
      event: 'incoming_call_error',
      error: error.message,
      stack: error.stack
    });
    
    // Fallback response
    const response = new VoiceResponse();
    response.say('We apologize, but we are experiencing technical difficulties. Please try again later.');
    
    res.type('text/xml');
    res.send(response.toString());
  }
});

/**
 * Handle call status updates
 */
router.post('/webhook/status', async (req, res) => {
  const { CallSid, CallStatus, CallDuration } = req.body;
  
  logger.info({
    event: 'call_status',
    callSid: CallSid,
    status: CallStatus,
    duration: CallDuration
  });
  
  // Clean up session if call ended
  if (['completed', 'failed', 'busy', 'no-answer'].includes(CallStatus)) {
    await sessionManager.endSession(CallSid);
    await geminiHandler.closeStream(CallSid);
  }
  
  res.sendStatus(200);
});

export default router;