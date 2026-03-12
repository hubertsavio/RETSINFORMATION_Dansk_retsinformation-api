#!/usr/bin/env python3
"""
Quick test of the Retsinformation API Client
"""
import sys
import os

# Add src directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))
from retsinformation_client import RetsinformationClient


def test_api():
    """Test the API client"""
    print("Testing Retsinformation API Client...")
    print("="*60)
    
    with RetsinformationClient() as client:
        # Test 1: Get specific law
        print("\n✅ Test 1: Get specific law (2024/616)")
        law = client.get_law(2024, 616)
        if law:
            print(f"   Title: {law.get('title')}")
            print(f"   Ministry: {law.get('ministry')}")
            print(f"   ✓ SUCCESS")
        else:
            print("   ✗ FAILED")
            return False
        
        # Test 2: Get amendments
        print("\n✅ Test 2: Get amendments")
        amendments = client.get_law_amendments(2024, 616)
        if amendments is not None:
            print(f"   Found {len(amendments)} amendments")
            print(f"   ✓ SUCCESS")
        else:
            print("   ✗ FAILED")
            return False
        
        # Test 3: Get markdown (first paragraph only)
        print("\n✅ Test 3: Get markdown")
        markdown = client.get_law_markdown(2024, 616, paragraphs="1-1")
        if markdown:
            print(f"   Markdown length: {len(markdown)} characters")
            print(f"   ✓ SUCCESS")
        else:
            print("   ✗ FAILED")
            return False
    
    print("\n" + "="*60)
    print("✅ All tests passed!")
    print("="*60)
    return True


if __name__ == "__main__":
    success = test_api()
    sys.exit(0 if success else 1)

# Made with Bob
