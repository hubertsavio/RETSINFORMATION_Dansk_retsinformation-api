# Quick Start Guide

## How to Connect to the Application

### Step 1: Open Terminal
Open your Terminal application (on macOS, you can find it in Applications > Utilities > Terminal)

### Step 2: Navigate to the Project
```bash
cd ~/Desktop/retsinformation-app
```

### Step 3: Start the Application

**Option A: Using the startup script (Recommended)**
```bash
./start.sh
```

**Option B: Manual start**
```bash
python3 app.py
```

### Step 4: Open Your Web Browser
Once the application starts, you'll see output like:
```
 * Running on http://0.0.0.0:5021
 * Running on http://127.0.0.1:5021
```

Open your web browser and go to:
```
http://localhost:5021
```

Or:
```
http://127.0.0.1:5021
```

### Step 5: Use the Application
You should now see the Danish Retsinformation search interface!

- Click on "Love" tab to search for laws
- Click on "Lovforslag" tab to search for bills
- Enter search terms and click "Søg" (Search)
- Click on any result to view details

### Stopping the Application
Press `Ctrl+C` in the terminal where the application is running.

---

## Troubleshooting

### "Command not found: python3"
Try using `python` instead:
```bash
python app.py
```

### "Port 5021 is already in use"
Another application is using port 5021. Either:
1. Stop the other application
2. Or edit `app.py` and change the port number on the last line:
   ```python
   app.run(host='0.0.0.0', port=5022, debug=True)  # Changed to 5022
   ```

### "Module not found" errors
Install dependencies:
```bash
pip3 install -r requirements.txt
```

### Cannot connect in browser
Make sure:
1. The application is running (check terminal)
2. You're using the correct URL: `http://localhost:5021`
3. Your firewall isn't blocking the connection

---

## Visual Guide

```
Terminal Window:
┌─────────────────────────────────────────┐
│ $ cd ~/Desktop/retsinformation-app      │
│ $ ./start.sh                            │
│                                         │
│ Starting Flask application...           │
│ * Running on http://127.0.0.1:5021     │
│ * Running on http://0.0.0.0:5021       │
│                                         │
│ Press Ctrl+C to stop                    │
└─────────────────────────────────────────┘

Browser Window:
┌─────────────────────────────────────────┐
│ Address: http://localhost:5021          │
├─────────────────────────────────────────┤
│                                         │
│         § Retsinformation Søgning       │
│      Søg i danske love og lovforslag    │
│                                         │
│  [Love] [Lovforslag]                    │
│                                         │
│  [Search box.........................]  │
│  [Søg]                                  │
│                                         │
└─────────────────────────────────────────┘
```

---

## Need Help?

Check the full documentation in `README.md` for more details.