#!/bin/bash
# Startup script for Retsinformation Web Application

echo "=========================================="
echo "Danish Retsinformation Web Application"
echo "=========================================="
echo ""

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed"
    exit 1
fi

# Check if pip is installed
if ! command -v pip &> /dev/null && ! command -v pip3 &> /dev/null; then
    echo "Error: pip is not installed"
    exit 1
fi

# Install dependencies if needed
echo "Checking dependencies..."
pip3 install -r requirements.txt --quiet

echo ""
echo "Starting Flask application on port 5021..."
echo "Access the application at: http://localhost:5021"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the application
python3 app.py

# Made with Bob
