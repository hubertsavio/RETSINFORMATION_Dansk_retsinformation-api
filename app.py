"""
Danish Retsinformation Web Application - Version 3.1 with Batch Translation
Integrates with Ollama (Granite) for efficient batch translation of legal documents
"""

from flask import Flask, render_template, jsonify, request
import requests
from functools import wraps
from datetime import datetime, timedelta
import time
import ollama
import json
import os

app = Flask(__name__)

# Configuration
API_BASE_URL = "https://retsinformation-api.dk/v1"
CACHE_DURATION = timedelta(minutes=5)
OLLAMA_MODEL = "granite3-dense:8b"  # IBM Granite 4 model for translation
OLLAMA_HOST = "http://localhost:11434"  # Default Ollama host

# Simple in-memory cache
cache = {}

def cache_response(duration=CACHE_DURATION):
    """Decorator to cache API responses"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Create cache key from function name and arguments
            cache_key = f"{func.__name__}:{str(args)}:{str(kwargs)}"
            
            # Check if cached response exists and is still valid
            if cache_key in cache:
                cached_data, timestamp = cache[cache_key]
                if datetime.now() - timestamp < duration:
                    return cached_data
            
            # Call function and cache result
            result = func(*args, **kwargs)
            cache[cache_key] = (result, datetime.now())
            return result
        return wrapper
    return decorator

class RetsinformationAPI:
    """Client for interacting with the Danish Retsinformation API"""
    
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'Accept': 'application/json',
            'User-Agent': 'RetsinformationWebApp/2.0'
        })
    
    @cache_response(duration=timedelta(minutes=10))
    def search_laws(self, query="", page=1, page_size=20, status=None):
        """Search for laws in the database"""
        try:
            params = {
                'page': page,
                'pageSize': page_size
            }
            
            if query:
                params['query'] = query
            
            if status:
                params['status'] = status
            
            response = self.session.get(
                f"{self.base_url}/lovgivning/",  # Added trailing slash
                params=params,
                timeout=10
            )
            response.raise_for_status()
            data = response.json()
            # Convert API response format to our expected format
            return {
                "results": data.get("data", []),
                "total": data.get("total", len(data.get("data", [])))
            }
        except requests.exceptions.RequestException as e:
            print(f"Error searching laws: {e}")
            return {"error": str(e), "results": [], "total": 0}
    
    @cache_response(duration=timedelta(minutes=10))
    def search_bills(self, query="", page=1, page_size=20):
        """Search for bills (lovforslag) in the database"""
        try:
            params = {
                'page': page,
                'pageSize': page_size
            }
            
            if query:
                params['query'] = query
            
            response = self.session.get(
                f"{self.base_url}/lovgivning/bills/",  # Correct endpoint
                params=params,
                timeout=10
            )
            response.raise_for_status()
            data = response.json()
            # Convert API response format to our expected format
            return {
                "results": data.get("data", []),
                "total": data.get("total", len(data.get("data", [])))
            }
        except requests.exceptions.RequestException as e:
            print(f"Error searching bills: {e}")
            return {"error": str(e), "results": [], "total": 0}
    
    @cache_response(duration=timedelta(minutes=15))
    def get_law_details(self, law_id):
        """Get detailed information about a specific law"""
        try:
            response = self.session.get(
                f"{self.base_url}/lovgivning/{law_id}",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error getting law details: {e}")
            return {"error": str(e)}
    
    @cache_response(duration=timedelta(minutes=15))
    def get_bill_details(self, bill_id):
        """Get detailed information about a specific bill"""
        try:
            response = self.session.get(
                f"{self.base_url}/lovgivning/bills/{bill_id}",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error getting bill details: {e}")
            return {"error": str(e)}
    
    @cache_response(duration=timedelta(minutes=15))
    def get_law_structure(self, law_id):
        """Get the structure (chapters, sections, paragraphs) of a law"""
        try:
            response = self.session.get(
                f"{self.base_url}/lovgivning/{law_id}/struktur",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error getting law structure: {e}")
            return {"error": str(e)}
    
    @cache_response(duration=timedelta(minutes=15))
    def get_law_versions(self, law_id):
        """Get all versions of a law"""
        try:
            response = self.session.get(
                f"{self.base_url}/lovgivning/{law_id}/versioner",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error getting law versions: {e}")
            return {"error": str(e)}
    
    @cache_response(duration=timedelta(minutes=15))
    def get_bill_documents(self, bill_id):
        """Get documents associated with a bill"""
        try:
            response = self.session.get(
                f"{self.base_url}/lovgivning/bills/{bill_id}/documents",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error getting bill documents: {e}")
            return {"error": str(e)}
    
    @cache_response(duration=timedelta(minutes=15))
    def get_bill_actors(self, bill_id):
        """Get actors (politicians, ministries) involved with a bill"""
        try:
            response = self.session.get(
                f"{self.base_url}/lovgivning/bills/{bill_id}/actors",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error getting bill actors: {e}")
            return {"error": str(e)}
    
    @cache_response(duration=timedelta(minutes=15))
    def get_bill_process(self, bill_id):
        """Get the legislative process steps for a bill"""
        try:
            response = self.session.get(
                f"{self.base_url}/lovgivning/bills/{bill_id}/process",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error getting bill process: {e}")
            return {"error": str(e)}

class OllamaTranslator:
    """Translator using local Ollama with IBM Granite model"""
    
    def __init__(self, model=OLLAMA_MODEL, host=OLLAMA_HOST):
        self.model = model
        self.host = host
        self.translation_cache = {}
    
    def translate_text(self, text, source_lang="da", target_lang="en"):
        """Translate text using Ollama Granite model"""
        if not text or not text.strip():
            return text
        
        # Check cache first
        cache_key = f"{text[:100]}:{source_lang}:{target_lang}"
        if cache_key in self.translation_cache:
            return self.translation_cache[cache_key]
        
        # Language names for better prompting
        lang_names = {
            "da": "Danish",
            "en": "English",
            "it": "Italian",
            "fr": "French"
        }
        
        source_name = lang_names.get(source_lang, source_lang)
        target_name = lang_names.get(target_lang, target_lang)
        
        # Create translation prompt
        prompt = f"""You are a professional legal translator. Translate the following {source_name} legal text to {target_name}. 
Maintain the formal legal tone and preserve all legal terminology accurately.
Only provide the translation, no explanations or additional text.

Text to translate:
{text}

Translation:"""
        
        try:
            # Call Ollama API
            response = ollama.chat(
                model=self.model,
                messages=[{
                    'role': 'user',
                    'content': prompt
                }],
                options={
                    'temperature': 0.3,  # Lower temperature for more consistent translations
                    'num_predict': 2000  # Max tokens for response
                }
            )
            
            translated_text = response['message']['content'].strip()
            
            # Cache the translation
            self.translation_cache[cache_key] = translated_text
            
            return translated_text
            
        except Exception as e:
            print(f"Translation error: {e}")
            return f"[Translation Error: {str(e)}]"
    
    def translate_structure(self, structure, target_lang="en"):
        """Translate law structure (chapters, sections, paragraphs)"""
        if not structure or "error" in structure:
            return structure
        
        translated = structure.copy()
        
        # Translate chapters
        if "kapitler" in translated:
            for chapter in translated["kapitler"]:
                if "titel" in chapter:
                    chapter["titel"] = self.translate_text(
                        chapter["titel"], 
                        "da", 
                        target_lang
                    )
                
                # Translate sections within chapters
                if "afsnit" in chapter:
                    for section in chapter["afsnit"]:
                        if "titel" in section:
                            section["titel"] = self.translate_text(
                                section["titel"],
                                "da",
                                target_lang
                            )
                        
                        # Translate paragraphs
                        if "paragraffer" in section:
                            for para in section["paragraffer"]:
                                if "tekst" in para:
                                    para["tekst"] = self.translate_text(
                                        para["tekst"],
                                        "da",
                                        target_lang
                                    )
        
        return translated

# Initialize API client and translator
api_client = RetsinformationAPI(API_BASE_URL)
translator = OllamaTranslator()

# Routes
@app.route('/')
def index():
    """Main page"""
    return render_template('index.html')

@app.route('/law/<law_id>')
def law_detail(law_id):
    """Law detail page"""
    return render_template('law_detail.html', law_id=law_id)

@app.route('/bill/<bill_id>')
def bill_detail(bill_id):
    """Bill detail page"""
    return render_template('bill_detail.html', bill_id=bill_id)

# API Endpoints
@app.route('/api/search')
def api_search():
    """Search for laws and bills"""
    query = request.args.get('query', '')
    doc_type = request.args.get('type', 'all')
    status = request.args.get('status', None)
    page = int(request.args.get('page', 1))
    page_size = int(request.args.get('pageSize', 20))
    
    results = []
    total = 0
    
    if doc_type in ['all', 'laws']:
        laws = api_client.search_laws(query, page, page_size, status)
        if 'results' in laws:
            results.extend(laws['results'])
            total += laws.get('total', 0)
    
    if doc_type in ['all', 'bills']:
        bills = api_client.search_bills(query, page, page_size)
        if 'results' in bills:
            results.extend(bills['results'])
            total += bills.get('total', 0)
    
    return jsonify({
        'results': results,
        'total': total,
        'page': page,
        'pageSize': page_size
    })

@app.route('/api/law/<law_id>')
def api_law_details(law_id):
    """Get law details"""
    return jsonify(api_client.get_law_details(law_id))

@app.route('/api/law/<law_id>/structure')
def api_law_structure(law_id):
    """Get law structure"""
    return jsonify(api_client.get_law_structure(law_id))

@app.route('/api/law/<law_id>/versions')
def api_law_versions(law_id):
    """Get law versions"""
    return jsonify(api_client.get_law_versions(law_id))

@app.route('/api/bill/<bill_id>')
def api_bill_details(bill_id):
    """Get bill details"""
    return jsonify(api_client.get_bill_details(bill_id))

@app.route('/api/bill/<bill_id>/documents')
def api_bill_documents(bill_id):
    """Get bill documents"""
    return jsonify(api_client.get_bill_documents(bill_id))

@app.route('/api/bill/<bill_id>/actors')
def api_bill_actors(bill_id):
    """Get bill actors"""
    return jsonify(api_client.get_bill_actors(bill_id))

@app.route('/api/bill/<bill_id>/process')
def api_bill_process(bill_id):
    """Get bill legislative process"""
    return jsonify(api_client.get_bill_process(bill_id))

@app.route('/api/translate', methods=['POST'])
def api_translate():
    """Translate text using Ollama"""
    data = request.get_json()
    text = data.get('text', '')
    target_lang = data.get('targetLang', 'en')
    source_lang = data.get('sourceLang', 'da')
    
    if not text:
        return jsonify({'error': 'No text provided'}), 400
    
    try:
        translated = translator.translate_text(text, source_lang, target_lang)
        return jsonify({
            'original': text,
            'translated': translated,
            'sourceLang': source_lang,
            'targetLang': target_lang
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/translate/batch', methods=['POST'])
def api_translate_batch():
    """Batch translate multiple texts using Ollama"""
    data = request.get_json()
    texts = data.get('texts', [])
    target_lang = data.get('targetLang', 'en')
    source_lang = data.get('sourceLang', 'da')
    
    if not texts:
        return jsonify({'error': 'No texts provided'}), 400
    
    try:
        translations = []
        for text in texts:
            if text and text.strip():
                translated = translator.translate_text(text, source_lang, target_lang)
                translations.append({
                    'original': text,
                    'translated': translated
                })
            else:
                translations.append({
                    'original': text,
                    'translated': text
                })
        
        return jsonify({
            'translations': translations,
            'sourceLang': source_lang,
            'targetLang': target_lang
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/translate/structure', methods=['POST'])
def api_translate_structure():
    """Translate law structure using Ollama"""
    data = request.get_json()
    structure = data.get('structure', {})
    target_lang = data.get('targetLang', 'en')
    
    if not structure:
        return jsonify({'error': 'No structure provided'}), 400
    
    try:
        translated = translator.translate_structure(structure, target_lang)
        return jsonify(translated)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/translations')
def api_translations():
    """Get all UI translations"""
    translations_path = os.path.join(app.static_folder, 'translations', 'translations.json')
    try:
        with open(translations_path, 'r', encoding='utf-8') as f:
            translations = json.load(f)
        return jsonify(translations)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return render_template('404.html'), 404

@app.errorhandler(500)
def internal_error(error):
    return render_template('500.html'), 500

if __name__ == '__main__':
    print("=" * 60)
    print("Danish Retsinformation Web Application V3.1 - Starting...")
    print("=" * 60)
    print(f"Server: http://localhost:5023")
    print(f"API Base: {API_BASE_URL}")
    print(f"Ollama Model: {OLLAMA_MODEL}")
    print(f"Ollama Host: {OLLAMA_HOST}")
    print("=" * 60)
    print("\nMake sure Ollama is running with the Granite model:")
    print(f"  ollama pull {OLLAMA_MODEL}")
    print(f"  ollama serve")
    print("=" * 60)
    print("\nNew in V3.1:")
    print("  - Batch translation endpoint for efficient title translation")
    print("  - Automatic translation of all document titles on language change")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5023, debug=True)

# Made with Bob
