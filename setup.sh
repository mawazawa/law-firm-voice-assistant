#!/bin/bash

# Codex Setup Script
# This script prepares the environment for OpenAI Codex

echo "🚀 Starting Law Firm Voice Assistant Setup..."

# Check Node.js version
NODE_VERSION=$(node -v)
echo "Node.js version: $NODE_VERSION"

# Check Python version
PYTHON_VERSION=$(python3 --version)
echo "Python version: $PYTHON_VERSION"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install

# Create Python virtual environment
echo "🐍 Setting up Python environment..."
cd ../services/document-processor
python3 -m venv venv
source venv/bin/activate
pip install -r ../../requirements.txt

# Install frontend dependencies
echo "⚛️ Installing frontend dependencies..."
cd ../..
npm install

# Create necessary directories
echo "📁 Creating directory structure..."
mkdir -p logs
mkdir -p uploads
mkdir -p database/migrations

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env and fill in your credentials"
echo "2. Start Redis and Neo4j with: docker-compose up -d redis neo4j"
echo "3. Run the development servers (see README.md)"