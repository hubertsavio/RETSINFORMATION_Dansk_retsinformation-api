# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies

```bash
cd retsinformation_demo
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Step 2: Test the API Client

```bash
python3 test_api.py
```

Expected output:
```
Testing Retsinformation API Client...
============================================================

✅ Test 1: Get specific law (2024/616)
   Title: Lov om socialt frikort
   Ministry: Social- og Boligministeriet
   ✓ SUCCESS

✅ Test 2: Get amendments
   Found 2 amendments
   ✓ SUCCESS

✅ Test 3: Get markdown
   Markdown length: 1070 characters
   ✓ SUCCESS

============================================================
✅ All tests passed!
============================================================
```

### Step 3: Run the Web Application

```bash
python3 app.py
```

Then open your browser to: **http://localhost:5000**

> **Note:** If port 5000 is in use (e.g., by AirPlay on macOS), edit `app.py` and change the port number in the last line.

## 📖 What You Can Do

### 1. Search for Laws
- Enter keywords like "grundlov", "skat", "straffelov"
- Click on results to see details

### 2. Get Specific Law
- Enter year (e.g., 2024) and number (e.g., 616)
- View complete law information

### 3. View Amendment History
- See all changes made to a law over time

### 4. Time Travel
- View how a law looked on a specific date

### 5. Export to Markdown
- Get law text in Markdown format
- Optionally specify paragraph ranges

### 6. Download PDF
- Download laws as PDF files

## 🔧 Using the API Client Directly

```python
from src.retsinformation_client import RetsinformationClient

# Create client
with RetsinformationClient() as client:
    # Search for laws
    results = client.search_laws("grundlov", limit=5)
    
    # Get specific law
    law = client.get_law(2024, 616)
    print(law['title'])
    
    # Get amendments
    amendments = client.get_law_amendments(2024, 616)
    
    # Get markdown
    markdown = client.get_law_markdown(2024, 616, paragraphs="1-3")
    
    # Download PDF
    client.download_law_pdf(2024, 616, "output.pdf")
```

## 🎯 Example API Calls

### Using curl:

```bash
# Search for laws
curl "http://localhost:5000/api/search?q=skat&limit=5"

# Get specific law
curl "http://localhost:5000/api/law/2024/616"

# Get amendments
curl "http://localhost:5000/api/law/2024/616/amendments"

# Get law version at date
curl "http://localhost:5000/api/law/2024/616/version?date=2025-01-01"

# Get markdown
curl "http://localhost:5000/api/law/2024/616/markdown?paragraphs=1-3"

# Download PDF
curl -o law.pdf "http://localhost:5000/api/law/2024/616/pdf"
```

## ⚠️ Important Notes

- **Port 5000**: If you get "Address already in use", change the port in `app.py`
- **Rate Limits**: The API may have rate limits; avoid excessive requests
- **No API Key**: No authentication required for the Retsinformation API
- **Data Source**: All data comes from official Danish legal databases

## 🐛 Troubleshooting

### Port Already in Use
Edit `app.py` line 133:
```python
app.run(debug=True, host='0.0.0.0', port=5001)  # Change 5000 to 5001
```

### Module Not Found
Make sure you're in the virtual environment:
```bash
source venv/bin/activate
```

### Connection Errors
Check your internet connection and verify the API is accessible:
```bash
curl https://retsinformation-api.dk/v1/lovgivning/2024/616
```

## 📚 More Information

See [README.md](README.md) for complete documentation.

---

**Happy coding! 🇩🇰**