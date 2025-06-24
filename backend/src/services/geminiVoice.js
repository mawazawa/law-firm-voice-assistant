import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../server.js';

export class GeminiVoiceHandler {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    this.activeSessions = new Map();
  }
  
  /**
   * Initialize a Gemini Live API stream for voice processing
   * @param {string} callSid - Twilio call SID
   * @returns {string} WebSocket URL for streaming
   */
  async initializeStream(callSid) {
    try {
      const model = this.genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      });
      
      // Configure Live API for voice with thinking capabilities
      const liveSession = await model.startLiveSession({
        voice: {
          enabled: true,
          voiceId: "en-US-Standard-A",
          proactiveAudio: true,
          affectiveDialog: true,          thinkingMode: "enabled"
        },
        systemInstruction: `You are a professional legal assistant for a law firm. 
        You help with case information, billing inquiries, and scheduling.
        Always maintain attorney-client privilege and confidentiality.
        Be concise and professional in your responses.
        If asked about billing, you can access case billing information.
        If asked about specific cases, verify the caller's identity first.`
      });
      
      this.activeSessions.set(callSid, liveSession);
      
      logger.info({
        event: 'gemini_stream_initialized',
        callSid,
        model: 'gemini-2.5-flash'
      });
      
      // Return WebSocket URL for Twilio to connect
      // In production, this would be your WebSocket server URL
      return `wss://${process.env.WS_DOMAIN}/voice/${callSid}`;
      
    } catch (error) {
      logger.error({
        event: 'gemini_stream_error',
        callSid,
        error: error.message
      });
      throw error;
    }
  }
    /**
   * Close a Gemini stream when call ends
   * @param {string} callSid - Twilio call SID
   */
  async closeStream(callSid) {
    const session = this.activeSessions.get(callSid);
    
    if (session) {
      try {
        await session.close();
        this.activeSessions.delete(callSid);
        
        logger.info({
          event: 'gemini_stream_closed',
          callSid
        });
      } catch (error) {
        logger.error({
          event: 'gemini_stream_close_error',
          callSid,
          error: error.message
        });
      }
    }
  }
  
  /**
   * Get active session for monitoring
   */
  getActiveSessionCount() {
    return this.activeSessions.size;
  }
}