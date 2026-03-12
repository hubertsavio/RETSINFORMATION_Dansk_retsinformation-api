# Troubleshooting Guide

## Law Text Not Displaying

### Understanding Law Text in the Application

The Retsinformation API provides law documents in different formats:

1. **Law Metadata**: Always available (title, dates, ministry, etc.)
2. **Law Structure**: Available for most laws (chapters, paragraphs, full text)
3. **Case History**: Available if the law came from a parliamentary bill

### Why Law Text Might Not Show

#### 1. Not All Laws Have Full Structure
Some laws in the database may not have their full text parsed into the structured format. This is normal and depends on the source data.

**Solution**: Try searching for different laws. Recent laws (2020+) are more likely to have full structure.

#### 2. Check Browser Console for Errors
Open your browser's Developer Tools:
- **Chrome/Edge**: Press `F12` or `Cmd+Option+I` (Mac)
- **Firefox**: Press `F12` or `Cmd+Option+I` (Mac)
- **Safari**: Enable Developer menu in Preferences, then press `Cmd+Option+I`

Look for any red error messages in the Console tab.

#### 3. Verify the Structure Tab
When viewing a law detail page:
1. Click on the "Struktur" (Structure) tab
2. If you see "Ingen kapitler fundet" or empty content, that law doesn't have structure data
3. Try the "Oversigt" (Overview) tab - this should always show metadata

### Testing with Known Good Laws

Try these laws which should have structure:
- **2025/1818**: Bekendtgørelse om postbefordring
- **2025/1819**: Bekendtgørelse om åbenhed

### How to Test

1. **Start the application**:
   ```bash
   cd ~/Desktop/retsinformation-app
   ./start.sh
   ```

2. **Search for a law**:
   - Go to http://localhost:5021
   - Click "Love" tab
   - Search for "postbefordring"
   - Click on the result

3. **Check the tabs**:
   - **Oversigt**: Should show basic info (always works)
   - **Struktur**: Shows full text if available
   - **Versioner**: Shows version history
   - **Ændringer**: Shows amendments if any

### Common Issues and Solutions

#### Issue: "Kunne ikke hente lovdata" (Could not fetch law data)
**Cause**: API connection problem or invalid law number
**Solution**: 
- Check your internet connection
- Verify the law year/number is correct
- Check Terminal for error messages

#### Issue: Structure tab is empty
**Cause**: Law doesn't have parsed structure in the database
**Solution**: This is normal. Not all laws have full structure. Try:
- Different laws (especially recent ones)
- Check the "Oversigt" tab for basic information
- Use the search to find laws with more complete data

#### Issue: JavaScript errors in console
**Cause**: Browser compatibility or file loading issue
**Solution**:
- Clear browser cache (Cmd+Shift+R on Mac)
- Try a different browser
- Check that all files loaded (Network tab in DevTools)

### Checking API Responses

You can test the API directly to see what data is available:

**Test law endpoint**:
```bash
curl "http://localhost:5021/api/law/2025/1818" | python3 -m json.tool
```

Look for:
- `"success": true` - API call worked
- `"structure"` field - Contains the law text
- `"chapters"` array - Contains the actual paragraphs

### Understanding the Data Structure

Laws in the Retsinformation database have varying levels of detail:

**Level 1 - Metadata Only** (All laws have this):
- Title, year, number
- Ministry, dates
- Document type

**Level 2 - Basic Structure** (Most laws have this):
- Chapters
- Paragraph numbers
- Basic organization

**Level 3 - Full Text** (Many laws have this):
- Complete paragraph text
- Subsections (stk)
- Numbered lists (litra)
- Preamble and signature

### Alternative: View on Retsinformation.dk

If a law doesn't have full structure in our application, you can:
1. Note the law's year and number
2. Visit https://www.retsinformation.dk
3. Search for the law there to see the official version

### Still Having Issues?

1. **Check the Terminal output** where the app is running for error messages
2. **Check browser console** (F12) for JavaScript errors
3. **Try the bills search** instead - bills often have more complete data
4. **Verify API is accessible**: Visit https://retsinformation-api.dk/docs

### Example: Successful Law View

When everything works, you should see:

**Oversigt Tab**:
- ✅ Title and metadata
- ✅ Dates and ministry
- ✅ ELI URI and document ID

**Struktur Tab**:
- ✅ Preamble (if available)
- ✅ Chapters with titles
- ✅ Paragraphs with numbers (§ 1, § 2, etc.)
- ✅ Full text of each paragraph
- ✅ Subsections (Stk. 1, Stk. 2, etc.)
- ✅ Signature block

If you don't see the structure, it means that specific law doesn't have parsed text in the database - this is normal and expected for some laws.

### Quick Diagnostic

Run this in Terminal to test a law:
```bash
cd ~/Desktop/retsinformation-app
python3 -c "
import requests
r = requests.get('https://retsinformation-api.dk/v1/lovgivning/2025/1818')
data = r.json()
print(f'Law title: {data.get(\"title\", \"N/A\")}')
print(f'Has structure: {\"structure\" in data}')
if 'structure' in data:
    s = data['structure']
    print(f'Chapters: {len(s.get(\"chapters\", []))}')
    if s.get('chapters'):
        ch = s['chapters'][0]
        print(f'First chapter has {len(ch.get(\"paragraph_groups\", []))} paragraph groups')
"
```

This will show you if the law has structure data available.