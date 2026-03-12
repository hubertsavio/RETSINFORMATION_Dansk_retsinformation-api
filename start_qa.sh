#!/bin/bash

# Start the Q&A Interface for Retsinformation API

echo "============================================================"
echo "🏛️  Starting Retsinformation Q&A Interface"
echo "============================================================"
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "⚠️  Virtual environment not found. Creating one..."
    python3 -m venv venv
    echo "✅ Virtual environment created"
    echo ""
fi

# Activate virtual environment
echo "📦 Activating virtual environment..."
source venv/bin/activate

# Check if dependencies are installed
if ! python3 -c "import flask" 2>/dev/null; then
    echo "📥 Installing dependencies..."
    pip install -r requirements.txt
    echo "✅ Dependencies installed"
    echo ""
fi

# Start the application
echo "🚀 Starting Q&A Interface..."
echo ""
echo "============================================================"
echo "   Open your browser to: http://localhost:5001"
echo "============================================================"
echo ""
echo "Press CTRL+C to stop the server"
echo ""

python3 qa_app.py

# Made with Bob
