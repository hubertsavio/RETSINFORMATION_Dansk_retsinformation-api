# Danish Retsinformation Web Application - User Guide

## 📋 Table of Contents
1. [Quick Start](#quick-start)
2. [System Requirements](#system-requirements)
3. [Installation](#installation)
4. [Running the Application](#running-the-application)
5. [Using the Application](#using-the-application)
6. [Troubleshooting](#troubleshooting)
7. [Features](#features)

---

## 🚀 Quick Start

### For Beginners (3 Simple Steps)

1. **Extract the ZIP file** to your Desktop
2. **Open Terminal** and run:
   ```bash
   cd ~/Desktop/retsinformation-app
   ./start.sh
   ```
3. **Open your browser** and go to: http://localhost:5021

That's it! The application is now running.

---

## 💻 System Requirements

- **Operating System**: macOS, Linux, or Windows
- **Python**: Version 3.8 or higher
- **Internet Connection**: Required (to access the Retsinformation API)
- **Web Browser**: Chrome, Firefox, Safari, or Edge (latest version)
- **Disk Space**: ~10 MB

---

## 📦 Installation

### Step 1: Extract the Files

Extract the `retsinformation-app.zip` file to a location of your choice (e.g., Desktop).

### Step 2: Install Python (if not already installed)

**Check if Python is installed:**
```bash
python3 --version
```

If you see a version number (e.g., Python 3.9.7), you're good to go!

**If Python is not installed:**
- **macOS**: Python 3 comes pre-installed on macOS 10.15+
- **Windows**: Download from https://www.python.org/downloads/
- **Linux**: Use your package manager (e.g., `sudo apt install python3`)

### Step 3: Install Dependencies

Open Terminal/Command Prompt and navigate to the application folder:

```bash
cd ~/Desktop/retsinformation-app
pip3 install -r requirements.txt
```

This installs the required Python packages (Flask, requests, etc.).

---

## ▶️ Running the Application

### Method 1: Using the Startup Script (Recommended)

**On macOS/Linux:**
```bash
cd ~/Desktop/retsinformation-app
./start.sh
```

**On Windows:**
```bash
cd Desktop\retsinformation-app
python app.py
```

### Method 2: Manual Start

```bash
cd ~/Desktop/retsinformation-app
python3 app.py
```

### What You'll See

When the application starts successfully, you'll see:

```
==========================================
Danish Retsinformation Web Application
==========================================

Starting Flask application on port 5021...
Access the application at: http://localhost:5021

Press Ctrl+C to stop the server

 * Running on http://127.0.0.1:5021
 * Running on http://0.0.0.0:5021
```

### Accessing the Application

Open your web browser and navigate to:
```
http://localhost:5021
```

### Stopping the Application

Press `Ctrl+C` in the Terminal window where the application is running.

---

## 🎯 Using the Application

### Home Page

When you open the application, you'll see two tabs:

1. **Love** (Laws) - Search for Danish laws and regulations
2. **Lovforslag** (Bills) - Search for legislative bills

### Searching for Laws

1. Click the **"Love"** tab
2. **Leave the search box empty** for best results (shows all laws)
3. Or enter a search term (e.g., "post", "bekendtgørelse")
4. Optionally, use filters:
   - **Ministerium**: Filter by ministry
   - **Historisk**: Show only historical or current laws
   - **Dokumenttype**: Filter by document type
5. Click **"Søg"** (Search)
6. Browse the results
7. Click on any result to view details

### Searching for Bills

1. Click the **"Lovforslag"** tab
2. **Leave the search box empty** for best results (shows all bills)
3. Or enter a search term
4. Optionally, use filters:
   - **Status**: Vedtaget (Passed), Forkastet (Rejected), etc.
   - **Vedtaget som lov**: Filter by enacted status
   - **Ministerium**: Filter by ministry
5. Click **"Søg"** (Search)
6. Browse the results
7. Click on any result to view details

### Viewing Law Details

When you click on a law, you'll see several tabs:

- **Oversigt** (Overview): Basic information, dates, ministry
- **Struktur** (Structure): Full text with chapters and paragraphs
- **Versioner** (Versions): Version history
- **Ændringer** (Amendments): Changes to the law
- **Historie** (History): Legislative timeline

**Note**: Not all laws have full structure. If the Structure tab is empty, that law doesn't have parsed text in the database.

### Viewing Bill Details

When you click on a bill, you'll see:

- **Oversigt** (Overview): Basic information and summary
- **Behandling** (Process): Legislative process steps
- **Dokumenter** (Documents): Related documents with download links
- **Aktører** (Actors): Politicians, committees, ministries involved
- **Tekst** (Text): Full text content

### Pagination

- Use **"Forrige"** (Previous) and **"Næste"** (Next) buttons to navigate through results
- Shows 20 results per page by default

---

## 🔧 Troubleshooting

### Problem: "Command not found: python3"

**Solution**: Try using `python` instead:
```bash
python app.py
```

### Problem: "Port 5021 is already in use"

**Solution 1**: Stop any other application using port 5021

**Solution 2**: Change the port in `app.py`:
1. Open `app.py` in a text editor
2. Find the last line: `app.run(host='0.0.0.0', port=5021, debug=True)`
3. Change `5021` to another number (e.g., `5022`)
4. Save and restart the application
5. Access at `http://localhost:5022`

### Problem: "Module not found" errors

**Solution**: Install dependencies:
```bash
cd ~/Desktop/retsinformation-app
pip3 install -r requirements.txt
```

### Problem: "Ingen resultater fundet" (No results found)

**Solution 1**: Leave the search box **completely empty** and click "Søg"

**Solution 2**: Try the **"Lovforslag"** tab instead of "Love"

**Solution 3**: Use the test page to diagnose:
- Go to http://localhost:5021/test_search.html
- Click the test buttons to see what's working

### Problem: Cannot connect in browser

**Checklist**:
1. ✓ Is the application running? (Check Terminal)
2. ✓ Are you using the correct URL? (`http://localhost:5021`)
3. ✓ Is your firewall blocking the connection?
4. ✓ Try `http://127.0.0.1:5021` instead

### Problem: Law text not showing

**This is normal!** Not all laws have full text structure in the database.

**Solutions**:
- Try different laws (recent ones are more likely to have structure)
- Check the "Oversigt" tab - this always shows basic information
- Use the "Lovforslag" tab - bills have more complete text data

---

## ✨ Features

### Search Capabilities
- ✅ Search 10,765+ Danish laws
- ✅ Search 5,233+ legislative bills
- ✅ Advanced filtering options
- ✅ Pagination support

### Law Information
- ✅ Full metadata (title, dates, ministry)
- ✅ Law structure (chapters, paragraphs)
- ✅ Version history
- ✅ Amendments
- ✅ Legislative timeline

### Bill Information
- ✅ Legislative process steps
- ✅ Document downloads (PDF/HTML)
- ✅ Actor information (politicians, committees)
- ✅ Full text content
- ✅ Status tracking

### Technical Features
- ✅ Caching for fast performance
- ✅ Error handling with user-friendly messages
- ✅ Loading indicators
- ✅ Responsive design (works on mobile, tablet, desktop)
- ✅ Full Danish language support (æ, ø, å)

---

## 📚 Additional Resources

### Documentation Files

- **README.md**: Complete technical documentation
- **QUICKSTART.md**: Quick start guide
- **TROUBLESHOOTING.md**: Detailed troubleshooting
- **TESTING.md**: Testing results and API information

### Test Page

Access the diagnostic test page at:
```
http://localhost:5021/test_search.html
```

This helps identify any issues with the API connection.

### API Documentation

The application uses the Retsinformation API:
- API Docs: https://retsinformation-api.dk/docs
- Official Site: https://www.retsinformation.dk

---

## 🆘 Getting Help

### Check the Logs

Look at the Terminal window where the application is running for error messages.

### Browser Console

Press `F12` in your browser to open Developer Tools and check the Console tab for JavaScript errors.

### Common Questions

**Q: Why don't I see any results?**
A: Leave the search box empty and click "Søg" to see all available items.

**Q: Why is the law text empty?**
A: Not all laws have full text structure. Try the "Lovforslag" tab for more complete data.

**Q: Can I use this without internet?**
A: No, the application requires internet to access the Retsinformation API.

**Q: Is this the official Retsinformation website?**
A: No, this is an independent application that uses the public Retsinformation API.

---

## 📝 Tips for Best Results

1. **Start with empty searches** - Click "Søg" without typing anything to see all available items
2. **Use the Lovforslag tab** - Bills have more complete data than laws
3. **Try recent laws** - Laws from 2020+ are more likely to have full structure
4. **Check multiple tabs** - If one tab is empty, try another (e.g., Oversigt always works)
5. **Use specific search terms** - Try "post", "bekendtgørelse", or specific law numbers

---

## 🎉 Enjoy!

You're now ready to explore Danish laws and legislative bills. If you encounter any issues, refer to the troubleshooting section or check the additional documentation files.

**Happy searching!** 🇩🇰