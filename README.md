# Danish Retsinformation Web Application

A modern web application for searching and viewing Danish laws and legislative bills using the [Retsinformation API](https://retsinformation-api.dk).

## Features

- 🔍 **Search Functionality**: Search for Danish laws and legislative bills with advanced filters
- 📄 **Detailed Views**: View comprehensive information about laws including structure, versions, and amendments
- 📋 **Legislative Process**: Track bills through the parliamentary process with timeline visualization
- 🎨 **Modern UI**: Clean, responsive design with Danish aesthetic
- ⚡ **Performance**: Built-in caching for optimized API usage
- 🌐 **Danish Language**: Full support for Danish characters and formatting
- 📱 **Responsive**: Works seamlessly on desktop, tablet, and mobile devices

## Technology Stack

- **Backend**: Flask (Python web framework)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **API**: Retsinformation API (authentication-free)
- **Caching**: In-memory cache with TTL

## Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Setup

1. **Navigate to the project directory**:
   ```bash
   cd retsinformation-app
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**:
   ```bash
   python app.py
   ```

4. **Access the application**:
   Open your browser and navigate to `http://localhost:5021`

## Usage

### Search for Laws

1. Navigate to the home page
2. Select the "Love" (Laws) tab
3. Enter search terms or use filters:
   - **Ministerium**: Filter by ministry
   - **Historisk**: Filter by historical status
   - **Dokumenttype**: Filter by document type
4. Click "Søg" (Search) to view results
5. Click on any result to view detailed information

### Search for Bills (Lovforslag)

1. Navigate to the home page
2. Select the "Lovforslag" (Bills) tab
3. Enter search terms or use filters:
   - **Status**: Filter by status (Vedtaget, Forkastet, etc.)
   - **Vedtaget som lov**: Filter by enacted status
   - **Ministerium**: Filter by ministry
4. Click "Søg" (Search) to view results
5. Click on any result to view detailed information

### View Law Details

Law detail pages include:
- **Oversigt**: Basic information, dates, and identification
- **Struktur**: Full law structure with chapters and paragraphs
- **Versioner**: All versions of the law
- **Ændringer**: Amendments to the law
- **Historie**: Legislative timeline (if available)

### View Bill Details

Bill detail pages include:
- **Oversigt**: Basic information and summary
- **Behandling**: Legislative process steps
- **Dokumenter**: Related documents with download links
- **Aktører**: Involved actors (politicians, committees, ministries)
- **Tekst**: Full text content from the parliamentary case

## API Endpoints

The application provides the following API endpoints:

### Laws
- `GET /api/search/laws` - Search for laws
- `GET /api/law/<year>/<number>` - Get specific law
- `GET /api/law/<year>/<number>/versions` - Get law versions
- `GET /api/law/<year>/<number>/amendments` - Get law amendments

### Bills
- `GET /api/search/bills` - Search for bills
- `GET /api/bill/<number>` - Get specific bill
- `GET /api/bill/<number>/steps` - Get legislative steps
- `GET /api/bill/<number>/documents` - Get bill documents
- `GET /api/bill/<number>/actors` - Get bill actors
- `GET /api/bill/<number>/text` - Get bill text content

### Other
- `GET /api/periods` - Get parliamentary periods

## Project Structure

```
retsinformation-app/
├── app.py                      # Main Flask application
├── requirements.txt            # Python dependencies
├── README.md                   # This file
├── static/
│   ├── css/
│   │   └── style.css          # Application styles
│   └── js/
│       ├── app.js             # Main search functionality
│       ├── law-detail.js      # Law detail page logic
│       └── bill-detail.js     # Bill detail page logic
└── templates/
    ├── index.html             # Home page with search
    ├── law_detail.html        # Law detail page
    ├── bill_detail.html       # Bill detail page
    ├── 404.html               # 404 error page
    └── 500.html               # 500 error page
```

## Key Features Explained

### Caching System

The application implements an in-memory cache with TTL (Time To Live) to optimize API usage:
- Search results: 10 minutes
- Detail pages: 10 minutes
- Parliamentary periods: 1 hour

This reduces API calls and improves response times for frequently accessed data.

### Error Handling

Comprehensive error handling includes:
- Network errors (connection timeout, connection refused)
- HTTP errors (404, 422, 500)
- Invalid parameters
- User-friendly error messages in Danish

### Danish Character Support

The application properly handles Danish characters (æ, ø, å) in:
- Search queries
- Display text
- URL encoding
- JSON responses

### Responsive Design

The UI adapts to different screen sizes:
- Desktop: Full layout with side-by-side information
- Tablet: Adjusted grid layouts
- Mobile: Stacked layouts with touch-friendly controls

## API Integration

The application integrates with the Retsinformation API which provides:
- **No authentication required**: Public access to all endpoints
- **Comprehensive data**: Laws, bills, actors, documents, and more
- **Danish Parliament data**: Direct integration with FT ODA (Folketingets Åbne Data)
- **Structured responses**: Well-documented JSON responses

### Rate Limits

The Retsinformation API does not specify explicit rate limits, but the application implements caching to be respectful of API resources.

## Development

### Adding New Features

1. **Backend**: Add new routes in `app.py`
2. **Frontend**: Add corresponding JavaScript in the appropriate file
3. **Styling**: Update `style.css` for new UI components

### Debugging

Run the application in debug mode (enabled by default):
```bash
python app.py
```

Debug mode provides:
- Automatic reloading on code changes
- Detailed error messages
- Interactive debugger

## Troubleshooting

### Port Already in Use

If port 5021 is already in use, modify the port in `app.py`:
```python
app.run(host='0.0.0.0', port=YOUR_PORT, debug=True)
```

### API Connection Issues

If you cannot connect to the Retsinformation API:
1. Check your internet connection
2. Verify the API is accessible: https://retsinformation-api.dk
3. Check for firewall or proxy issues

### Missing Dependencies

If you encounter import errors:
```bash
pip install -r requirements.txt --upgrade
```

## Contributing

This is a demonstration application. For production use, consider:
- Adding persistent caching (Redis, Memcached)
- Implementing user sessions
- Adding search history
- Implementing favorites/bookmarks
- Adding export functionality (PDF, CSV)
- Implementing full-text search
- Adding analytics

## License

This application is provided as-is for educational and demonstration purposes.

## Credits

- **API**: [Retsinformation API](https://retsinformation-api.dk)
- **Data Source**: Danish Parliament (Folketinget) and Retsinformation.dk
- **Framework**: Flask (Python web framework)

## Support

For issues with:
- **This application**: Check the troubleshooting section above
- **The API**: Visit https://retsinformation-api.dk/docs
- **Danish legal data**: Visit https://www.retsinformation.dk

---

**Note**: This application uses publicly available data from the Danish legal information system. Always verify legal information with official sources.