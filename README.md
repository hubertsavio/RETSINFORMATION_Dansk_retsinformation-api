# Danish Retsinformation Web Application - Version 2.0

## 🌍 Multi-Language Edition with AI Translation

A modern web application for searching and exploring Danish legal documents (laws and bills) with **on-the-fly translation** powered by IBM Granite via Ollama.

### ✨ New in Version 2.0

- **🌐 Multi-language Support**: English, Danish, Italian, and French
- **🤖 AI-Powered Translation**: Uses IBM Granite model via Ollama for high-quality legal text translation
- **🔄 Real-time Translation**: Translates law content on-the-fly as you browse
- **💾 Smart Caching**: Caches translations to improve performance
- **🎨 Language Selector**: Easy-to-use dropdown in the header
- **📱 Fully Responsive**: Works seamlessly on all devices

## 🚀 Quick Start

### Prerequisites

1. **Python 3.8+**
2. **Ollama** with IBM Granite model
3. **Internet connection** (for API access)

### Installation

1. **Install Ollama** (if not already installed):
   ```bash
   # macOS/Linux
   curl https://ollama.ai/install.sh | sh
   
   # Or download from https://ollama.ai
   ```

2. **Pull the IBM Granite model**:
   ```bash
   ollama pull granite3.1-dense:8b
   ```

3. **Start Ollama**:
   ```bash
   ollama serve
   ```

4. **Run the application**:
   ```bash
   cd retsinformation-app-v2
   ./start.sh
   ```

5. **Open your browser**:
   ```
   http://localhost:5021
   ```

## 🎯 Features

### Core Features
- **Search**: Find laws and bills by keywords
- **Filters**: Filter by type (laws/bills) and status (active/repealed)
- **Pagination**: Navigate through large result sets
- **Detail Views**: View complete law/bill information with metadata
- **Structure View**: Browse law chapters, sections, and paragraphs
- **Versions**: See historical versions of laws
- **Documents**: Access related documents for bills
- **Legislative Process**: Track bill progress through parliament

### Translation Features
- **UI Translation**: All interface elements in 4 languages
- **Content Translation**: Law and bill text translated on-the-fly
- **Smart Caching**: Translations cached for better performance
- **Language Persistence**: Your language choice is remembered
- **Translation Indicators**: Clear badges show translated content

## 🌍 Supported Languages

| Language | Code | Flag |
|----------|------|------|
| Danish (Dansk) | `da` | 🇩🇰 |
| English | `en` | 🇬🇧 |
| Italian (Italiano) | `it` | 🇮🇹 |
| French (Français) | `fr` | 🇫🇷 |

## 🏗️ Architecture

### Backend (Flask)
- **API Client**: Interfaces with Retsinformation API
- **Translation Service**: Integrates with Ollama for AI translation
- **Caching Layer**: In-memory cache for API responses and translations
- **RESTful Endpoints**: Clean API for frontend consumption

### Frontend (Vanilla JavaScript)
- **i18n Module**: Handles UI translations and language switching
- **Translation Manager**: Manages content translation with caching
- **Responsive Design**: Mobile-first CSS with Danish aesthetic
- **Progressive Enhancement**: Works without JavaScript (basic functionality)

### Translation Pipeline
```
Danish Legal Text → Ollama (Granite) → Target Language
                         ↓
                   Cache Storage
                         ↓
                   Display to User
```

## 📁 Project Structure

```
retsinformation-app-v2/
├── app.py                          # Flask application with Ollama integration
├── requirements.txt                # Python dependencies
├── start.sh                        # Startup script
├── static/
│   ├── css/
│   │   └── style.css              # Responsive styles with language selector
│   ├── js/
│   │   ├── i18n.js                # Internationalization module
│   │   ├── app.js                 # Main search page logic
│   │   ├── law-detail.js          # Law detail page with translation
│   │   └── bill-detail.js         # Bill detail page with translation
│   └── translations/
│       └── translations.json       # UI translations (EN, DA, IT, FR)
└── templates/
    ├── index.html                  # Search page with language selector
    ├── law_detail.html             # Law detail page
    ├── bill_detail.html            # Bill detail page
    ├── 404.html                    # Not found page
    └── 500.html                    # Error page
```

## 🔧 Configuration

### Ollama Settings

Edit `app.py` to customize Ollama configuration:

```python
OLLAMA_MODEL = "granite3.1-dense:8b"  # IBM Granite model
OLLAMA_HOST = "http://localhost:11434"  # Ollama server URL
```

### Translation Settings

Adjust translation quality in `app.py`:

```python
options={
    'temperature': 0.3,  # Lower = more consistent (0.0-1.0)
    'num_predict': 2000  # Max tokens for response
}
```

### Cache Duration

Modify cache settings in `app.py`:

```python
CACHE_DURATION = timedelta(minutes=5)  # API response cache
# Translation cache is persistent per session
```

## 🎨 Customization

### Adding New Languages

1. **Add translations** to `static/translations/translations.json`:
   ```json
   "es": {
     "app_title": "Sistema de Información Legal Danés",
     "search_button": "Buscar",
     ...
   }
   ```

2. **Update language selector** in templates:
   ```html
   <option value="es">🇪🇸 Español</option>
   ```

3. **Add language name** in `i18n.js`:
   ```javascript
   const names = {
     'es': 'Español',
     ...
   };
   ```

### Customizing Translation Prompts

Edit the translation prompt in `app.py` → `OllamaTranslator.translate_text()`:

```python
prompt = f"""You are a professional legal translator...
Customize this prompt for better results
"""
```

## 🔍 API Endpoints

### Frontend Endpoints
- `GET /` - Main search page
- `GET /law/<law_id>` - Law detail page
- `GET /bill/<bill_id>` - Bill detail page

### API Endpoints
- `GET /api/search` - Search laws and bills
- `GET /api/law/<law_id>` - Get law details
- `GET /api/law/<law_id>/structure` - Get law structure
- `GET /api/law/<law_id>/versions` - Get law versions
- `GET /api/bill/<bill_id>` - Get bill details
- `GET /api/bill/<bill_id>/documents` - Get bill documents
- `GET /api/bill/<bill_id>/actors` - Get bill actors
- `GET /api/bill/<bill_id>/process` - Get legislative process
- `POST /api/translate` - Translate text
- `POST /api/translate/structure` - Translate law structure
- `GET /api/translations` - Get UI translations

## 🐛 Troubleshooting

### Ollama Not Running
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Start Ollama
ollama serve
```

### Granite Model Not Found
```bash
# Pull the model
ollama pull granite3.1-dense:8b

# Verify installation
ollama list
```

### Translation Errors
- Check Ollama logs: `ollama logs`
- Verify model is loaded: `ollama ps`
- Try restarting Ollama: `ollama serve`

### Slow Translations
- Translations are cached after first use
- Granite model requires significant RAM (8GB+)
- Consider using a smaller model for testing

### Port Already in Use
```bash
# Change port in app.py
app.run(host='0.0.0.0', port=5022, debug=True)
```

## 📊 Performance

### Translation Speed
- **First translation**: 2-5 seconds (depending on text length)
- **Cached translations**: Instant
- **Concurrent translations**: Queued (one at a time)

### Memory Usage
- **Application**: ~50-100 MB
- **Ollama + Granite**: ~8-12 GB RAM
- **Cache**: Grows with usage (cleared on restart)

### Optimization Tips
1. Use caching effectively (already implemented)
2. Translate only visible content
3. Batch similar translations
4. Consider using a smaller Granite model for development

## 🔒 Security

- No API keys required (Ollama runs locally)
- All translations happen on your machine
- No data sent to external services
- CORS enabled for local development only

## 📝 License

This project is provided as-is for educational and research purposes.

## 🙏 Acknowledgments

- **Retsinformation API**: Danish legal document database
- **IBM Granite**: High-quality language model for translation
- **Ollama**: Local LLM runtime
- **Flask**: Python web framework

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Verify Ollama is running with Granite model
3. Check application logs for errors
4. Ensure Python dependencies are installed

## 🚀 Future Enhancements

- [ ] Add more languages (German, Spanish, etc.)
- [ ] Implement translation quality feedback
- [ ] Add export functionality (PDF with translations)
- [ ] Support for custom Ollama models
- [ ] Translation history and comparison
- [ ] Offline mode with pre-cached translations

---

**Version**: 2.0.0  
**Last Updated**: March 2026  
**Python**: 3.8+  
**Ollama**: Latest  
**Granite Model**: 3.1-dense:8b