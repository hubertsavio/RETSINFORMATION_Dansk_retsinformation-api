"""
Danish Retsinformation API Web Application
==========================================
A Flask-based web application for searching and viewing Danish laws and legislative bills.
Integrates with the Retsinformation API (https://retsinformation-api.dk).

Features:
- Search Danish laws and bills
- View detailed law information with structure
- Browse legislative history and timeline
- Filter by status, ministry, and date
- Pagination support
- Caching for optimized API usage
"""

from flask import Flask, render_template, request, jsonify
import requests
from datetime import datetime, timedelta
from functools import wraps
import time

app = Flask(__name__)
app.config['JSON_AS_ASCII'] = False  # Support Danish characters in JSON

# API Configuration
API_BASE_URL = "https://retsinformation-api.dk/v1"

# Simple in-memory cache with TTL
cache = {}
CACHE_TTL = 300  # 5 minutes


def cached(ttl=CACHE_TTL):
    """
    Decorator for caching API responses.
    Reduces API calls and improves performance.
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Create cache key from function name and arguments
            cache_key = f"{func.__name__}:{str(args)}:{str(kwargs)}"
            
            # Check if cached and not expired
            if cache_key in cache:
                cached_data, timestamp = cache[cache_key]
                if time.time() - timestamp < ttl:
                    return cached_data
            
            # Call function and cache result
            result = func(*args, **kwargs)
            cache[cache_key] = (result, time.time())
            return result
        return wrapper
    return decorator


class RetsinformationAPI:
    """
    Client for interacting with the Danish Retsinformation API.
    Handles all API requests with proper error handling.
    """
    
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'Accept': 'application/json',
            'User-Agent': 'RetsinformationWebApp/1.0'
        })
    
    def _make_request(self, endpoint, params=None):
        """
        Make HTTP request to API with error handling.
        
        Args:
            endpoint: API endpoint path
            params: Query parameters
            
        Returns:
            dict: JSON response or error dict
        """
        try:
            url = f"{self.base_url}{endpoint}"
            response = self.session.get(url, params=params, timeout=10)
            response.raise_for_status()
            return {'success': True, 'data': response.json()}
        except requests.exceptions.Timeout:
            return {'success': False, 'error': 'Request timeout - API took too long to respond'}
        except requests.exceptions.ConnectionError:
            return {'success': False, 'error': 'Connection error - Could not reach API'}
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 404:
                return {'success': False, 'error': 'Resource not found'}
            elif e.response.status_code == 422:
                return {'success': False, 'error': 'Invalid parameters'}
            else:
                return {'success': False, 'error': f'HTTP error: {e.response.status_code}'}
        except Exception as e:
            return {'success': False, 'error': f'Unexpected error: {str(e)}'}
    
    @cached(ttl=600)  # Cache for 10 minutes
    def search_laws(self, search=None, skip=0, limit=20, ressort=None,
                    historical=None, document_type=None):
        """
        Search for Danish laws (law documents from retsinformation.dk).
        
        Args:
            search: Search term for title
            skip: Number of results to skip (pagination)
            limit: Maximum results to return
            ressort: Filter by ministry
            historical: Filter by historical status
            document_type: Filter by document type
            
        Returns:
            dict: API response with laws data
        """
        params = {'skip': skip, 'limit': limit}
        if search:
            params['search'] = search
        if ressort:
            params['ressort'] = ressort
        if historical is not None:
            params['historical'] = historical
        if document_type:
            params['document_type'] = document_type
            
        return self._make_request('/lovgivning/', params)
    
    @cached(ttl=600)
    def get_law_by_number(self, year, number, include=None):
        """
        Get specific law by year and number.
        
        Args:
            year: Law year
            number: Law number
            include: Optional includes (case, actors, timeline)
            
        Returns:
            dict: API response with law details
        """
        params = {}
        if include:
            params['include'] = include
        return self._make_request(f'/lovgivning/{year}/{number}', params)
    
    @cached(ttl=600)
    def get_law_versions(self, year, number):
        """Get all versions of a law."""
        return self._make_request(f'/lovgivning/{year}/{number}/versions')
    
    @cached(ttl=600)
    def get_law_amendments(self, year, number):
        """Get amendments for a law."""
        return self._make_request(f'/lovgivning/{year}/{number}/amendments')
    
    @cached(ttl=600)
    def search_bills(self, search=None, skip=0, limit=20, status=None, 
                     periode_id=None, enacted=None, ressort=None):
        """
        Search for legislative bills (Lovforslag).
        
        Args:
            search: Search term for title
            skip: Number of results to skip
            limit: Maximum results to return
            status: Filter by status (Vedtaget, Forkastet, etc.)
            periode_id: Filter by parliamentary period
            enacted: Filter by enacted status
            ressort: Filter by ministry
            
        Returns:
            dict: API response with bills data
        """
        params = {'skip': skip, 'limit': limit}
        if search:
            params['search'] = search
        if status:
            params['status'] = status
        if periode_id:
            params['periode_id'] = periode_id
        if enacted is not None:
            params['enacted'] = enacted
        if ressort:
            params['ressort'] = ressort
            
        return self._make_request('/lovgivning/bills/', params)
    
    @cached(ttl=600)
    def get_bill_by_number(self, number, periode_id=None):
        """
        Get specific bill by number (e.g., 'L-123' or 'L 123').
        
        Args:
            number: Bill number
            periode_id: Optional parliamentary period ID
            
        Returns:
            dict: API response with bill details
        """
        params = {}
        if periode_id:
            params['periode_id'] = periode_id
        # Convert space to dash for URL-friendly format
        number = number.replace(' ', '-')
        return self._make_request(f'/lovgivning/bills/{number}', params)
    
    @cached(ttl=600)
    def get_bill_steps(self, number):
        """Get legislative process steps for a bill."""
        number = number.replace(' ', '-')
        return self._make_request(f'/lovgivning/bills/{number}/steps')
    
    @cached(ttl=600)
    def get_bill_documents(self, number, skip=0, limit=100, document_type=None):
        """Get documents related to a bill."""
        number = number.replace(' ', '-')
        params = {'skip': skip, 'limit': limit}
        if document_type:
            params['document_type'] = document_type
        return self._make_request(f'/lovgivning/bills/{number}/documents', params)
    
    @cached(ttl=600)
    def get_bill_actors(self, number):
        """Get actors involved in a bill."""
        number = number.replace(' ', '-')
        return self._make_request(f'/lovgivning/bills/{number}/actors')
    
    @cached(ttl=3600)  # Cache periods for 1 hour
    def get_periods(self):
        """Get all parliamentary periods."""
        return self._make_request('/lovgivning/perioder/')


# Initialize API client
api = RetsinformationAPI(API_BASE_URL)


# Routes
@app.route('/')
def index():
    """Main page with search interface."""
    return render_template('index.html')


@app.route('/api/search/laws')
def api_search_laws():
    """
    API endpoint for searching laws.
    Query parameters: search, skip, limit, ressort, historical, document_type
    """
    search = request.args.get('search', '')
    skip = int(request.args.get('skip', 0))
    limit = int(request.args.get('limit', 20))
    ressort = request.args.get('ressort')
    historical = request.args.get('historical')
    document_type = request.args.get('document_type')
    
    # Convert historical string to boolean if provided
    if historical is not None:
        historical = historical.lower() == 'true'
    
    result = api.search_laws(
        search=search if search else None,
        skip=skip,
        limit=limit,
        ressort=ressort,
        historical=historical,
        document_type=document_type
    )
    
    return jsonify(result)


@app.route('/api/search/bills')
def api_search_bills():
    """
    API endpoint for searching bills.
    Query parameters: search, skip, limit, status, periode_id, enacted, ressort
    """
    search = request.args.get('search', '')
    skip = int(request.args.get('skip', 0))
    limit = int(request.args.get('limit', 20))
    status = request.args.get('status')
    periode_id = request.args.get('periode_id')
    enacted = request.args.get('enacted')
    ressort = request.args.get('ressort')
    
    # Convert enacted string to boolean if provided
    if enacted is not None:
        enacted = enacted.lower() == 'true'
    
    # Convert periode_id to int if provided
    if periode_id:
        try:
            periode_id = int(periode_id)
        except ValueError:
            periode_id = None
    
    result = api.search_bills(
        search=search if search else None,
        skip=skip,
        limit=limit,
        status=status,
        periode_id=periode_id,
        enacted=enacted,
        ressort=ressort
    )
    
    return jsonify(result)


@app.route('/api/law/<int:year>/<int:number>')
def api_get_law(year, number):
    """
    API endpoint for getting specific law details.
    Query parameters: include (comma-separated: case, actors, timeline)
    """
    include = request.args.get('include')
    result = api.get_law_by_number(year, number, include)
    return jsonify(result)


@app.route('/api/law/<int:year>/<int:number>/versions')
def api_get_law_versions(year, number):
    """API endpoint for getting law versions."""
    result = api.get_law_versions(year, number)
    return jsonify(result)


@app.route('/api/law/<int:year>/<int:number>/amendments')
def api_get_law_amendments(year, number):
    """API endpoint for getting law amendments."""
    result = api.get_law_amendments(year, number)
    return jsonify(result)


@app.route('/api/bill/<path:number>')
def api_get_bill(number):
    """
    API endpoint for getting specific bill details.
    Query parameters: periode_id
    """
    periode_id = request.args.get('periode_id')
    if periode_id:
        try:
            periode_id = int(periode_id)
        except ValueError:
            periode_id = None
    
    result = api.get_bill_by_number(number, periode_id)
    return jsonify(result)


@app.route('/api/bill/<path:number>/steps')
def api_get_bill_steps(number):
    """API endpoint for getting bill legislative steps."""
    result = api.get_bill_steps(number)
    return jsonify(result)


@app.route('/api/bill/<path:number>/documents')
def api_get_bill_documents(number):
    """
    API endpoint for getting bill documents.
    Query parameters: skip, limit, document_type
    """
    skip = int(request.args.get('skip', 0))
    limit = int(request.args.get('limit', 100))
    document_type = request.args.get('document_type')
    
    result = api.get_bill_documents(number, skip, limit, document_type)
    return jsonify(result)


@app.route('/api/bill/<path:number>/actors')
def api_get_bill_actors(number):
    """API endpoint for getting bill actors."""
    result = api.get_bill_actors(number)
    return jsonify(result)


@app.route('/api/periods')
def api_get_periods():
    """API endpoint for getting parliamentary periods."""
    result = api.get_periods()
    return jsonify(result)


@app.route('/law/<int:year>/<int:number>')
def view_law(year, number):
    """Page for viewing specific law details."""
    return render_template('law_detail.html', year=year, number=number)


@app.route('/bill/<path:number>')
def view_bill(number):
    """Page for viewing specific bill details."""
    return render_template('bill_detail.html', number=number)


@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors."""
    return render_template('404.html'), 404


@app.errorhandler(500)
def server_error(e):
    """Handle 500 errors."""
    return render_template('500.html'), 500


if __name__ == '__main__':
    # Run on port 5021 as specified
    app.run(host='0.0.0.0', port=5021, debug=True)

# Made with Bob
