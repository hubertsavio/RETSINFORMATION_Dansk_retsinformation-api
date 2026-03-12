# Quick Start Guide - Version 2.0

## 🚀 Get Running in 5 Minutes

### Step 1: Install Ollama (2 minutes)

**macOS/Linux:**
```bash
curl https://ollama.ai/install.sh | sh
```

**Windows:**
Download from [https://ollama.ai](https://ollama.ai)

### Step 2: Install Granite Model (1 minute)

```bash
ollama pull granite3.1-dense:8b
```

This downloads the IBM Granite model (~4.7 GB). Wait for completion.

### Step 3: Start Ollama (10 seconds)

```bash
ollama serve
```

Keep this terminal open. Ollama must run in the background.

### Step 4: Start the Application (1 minute)

Open a **new terminal** and run:

```bash
cd retsinformation-app-v2
./start.sh
```

The script will:
- ✅ Check Ollama is running
- ✅ Create virtual environment
- ✅ Install Python dependencies
- ✅ Start the Flask server

### Step 5: Open Your Browser (5 seconds)

Navigate to:
```
http://localhost:5021
```

## 🎉 You're Ready!

### Try These Features:

1. **Change Language**: Click the language dropdown in the header
   - 🇩🇰 Dansk (Danish - original)
   - 🇬🇧 English
   - 🇮🇹 Italiano
   - 🇫🇷 Français

2. **Search for Laws**: Try searching for "straffeloven" or leave empty to see all

3. **View Details**: Click "View Details" on any result

4. **See Translation**: Switch to English/Italian/French to see AI translation

## 🔧 Troubleshooting

### "Ollama is not running"
```bash
# In a separate terminal:
ollama serve
```

### "Granite model not found"
```bash
ollama pull granite3.1-dense:8b
```

### "Port 5021 already in use"
Edit `app.py` and change the port:
```python
app.run(host='0.0.0.0', port=5022, debug=True)
```

### Translation is slow
- First translation takes 2-5 seconds (normal)
- Subsequent translations are cached (instant)
- Granite needs 8GB+ RAM for good performance

## 📖 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues
- Explore the API endpoints in the README

## 💡 Tips

1. **Keep Ollama Running**: Don't close the Ollama terminal
2. **First Load is Slow**: Granite model loads on first translation
3. **Cache Helps**: Translations are cached per session
4. **Danish is Fastest**: No translation needed for Danish content
5. **Use Filters**: Narrow results with type and status filters

## 🎯 Common Use Cases

### Search for Active Laws
1. Leave search box empty
2. Set Type: "Laws"
3. Set Status: "Active"
4. Click "Search"

### View Law in English
1. Search for a law
2. Click "View Details"
3. Change language to "English"
4. Wait for translation (2-5 seconds first time)

### Browse Law Structure
1. Open any law detail page
2. Click "Structure" tab
3. See chapters, sections, and paragraphs
4. Switch language to translate structure

## ⚡ Performance Tips

- **Faster Translations**: Use English (most common, better cached)
- **Reduce Load**: Search with specific keywords
- **Better Performance**: Close other applications to free RAM
- **Restart if Slow**: Restart Ollama if translations become slow

## 🆘 Need Help?

1. Check if Ollama is running: `curl http://localhost:11434/api/tags`
2. Check if Granite is loaded: `ollama ps`
3. View Ollama logs: `ollama logs`
4. Check Flask logs in the terminal where you ran `./start.sh`

---

**Ready to explore Danish law in your language!** 🎉