"""
Retsinformation API Client
A Python client for interacting with the Danish Retsinformation API
"""
import requests
from typing import Optional, Dict, Any, List
from datetime import datetime


class RetsinformationClient:
    """Client for accessing the Retsinformation API"""
    
    BASE_URL = "https://retsinformation-api.dk/v1"
    
    def __init__(self, timeout: int = 30):
        """
        Initialize the Retsinformation API client
        
        Args:
            timeout: Request timeout in seconds (default: 30)
        """
        self.timeout = timeout
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'RetsinformationDemo/1.0',
            'Accept': 'application/json'
        })
    
    def get_law(self, year: int, number: int) -> Optional[Dict[str, Any]]:
        """
        Get a specific law by year and number
        
        Args:
            year: Year of the law (e.g., 2024)
            number: Law number (e.g., 616)
            
        Returns:
            Dictionary containing law data or None if not found
        """
        try:
            url = f"{self.BASE_URL}/lovgivning/{year}/{number}"
            response = self.session.get(url, timeout=self.timeout)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error fetching law {year}/{number}: {e}")
            return None
    
    def get_law_amendments(self, year: int, number: int) -> Optional[List[Dict[str, Any]]]:
        """
        Get amendments for a specific law
        
        Args:
            year: Year of the law
            number: Law number
            
        Returns:
            List of amendments or None if error
        """
        try:
            url = f"{self.BASE_URL}/lovgivning/{year}/{number}/amendments"
            response = self.session.get(url, timeout=self.timeout)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error fetching amendments for {year}/{number}: {e}")
            return None
    
    def get_law_version_at_date(self, year: int, number: int, date: str) -> Optional[Dict[str, Any]]:
        """
        Get a specific version of a law at a given date
        
        Args:
            year: Year of the law
            number: Law number
            date: Date in format YYYY-MM-DD
            
        Returns:
            Dictionary containing law version data or None if not found
        """
        try:
            url = f"{self.BASE_URL}/lovgivning/{year}/{number}/versions/at/{date}"
            response = self.session.get(url, timeout=self.timeout)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error fetching law version for {year}/{number} at {date}: {e}")
            return None
    
    def search_laws(self, search_term: str, limit: int = 10) -> Optional[List[Dict[str, Any]]]:
        """
        Search for laws by keyword
        
        Args:
            search_term: Search keyword
            limit: Maximum number of results (default: 10)
            
        Returns:
            List of matching laws or None if error
        """
        try:
            url = f"{self.BASE_URL}/lovgivning/"
            params = {
                'search': search_term,
                'limit': limit
            }
            response = self.session.get(url, params=params, timeout=self.timeout)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error searching for '{search_term}': {e}")
            return None
    
    def get_law_markdown(self, year: int, number: int, 
                        exclude: Optional[List[str]] = None,
                        paragraphs: Optional[str] = None) -> Optional[str]:
        """
        Get law text in Markdown format
        
        Args:
            year: Year of the law
            number: Law number
            exclude: List of sections to exclude (e.g., ['preamble', 'signature'])
            paragraphs: Paragraph range (e.g., '1-5')
            
        Returns:
            Markdown text or None if error
        """
        try:
            url = f"{self.BASE_URL}/lovgivning/{year}/{number}/markdown"
            params = {}
            if exclude:
                params['exclude'] = ','.join(exclude)
            if paragraphs:
                params['paragraphs'] = paragraphs
            
            response = self.session.get(url, params=params, timeout=self.timeout)
            response.raise_for_status()
            return response.text
        except requests.exceptions.RequestException as e:
            print(f"Error fetching markdown for {year}/{number}: {e}")
            return None
    
    def download_law_pdf(self, year: int, number: int, 
                        output_path: str,
                        exclude: Optional[List[str]] = None,
                        paragraphs: Optional[str] = None) -> bool:
        """
        Download law as PDF
        
        Args:
            year: Year of the law
            number: Law number
            output_path: Path to save the PDF file
            exclude: List of sections to exclude
            paragraphs: Paragraph range
            
        Returns:
            True if successful, False otherwise
        """
        try:
            url = f"{self.BASE_URL}/lovgivning/{year}/{number}/pdf"
            params = {}
            if exclude:
                params['exclude'] = ','.join(exclude)
            if paragraphs:
                params['paragraphs'] = paragraphs
            
            response = self.session.get(url, params=params, timeout=self.timeout, stream=True)
            response.raise_for_status()
            
            with open(output_path, 'wb') as f:
                for chunk in response.iter_content(chunk_size=8192):
                    f.write(chunk)
            
            return True
        except Exception as e:
            print(f"Error downloading PDF for {year}/{number}: {e}")
            return False
    
    def close(self):
        """Close the session"""
        self.session.close()
    
    def __enter__(self):
        """Context manager entry"""
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        """Context manager exit"""
        self.close()

# Made with Bob
