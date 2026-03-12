# Quick Start Guide - Version 3.1

Get the Danish Retsinformation Web Application V3.1 running in 5 minutes!

## Prerequisites Check

Before starting, ensure you have:
- ✅ Python 3.8 or higher
- ✅ Ollama installed and running
- ✅ IBM Granite 4 model (granite3-dense:8b)

## Step-by-Step Installation

### 1. Install Ollama (if not installed)

**macOS:**
```bash
brew install ollama
```

**Linux:**
```bash
curl https://ollama.ai/install.sh | sh
```

**Windows:**
Download from https://ollama.ai

### 2. Start Ollama and Install Granite 4

```bash
# Start Ollama service
ollama serve

# In a new terminal, pull the Granite 4 model
ollama pull granite3-dense:8b
```

Wait for the model to download (~4.7GB). This may take a few minutes.

### 3. Start the Application

```bash
cd retsinformation-app-v3.1
./start.sh
```

The script will:
- ✅ Check Python installation
- ✅ Verify Ollama is running
- ✅ Confirm Granite model is available
- ✅ Install Python dependencies
- ✅ Start the application on port 5023

### 4. Access the Application

Open your browser to:
```
http://localhost:5023
```

## First Use

### Search for Laws
1. Enter a search term (e.g., "indfødsr et")
2. Click "Search" or press Enter
3. Browse the results

### Try Batch Translation
1. Click the English flag 🇬🇧
2. **All 20 titles translate at once** (watch the loading indicator)
3. Translations are cached for instant re-display
4. Try other languages: 🇮🇹 Italian, 🇫🇷 French

### View Details
1. Click any law or bill card
2. Explore the complete information
3. Switch languages to see translated content

## What's New in V3.1?

### Batch Translation Feature
- **Before (V3.0)**: 20 individual translation requests (~40-60 seconds)
- **Now (V3.1)**: 1 batch request (~3-5 seconds)
- **Result**: 90% faster language switching!

### How It Works
1. Click a language flag
2. System collects all visible titles
3. Sends them in a single batch request
4. All translations returned at once
5. Cached for instant re-display

## Troubleshooting

### "Ollama is not running"
```bash
# Start Ollama
ollama serve
```

### "Granite model not found"
```bash
# Install the model
ollama pull granite3-dense:8b

# Verify installation
ollama list
```

### "Port 5023 already in use"
```bash
# Find and kill the process
lsof -ti:5023 | xargs kill -9

# Or change the port in app.py
```

### Translation Not Working
```bash
# Check Ollama status
curl http://localhost:11434/api/tags

# Restart Ollama if needed
pkill ollama
ollama serve
```

## Performance Tips

### For Faster Translations
1. Keep Ollama running in the background
2. First translation of each title takes ~2-3 seconds
3. Subsequent displays are instant (cached)
4. Batch translation processes 20 titles in ~3-5 seconds

### For Better Results
1. Use specific search terms
2. Filter by document type (Laws or Bills)
3. Filter by status (Active or Repealed)
4. Use pagination to browse more results

## Testing the Batch Translation

### Test with curl:
```bash
curl -X POST http://localhost:5023/api/translate/batch \
  -H "Content-Type: application/json" \
  -d '{
    "texts": ["Bekendtgørelse om åbenhed", "Forslag til lov"],
    "targetLang": "en",
    "sourceLang": "da"
  }'
```

Expected response:
```json
{
  "translations": [
    {
      "original": "Bekendtgørelse om åbenhed",
      "translated": "Announcement on openness"
    },
    {
      "original": "Forslag til lov",
      "translated": "Proposal for a law"
    }
  ],
  "sourceLang": "da",
  "targetLang": "en"
}
```

## Next Steps

1. **Explore the API**: Check `/api/search`, `/api/law/{id}`, `/api/bill/{id}`
2. **Read the full README**: See `README.md` for complete documentation
3. **Customize**: Modify `static/css/style.css` for custom styling
4. **Extend**: Add new features in `static/js/app.js`

## Support

### Common Issues
- **Slow translations**: Ensure Ollama has enough RAM (8GB recommended)
- **Empty results**: Check your search query and filters
- **UI not updating**: Clear browser cache and reload

### Getting Help
1. Check the logs in the terminal
2. Review `README.md` for detailed information
3. Test API endpoints with curl
4. Verify Ollama is working: `ollama list`

## Version Information

- **Application**: V3.1
- **Port**: 5023
- **Python**: 3.8+
- **Ollama Model**: granite3-dense:8b (IBM Granite 4)
- **API**: Danish Retsinformation API v1

---

**Ready to go!** 🚀 Your application should now be running at http://localhost:5023

Enjoy the **90% faster** batch translation experience!