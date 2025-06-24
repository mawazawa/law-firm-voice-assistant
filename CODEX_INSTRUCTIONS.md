# Codex Instructions

## Overview
You are building a production-ready law firm voice assistant with strict performance requirements:
- Voice latency must be <200ms
- Transcription accuracy must be >95%
- System must handle attorney-client privileged information securely

## Priority Tasks

### Phase 1: Complete Backend Infrastructure
1. Implement WebSocket server for Twilio-Gemini bridge in `backend/src/websocket/`
2. Create Supabase schema and migrations in `database/migrations/`
3. Implement Neo4j graph models in `backend/src/models/graph/`
4. Complete error recovery and retry logic for all external APIs

### Phase 2: Voice Processing Pipeline
1. Implement real-time audio streaming between Twilio and Gemini
2. Add voice activity detection and interruption handling
3. Create transcript processing with PII redaction
4. Implement billing time tracking with 6-second increments

### Phase 3: Document Processing
1. Complete FastAPI service in `services/document-processor/`
2. Implement Claude 4 Sonnet integration for document analysis
3. Create automatic tagging and categorization system
4. Build document-to-case relationship mapping

### Phase 4: Frontend Dashboard
1. Create real-time call monitoring interface
2. Build billing dashboard with time tracking
3. Implement case management UI
4. Add voice call testing interface

## Code Standards
- All async operations must have timeout and retry logic
- Every external API call needs circuit breaker pattern
- Log all operations with correlation IDs
- Write tests for >80% code coverage
- Document all API endpoints with OpenAPI/Swagger

## Performance Monitoring
- Add performance tracking to every endpoint
- Log any response >100ms as warning
- Log any response >200ms as error
- Implement distributed tracing with correlation IDs

## Security Requirements
- Validate all inputs with Joi schemas
- Implement rate limiting on all endpoints
- Use prepared statements for all database queries
- Encrypt all data at rest and in transit
- Implement audit logging for all data access

Remember: This is for a law firm. Security, reliability, and performance are non-negotiable.