#!/bin/bash

# Danish Retsinformation Web Application V2 - Startup Script
# This script starts the Flask application with Ollama translation support

echo "=========================================="
echo "Danish Retsinformation Web App V3"
echo "Multi-language Edition with Ollama"
echo "Language Buttons Interface"
echo "=========================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 is not installed"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

# Check if Ollama is running
echo "🔍 Checking Ollama status..."
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "⚠️  Warning: Ollama is not running!"
    echo ""
    echo "Please start Ollama first:"
    echo "  1. Install Ollama: https://ollama.ai"
    echo "  2. Pull Granite model: ollama pull granite3.1-dense:8b"
    echo "  3. Start Ollama: ollama serve"
    echo ""
    read -p "Do you want to continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo "✅ Ollama is running"
    
    # Check if Granite model is available
    if curl -s http://localhost:11434/api/tags | grep -q "granite3-dense:8b"; then
        echo "✅ Granite 4 model is available"
    else
        echo "⚠️  Warning: Granite 4 model not found"
        echo "Please pull the model: ollama pull granite3-dense:8b"
        echo ""
        read -p "Do you want to continue anyway? (y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
fi

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo ""
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
    
    if [ $? -ne 0 ]; then
        echo "❌ Error: Failed to create virtual environment"
        exit 1
    fi
    
    echo "✅ Virtual environment created"
fi

# Activate virtual environment
echo ""
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Install/upgrade dependencies
echo ""
echo "📥 Installing dependencies..."
pip install --upgrade pip > /dev/null 2>&1
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Error: Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"

# Start the application
echo ""
echo "=========================================="
echo "🚀 Starting application..."
echo "=========================================="
echo ""
echo "Server will be available at:"
echo "  http://localhost:5022"
echo ""
echo "Supported languages:"
echo "  🇩🇰 Danish (Dansk)"
echo "  🇬🇧 English"
echo "  🇮🇹 Italian (Italiano)"
echo "  🇫🇷 French (Français)"
echo ""
echo "Press Ctrl+C to stop the server"
echo "=========================================="
echo ""

python3 app.py

# Made with Bob
