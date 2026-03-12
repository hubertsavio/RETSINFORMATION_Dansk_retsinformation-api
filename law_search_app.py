"""
Law Search Application
Simple Flask server for searching Danish legal information
Automatically finds available port in range 5020-5100
"""
from flask import Flask, render_template, request, jsonify
import os
import sys
import socket

# Add src directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))
from retsinformation_client import RetsinformationClient

app = Flask(__name__)
app.config['SECRET_KEY'] = 'dev-secret-key-change-in-production'

# Initialize API client
client = RetsinformationClient()


def find_free_port(start_port=5020, end_port=5100):
    """Find the first available port in the specified range"""
    for port in range(start_port, end_port + 1):
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(1)
            result = sock.connect_ex(('localhost', port))
            sock.close()
            if result != 0:  # Port is free
                return port
        except:
            continue
    return None


@app.route('/')
def index():
    """Main search page"""
    return render_template('law_search.html')


@app.route('/api/search', methods=['POST'])
def search():
    """Search for laws"""
    try:
        data = request.get_json()
        query = data.get('query', '').strip()
        limit = data.get('limit', 10)
        
        if not query:
            return jsonify({
                'success': False,
                'error': 'Søgeord er påkrævet'
            }), 400
        
        # Search for laws
        results = client.search_laws(query, limit=limit)
        
        if results is None:
            return jsonify({
                'success': False,
                'error': 'Kunne ikke søge i lovdatabasen. Prøv igen senere.'
            }), 500
        
        return jsonify({
            'success': True,
            'query': query,
            'count': len(results),
            'results': results
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Serverfejl: {str(e)}'
        }), 500


@app.route('/api/law/<int:year>/<int:number>', methods=['GET'])
def get_law_details(year, number):
    """Get detailed information about a specific law"""
    try:
        law = client.get_law(year, number)
        
        if law is None:
            return jsonify({
                'success': False,
                'error': f'Kunne ikke finde LOV nr {number} af {year}'
            }), 404
        
        # Get additional information
        amendments = client.get_law_amendments(year, number)
        markdown = client.get_law_markdown(year, number, paragraphs="1-3")
        
        return jsonify({
            'success': True,
            'law': law,
            'amendments_count': len(amendments) if amendments else 0,
            'has_text': markdown is not None,
            'text_preview': markdown[:500] if markdown else None
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Serverfejl: {str(e)}'
        }), 500


@app.route('/api/law/<int:year>/<int:number>/text', methods=['GET'])
def get_law_text(year, number):
    """Get the full text of a law"""
    try:
        paragraphs = request.args.get('paragraphs', None)
        markdown = client.get_law_markdown(year, number, paragraphs=paragraphs)
        
        if markdown is None:
            return jsonify({
                'success': False,
                'error': 'Kunne ikke hente lovtekst'
            }), 500
        
        return jsonify({
            'success': True,
            'text': markdown
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Serverfejl: {str(e)}'
        }), 500


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'success': False, 'error': 'Endpoint ikke fundet'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'success': False, 'error': 'Intern serverfejl'}), 500


if __name__ == '__main__':
    # Find available port
    port = find_free_port(5020, 5100)
    
    if port is None:
        print("\n❌ Fejl: Ingen ledige porte fundet i området 5020-5100")
        print("Luk nogle applikationer og prøv igen.\n")
        sys.exit(1)
    
    print("\n" + "="*70)
    print("🔍 Law Search Application - Dansk Lovgivning")
    print("="*70)
    print(f"\n✅ Server starter på port: {port}")
    print(f"\n🌐 Åbn din browser på: http://localhost:{port}")
    print("\n📝 Søg efter danske love ved navn eller emne")
    print("\n⌨️  Tryk CTRL+C for at stoppe serveren")
    print("="*70 + "\n")
    
    try:
        app.run(debug=True, host='0.0.0.0', port=port, use_reloader=False)
    except KeyboardInterrupt:
        print("\n\n👋 Server stoppet. Farvel!\n")
        sys.exit(0)

# Made with Bob
