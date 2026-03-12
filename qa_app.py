"""
Retsinformation Q&A Web Application
Simple interface to ask questions about Danish laws
"""
from flask import Flask, render_template, request, jsonify
import os
import sys

# Add src directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))
from retsinformation_client import RetsinformationClient

app = Flask(__name__)
app.config['SECRET_KEY'] = 'dev-secret-key-change-in-production'

# Initialize API client
client = RetsinformationClient()


@app.route('/')
def index():
    """Main Q&A page"""
    return render_template('qa_interface.html')


@app.route('/api/ask', methods=['POST'])
def ask_question():
    """Process a question about a law"""
    data = request.get_json()
    question = data.get('question', '').strip()
    
    if not question:
        return jsonify({'error': 'Please enter a question'}), 400
    
    # Parse the question to extract law information
    response = process_question(question)
    
    return jsonify(response)


def process_question(question):
    """
    Process user question and return relevant law information
    """
    question_lower = question.lower()
    
    # Try to extract year and number from question
    import re
    
    # Look for patterns like "lov 616 af 2024", "LOV nr 616/2024", etc.
    patterns = [
        r'lov\s+(?:nr\s+)?(\d+)\s+af\s+(\d{4})',  # lov 616 af 2024
        r'lov\s+(\d+)/(\d{4})',                    # lov 616/2024
        r'(\d{4})/(\d+)',                          # 2024/616
        r'lovnummer\s+(\d+)\s+fra\s+(\d{4})',     # lovnummer 616 fra 2024
    ]
    
    year = None
    number = None
    
    for pattern in patterns:
        match = re.search(pattern, question_lower)
        if match:
            if 'af' in pattern or 'fra' in pattern:
                number = int(match.group(1))
                year = int(match.group(2))
            else:
                year = int(match.group(1))
                number = int(match.group(2))
            break
    
    # If no specific law found, try to search
    if not year or not number:
        # Extract keywords for search
        keywords = extract_keywords(question)
        if keywords:
            search_results = client.search_laws(keywords, limit=5)
            if search_results:
                return {
                    'type': 'search_results',
                    'question': question,
                    'results': search_results,
                    'message': f'Jeg fandt {len(search_results)} love relateret til "{keywords}"'
                }
        
        return {
            'type': 'no_results',
            'question': question,
            'message': 'Jeg kunne ikke finde en specifik lov. Prøv at angive lovnummer og år (f.eks. "Hvad siger lov 616 af 2024?")'
        }
    
    # Get the specific law
    law = client.get_law(year, number)
    
    if not law:
        return {
            'type': 'not_found',
            'question': question,
            'message': f'Jeg kunne ikke finde LOV nr {number} af {year}'
        }
    
    # Determine what information to return based on question
    response = {
        'type': 'law_info',
        'question': question,
        'law': law
    }
    
    # Check if user wants specific information
    if any(word in question_lower for word in ['hvad handler', 'hvad er', 'fortæl om', 'beskriv']):
        response['focus'] = 'overview'
    elif any(word in question_lower for word in ['ændring', 'ændret', 'historik']):
        amendments = client.get_law_amendments(year, number)
        response['amendments'] = amendments
        response['focus'] = 'amendments'
    elif any(word in question_lower for word in ['tekst', 'indhold', 'paragraf']):
        markdown = client.get_law_markdown(year, number, paragraphs="1-3")
        response['markdown'] = markdown
        response['focus'] = 'content'
    else:
        response['focus'] = 'overview'
    
    return response


def extract_keywords(question):
    """Extract search keywords from question"""
    # Remove common question words
    stop_words = ['hvad', 'er', 'om', 'den', 'det', 'en', 'et', 'i', 'på', 'af', 'til', 'for', 
                  'med', 'kan', 'jeg', 'du', 'mig', 'dig', 'sig', 'os', 'dem', 'der', 'som',
                  'siger', 'handler', 'fortæl', 'beskriv', 'find', 'søg', 'lov', 'loven']
    
    words = question.lower().split()
    keywords = [w for w in words if w not in stop_words and len(w) > 2]
    
    return ' '.join(keywords[:3]) if keywords else None


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'error': 'Internal server error'}), 500


if __name__ == '__main__':
    print("\n" + "="*60)
    print("🏛️  Retsinformation Q&A Interface")
    print("="*60)
    print("\nStarting server on http://localhost:5001")
    print("Open your browser and ask questions about Danish laws!")
    print("\nPress CTRL+C to stop the server")
    print("="*60 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5001)

# Made with Bob
