import { createClient } from 'redis';
import { logger } from '../server.js';

export class CallSessionManager {
  constructor() {
    this.redis = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379'
    });
    
    this.redis.on('error', (err) => {
      logger.error('Redis Client Error', err);
    });
    
    this.redis.connect();
  }
  
  /**
   * Create a new call session
   * @param {string} callSid - Twilio call SID
   * @param {string} phoneNumber - Caller's phone number
   */
  async createSession(callSid, phoneNumber) {
    const session = {
      callSid,
      phoneNumber,
      startTime: new Date().toISOString(),
      status: 'active',
      transcript: [],
      billingStartTime: Date.now()
    };
    
    await this.redis.setex(
      `call:${callSid}`,
      3600, // 1 hour TTL
      JSON.stringify(session)    );
    
    logger.info({
      event: 'session_created',
      callSid,
      phoneNumber
    });
    
    return session;
  }
  
  /**
   * Update session with transcript
   * @param {string} callSid - Twilio call SID
   * @param {object} transcriptEntry - Transcript entry to add
   */
  async updateTranscript(callSid, transcriptEntry) {
    const sessionData = await this.redis.get(`call:${callSid}`);
    
    if (sessionData) {
      const session = JSON.parse(sessionData);
      session.transcript.push({
        ...transcriptEntry,
        timestamp: new Date().toISOString()
      });
      
      await this.redis.setex(
        `call:${callSid}`,
        3600,
        JSON.stringify(session)
      );
    }
  }
    /**
   * End a call session and calculate billing
   * @param {string} callSid - Twilio call SID
   */
  async endSession(callSid) {
    const sessionData = await this.redis.get(`call:${callSid}`);
    
    if (sessionData) {
      const session = JSON.parse(sessionData);
      session.status = 'completed';
      session.endTime = new Date().toISOString();
      session.duration = (Date.now() - session.billingStartTime) / 1000 / 60; // minutes
      
      // Store completed session for longer (30 days)
      await this.redis.setex(
        `completed:${callSid}`,
        2592000, // 30 days
        JSON.stringify(session)
      );
      
      // Remove active session
      await this.redis.del(`call:${callSid}`);
      
      logger.info({
        event: 'session_ended',
        callSid,
        duration: `${session.duration.toFixed(2)} minutes`
      });
      
      return session;
    }
  }
}