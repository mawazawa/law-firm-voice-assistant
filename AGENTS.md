# AGENTS.md - Law Firm AI Voice Assistant System

## Project Overview

Intelligent voice communication system for law firm billing and case management, featuring real-time AI-powered conversations, automated document processing, and relationship mapping.

## Core Technologies (June 2025 Versions)

### Voice & AI
- **Google Gemini 2.5 Flash** (`gemini-2.5-flash`) - Native audio via Live API
  - 30+ HD voices, 24 languages
  - Proactive audio detection
  - Affective dialog capabilities
  - Real-time thinking mode

### Backend Infrastructure
- **Express.js** (Node.js) - Main API server
- **FastAPI** (Python 0.115.13) - Document processing
- **Twilio** - Phone number provisioning & call routing
- **WebSockets** - Real-time communication

### Databases
- **Supabase** - Primary data storage (cases, clients, billing)
- **Neo4j** - Relationship mapping (case connections, communication patterns)
- **Redis** - Session management & caching

### Frontend & Deployment
- **React 19** - Web interface
- **Vercel** - Deployment platform
- **Docker** - Containerization

## System Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Tom's Phone   │────▶│     Twilio      │────▶│  Express API    │
└─────────────────┘     └─────────────────┘     └────────┬────────┘
                                                          │
                        ┌─────────────────────────────────┴────────┐
                        │                                          │
                  ┌─────▼─────┐  ┌──────────────┐  ┌─────────────▼────┐
                  │  Gemini   │  │   Claude 4   │  │   FastAPI Doc    │
                  │ 2.5 Flash │  │   Sonnet     │  │   Processor      │
                  └─────┬─────┘  └──────┬───────┘  └─────────┬────────┘
                        │               │                     │
                  ┌─────▼───────────────▼─────────────────────▼────┐
                  │                 Redis Cache                     │
                  └─────┬───────────────┬─────────────────────┬────┘
                        │               │                     │
                  ┌─────▼─────┐  ┌──────▼───────┐  ┌─────────▼────┐
                  │ Supabase  │  │    Neo4j     │  │   Notion     │
                  │   MySQL    │  │    Graph     │  │   Memory     │
                  └───────────┘  └──────────────┘  └──────────────┘
```
## Implementation Steps

### Phase 1: Core Infrastructure (Week 1)

#### 1.1 Environment Setup
```bash
# Create project structure
mkdir law-firm-ai-assistant
cd law-firm-ai-assistant
mkdir backend frontend services databases

# Initialize git
git init
echo "# Law Firm AI Assistant" > README.md
```

#### 1.2 Twilio Configuration
- Purchase phone number with voice capabilities
- Configure webhook endpoints:
  - `/api/voice/incoming` - Handle incoming calls
  - `/api/voice/status` - Call status callbacks
  - `/api/voice/transcription` - Real-time transcription

#### 1.3 Google Cloud Setup
- Enable Vertex AI API
- Create service account with proper permissions
- Configure Gemini 2.5 Flash access

### Phase 2: Backend Development (Week 2)
#### 2.1 Express.js API Server
```javascript
// server.js structure
const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(compression());

// Routes
app.use('/api/voice', voiceRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/documents', documentRoutes);

// WebSocket for real-time updates
const io = socketIO(server);
```

#### 2.2 FastAPI Document Service
```python
# main.py structure
from fastapi import FastAPI
from anthropic import Anthropic

app = FastAPI()
client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

@app.post("/process-document")
async def process_document(file: UploadFile):
    # Document processing with Claude 4 Sonnet
    pass
```