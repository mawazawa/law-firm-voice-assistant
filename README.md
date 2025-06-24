# Law Firm AI Voice Assistant

## Overview

Production-ready AI-powered voice assistant for law firm billing and case management with real-time transcription and <200ms voice latency SLA.

## Architecture

- **Frontend**: Next.js 15 with React 19, TypeScript, Tailwind CSS
- **Backend**: Express.js with WebSocket support
- **Voice AI**: Google Gemini 2.5 Flash with native audio
- **Document AI**: Claude 4 Sonnet for processing
- **Databases**: Supabase (primary), Neo4j (graph), Redis (cache)
- **Voice Infrastructure**: Twilio for telephony

## Performance Requirements

- Voice Latency: <200ms (measured)
- Transcription Accuracy: >95%
- Uptime: 99.9%
- Concurrent Calls: 100+

## Quick Start

### Prerequisites

1. Node.js 20+
2. Python 3.11+
3. Docker & Docker Compose
4. Twilio Account
5. Google Cloud Account with Vertex AI enabled
6. Supabase Account

### Local Development Setup

```bash
# Clone repository
git clone https://github.com/mawazawa/law-firm-voice-assistant.git
cd law-firm-voice-assistant
# Copy environment variables
cp .env.example .env
# Edit .env with your credentials

# Start infrastructure services
docker-compose up -d redis neo4j

# Install backend dependencies
cd backend
npm install

# Install Python dependencies
cd ../services/document-processor
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r ../../requirements.txt

# Install frontend dependencies
cd ../../
npm install

# Run development servers
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Document processor
cd services/document-processor && uvicorn main:app --reload

# Terminal 3: Frontend
npm run dev
```

## External Service Configuration

### 1. Twilio Setup
1. Purchase a phone number with voice capabilities
2. Configure webhooks:
   - Voice URL: `https://your-domain.com/api/voice/webhook/incoming`   - Status Callback URL: `https://your-domain.com/api/voice/webhook/status`
   - Method: POST for both

### 2. Google Cloud Setup
1. Enable Vertex AI API
2. Create service account with Vertex AI User role
3. Download service account key
4. Enable Gemini 2.5 Flash model access

### 3. Supabase Setup
1. Create new project
2. Run database migrations (see `/database/migrations`)
3. Copy connection string and anon key to `.env`

## Production Deployment

### Vercel Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Environment Variables Required
- All variables in `.env.example` must be set
- Use Vercel dashboard or CLI to set production env vars

## Testing

### Unit Tests
```bash
cd backend
npm test
```

### Load Testing
```bash
# Install artillerynpm i -g artillery

# Run load test
artillery run tests/load-test.yml
```

### Performance Benchmarks
- Voice response time: `curl -w "@curl-format.txt" -X POST http://localhost:3000/api/voice/webhook/incoming`
- Monitor p95/p99 latencies via `/health` endpoint

## Monitoring

### Health Check
```bash
curl http://localhost:3000/health
```

### Metrics Endpoint
```bash
curl http://localhost:3000/api/metrics
```

### Logs
- Application logs: `backend/combined.log`
- Error logs: `backend/error.log`
- Performance violations: Check for "SLA exceeded" in logs

## Troubleshooting

### Common Issues

1. **"SLA exceeded" warnings**
   - Check Redis connection
   - Verify Google API key has proper quota
   - Monitor Gemini API latency

2. **Twilio webhook validation failures**
   - Ensure public URL is HTTPS
   - Verify auth token is correct
   - Check webhook URL configuration

3. **No audio on calls**
   - Verify WebSocket connection
   - Check Gemini Live API initialization
   - Ensure proper voice configuration

## Security Considerations

- All voice data encrypted in transit (TLS 1.3)
- Redis configured with password authentication
- Twilio webhook validation enabled
- Rate limiting configured (100 req/15min per IP)
- CORS restricted to frontend domain only

## License

MIT