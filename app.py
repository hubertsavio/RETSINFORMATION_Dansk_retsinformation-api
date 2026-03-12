"""
Retsinformation Demo Web Application
A Flask-based web interface for the Retsinformation API
"""
from flask import Flask, render_template, request, jsonify, send_file
import os
import sys
from datetime import datetime

# Add src directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))
from retsinformation_client import RetsinformationClient

app = Flask(__name__)
app.config['SECRET_KEY'] = 'dev-secret-key-change-in-production'

# Initialize API client
client = RetsinformationClient()


@app.route('/')
def index():
    """Main page"""
    return render_template('index.html')


@app.route('/api/search', methods=['GET'])
def search_laws():
    """Search for laws"""
    search_term = request.args.get('q', '')
    limit = request.args.get('limit', 10, type=int)
    
    if not search_term:
        return jsonify({'error': 'Search term is required'}), 400
    
    results = client.search_laws(search_term, limit)
    
    if results is None:
        return jsonify({'error': 'Failed to search laws'}), 500
    
    return jsonify(results)


@app.route('/api/law/<int:year>/<int:number>', methods=['GET'])
def get_law(year, number):
    """Get a specific law"""
    law = client.get_law(year, number)
    
    if law is None:
        return jsonify({'error': 'Law not found'}), 404
    
    return jsonify(law)


@app.route('/api/law/<int:year>/<int:number>/amendments', methods=['GET'])
def get_amendments(year, number):
    """Get amendments for a law"""
    amendments = client.get_law_amendments(year, number)
    
    if amendments is None:
        return jsonify({'error': 'Failed to fetch amendments'}), 500
    
    return jsonify(amendments)


@app.route('/api/law/<int:year>/<int:number>/version', methods=['GET'])
def get_law_version(year, number):
    """Get law version at specific date"""
    date = request.args.get('date')
    
    if not date:
        return jsonify({'error': 'Date parameter is required (format: YYYY-MM-DD)'}), 400
    
    # Validate date format
    try:
        datetime.strptime(date, '%Y-%m-%d')
    except ValueError:
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
    
    version = client.get_law_version_at_date(year, number, date)
    
    if version is None:
        return jsonify({'error': 'Version not found'}), 404
    
    return jsonify(version)


@app.route('/api/law/<int:year>/<int:number>/markdown', methods=['GET'])
def get_law_markdown(year, number):
    """Get law in markdown format"""
    exclude = request.args.get('exclude', '').split(',') if request.args.get('exclude') else None
    paragraphs = request.args.get('paragraphs')
    
    markdown = client.get_law_markdown(year, number, exclude, paragraphs)
    
    if markdown is None:
        return jsonify({'error': 'Failed to fetch markdown'}), 500
    
    return jsonify({'markdown': markdown})


@app.route('/api/law/<int:year>/<int:number>/pdf', methods=['GET'])
def download_law_pdf(year, number):
    """Download law as PDF"""
    exclude = request.args.get('exclude', '').split(',') if request.args.get('exclude') else None
    paragraphs = request.args.get('paragraphs')
    
    # Create temporary file path
    pdf_path = f'/tmp/law_{year}_{number}.pdf'
    
    success = client.download_law_pdf(year, number, pdf_path, exclude, paragraphs)
    
    if not success:
        return jsonify({'error': 'Failed to generate PDF'}), 500
    
    return send_file(pdf_path, as_attachment=True, download_name=f'lov_{year}_{number}.pdf')


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'error': 'Internal server error'}), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

# Made with Bob
