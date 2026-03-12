#!/bin/bash

# Danish Retsinformation Web Application V3.1 - Startup Script
# This script checks dependencies and starts the application

echo "=========================================="
echo "Danish Retsinformation Web App V3.1"
echo "=========================================="
echo ""

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 is not installed"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

echo "✓ Python 3 found: $(python3 --version)"

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ Error: pip3 is not installed"
    echo "Please install pip3"
    exit 1
fi

echo "✓ pip3 found"

# Check if Ollama is running
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "⚠️  Warning: Ollama is not running"
    echo "Translation features require Ollama with Granite model"
    echo "To start Ollama:"
    echo "  1. Install Ollama from https://ollama.ai"
    echo "  2. Run: ollama serve"
    echo "  3. Pull model: ollama pull granite3-dense:8b"
    echo ""
    read -p "Continue without Ollama? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo "✓ Ollama is running"
    
    # Check if Granite model is available
    if curl -s http://localhost:11434/api/tags | grep -q "granite3-dense:8b"; then
        echo "✓ Granite 4 model (granite3-dense:8b) is available"
    else
        echo "⚠️  Warning: Granite 4 model not found"
        echo "To install: ollama pull granite3-dense:8b"
        echo ""
        read -p "Continue without Granite model? (y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
fi

# Install Python dependencies
echo ""
echo "Installing Python dependencies..."
pip3 install -r requirements.txt --quiet

if [ $? -ne 0 ]; then
    echo "❌ Error: Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed"

# Start the application
echo ""
echo "=========================================="
echo "Starting application on port 5023..."
echo "=========================================="
echo ""
echo "Access the application at:"
echo "  http://localhost:5023"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python3 app.py

# Made with Bob
