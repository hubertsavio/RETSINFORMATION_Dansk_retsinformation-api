#!/usr/bin/env python3
"""
Command-line demo of the Retsinformation API Client
"""
import sys
import os
import json

# Add src directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))
from retsinformation_client import RetsinformationClient


def print_separator():
    print("\n" + "="*80 + "\n")


def demo_search():
    """Demo: Search for laws"""
    print("🔍 DEMO 1: Søg efter love")
    print_separator()
    
    with RetsinformationClient() as client:
        search_term = "grundlov"
        print(f"Søger efter: '{search_term}'")
        results = client.search_laws(search_term, limit=3)
        
        if results:
            print(f"\nFandt {len(results)} resultater:\n")
            for i, law in enumerate(results, 1):
                print(f"{i}. {law.get('title', 'Ingen titel')}")
                print(f"   LOV nr {law.get('number')} af {law.get('year')}")
                print(f"   Ministerium: {law.get('ministry', 'N/A')}")
                print()
        else:
            print("Ingen resultater fundet")


def demo_get_law():
    """Demo: Get specific law"""
    print("📜 DEMO 2: Hent specifik lov")
    print_separator()
    
    with RetsinformationClient() as client:
        year, number = 2024, 616
        print(f"Henter LOV nr {number} af {year}")
        law = client.get_law(year, number)
        
        if law:
            print(f"\n✅ Lov hentet succesfuldt:\n")
            print(f"Titel: {law.get('title')}")
            print(f"Kort navn: {law.get('short_name')}")
            print(f"Populært navn: {law.get('popular_title', 'N/A')}")
            print(f"Ministerium: {law.get('ministry')}")
            print(f"Ikrafttrædelsesdato: {law.get('effective_date')}")
            print(f"ELI URI: {law.get('eli_uri')}")
        else:
            print("❌ Kunne ikke hente loven")


def demo_amendments():
    """Demo: Get amendments"""
    print("📝 DEMO 3: Hent ændringshistorik")
    print_separator()
    
    with RetsinformationClient() as client:
        year, number = 2024, 616
        print(f"Henter ændringer for LOV nr {number} af {year}")
        amendments = client.get_law_amendments(year, number)
        
        if amendments:
            print(f"\n✅ Fandt {len(amendments)} ændringer")
        else:
            print("\n✅ Ingen ændringer fundet (ny lov)")


def demo_markdown():
    """Demo: Get law as markdown"""
    print("📄 DEMO 4: Hent lovtekst som Markdown")
    print_separator()
    
    with RetsinformationClient() as client:
        year, number = 2024, 616
        print(f"Henter markdown for LOV nr {number} af {year} (kun § 1)")
        markdown = client.get_law_markdown(year, number, paragraphs="1-1")
        
        if markdown:
            print("\n✅ Markdown hentet succesfuldt:\n")
            print("-" * 80)
            print(markdown[:500] + "..." if len(markdown) > 500 else markdown)
            print("-" * 80)
            print(f"\nTotal længde: {len(markdown)} tegn")
        else:
            print("❌ Kunne ikke hente markdown")


def demo_version():
    """Demo: Get law version at date"""
    print("⏰ DEMO 5: Tidsrejse - Hent lovversion på dato")
    print_separator()
    
    with RetsinformationClient() as client:
        year, number = 2024, 616
        date = "2025-01-01"
        print(f"Henter version af LOV nr {number} af {year} som den så ud {date}")
        version = client.get_law_version_at_date(year, number, date)
        
        if version:
            print(f"\n✅ Version hentet succesfuldt:")
            print(f"Version nummer: {version.get('version_number')}")
            print(f"Ikrafttrædelsesdato: {version.get('effective_date')}")
        else:
            print("❌ Kunne ikke hente version")


def main():
    """Run all demos"""
    print("\n" + "="*80)
    print(" "*20 + "RETSINFORMATION API DEMO")
    print("="*80)
    
    try:
        demo_search()
        input("\nTryk Enter for næste demo...")
        
        demo_get_law()
        input("\nTryk Enter for næste demo...")
        
        demo_amendments()
        input("\nTryk Enter for næste demo...")
        
        demo_markdown()
        input("\nTryk Enter for næste demo...")
        
        demo_version()
        
        print_separator()
        print("✅ Alle demos gennemført succesfuldt!")
        print("\nFor at køre web-applikationen, kør: python app.py")
        print_separator()
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Demo afbrudt af bruger")
    except Exception as e:
        print(f"\n\n❌ Fejl: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()

# Made with Bob
