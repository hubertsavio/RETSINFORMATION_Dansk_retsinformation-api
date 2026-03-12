# Retsinformation API Demo

En komplet demonstration af hvordan man bruger [Retsinformation API](https://retsinformation-api.dk) til at hente dansk lovgivning.

## 📋 Funktioner

- **Søg i lovgivning**: Søg efter love ved hjælp af nøgleord
- **Hent specifik lov**: Få detaljerede oplysninger om en bestemt lov
- **Ændringshistorik**: Se alle ændringer til en lov over tid
- **Tidsrejse**: Hent lovversioner som de så ud på en bestemt dato
- **Markdown export**: Få lovtekst i Markdown-format
- **PDF download**: Download love som PDF-filer

## 🚀 Kom i gang

### Forudsætninger

- Python 3.8 eller nyere
- pip (Python package manager)

### Installation

1. **Klon eller download projektet**
   ```bash
   cd retsinformation_demo
   ```

2. **Opret et virtuelt miljø (anbefalet)**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # På Windows: venv\Scripts\activate
   ```

3. **Installer dependencies**
   ```bash
   pip install -r requirements.txt
   ```

### Kør applikationen

```bash
python app.py
```

Applikationen vil starte på `http://localhost:5000`

Åbn din browser og gå til: **http://localhost:5000**

## 📖 Brug

### 1. Søg i lovgivning

- Indtast et søgeord (f.eks. "grundlov", "skat", "straffelov")
- Klik på "Søg"
- Klik på et resultat for at se detaljer

### 2. Hent specifik lov

- Indtast år (f.eks. 2024)
- Indtast lovnummer (f.eks. 616)
- Klik på "Hent lov"

### 3. Se ændringshistorik

- Indtast år og nummer for en lov
- Klik på "Hent ændringer"
- Se alle ændringer til loven over tid

### 4. Tidsrejse i lovgivning

- Indtast år og nummer
- Vælg en dato
- Se hvordan loven så ud på den dato

### 5. Eksporter til Markdown

- Indtast år og nummer
- Valgfrit: Angiv paragrafområde (f.eks. "1-5")
- Klik på "Hent Markdown"

### 6. Download som PDF

- Indtast år og nummer
- Klik på "Download PDF"
- PDF'en downloades automatisk

## 🏗️ Projektstruktur

```
retsinformation_demo/
├── app.py                          # Flask web applikation
├── requirements.txt                # Python dependencies
├── README.md                       # Denne fil
├── src/
│   └── retsinformation_client.py  # API klient
├── templates/
│   └── index.html                 # HTML template
└── static/
    ├── css/
    │   └── style.css              # Styling
    └── js/
        └── app.js                 # Frontend JavaScript
```

## 🔧 API Klient

API klienten (`src/retsinformation_client.py`) kan bruges selvstændigt:

```python
from src.retsinformation_client import RetsinformationClient

# Opret klient
client = RetsinformationClient()

# Søg efter love
results = client.search_laws("grundlov", limit=5)

# Hent specifik lov
law = client.get_law(2024, 616)

# Hent ændringer
amendments = client.get_law_amendments(2024, 616)

# Hent version på dato
version = client.get_law_version_at_date(2024, 616, "2025-01-01")

# Hent markdown
markdown = client.get_law_markdown(2024, 616)

# Download PDF
client.download_law_pdf(2024, 616, "output.pdf")

# Luk klient
client.close()
```

### Context Manager

Klienten understøtter også context manager:

```python
with RetsinformationClient() as client:
    law = client.get_law(2024, 616)
    print(law['title'])
```

## 📚 API Endpoints

Web applikationen eksponerer følgende endpoints:

- `GET /` - Hovedside
- `GET /api/search?q=<søgeord>&limit=<antal>` - Søg i love
- `GET /api/law/<år>/<nummer>` - Hent specifik lov
- `GET /api/law/<år>/<nummer>/amendments` - Hent ændringer
- `GET /api/law/<år>/<nummer>/version?date=<YYYY-MM-DD>` - Hent version
- `GET /api/law/<år>/<nummer>/markdown` - Hent markdown
- `GET /api/law/<år>/<nummer>/pdf` - Download PDF

## 🎨 Eksempler

### Eksempel 1: Søg efter skattelove

```bash
curl "http://localhost:5000/api/search?q=skat&limit=5"
```

### Eksempel 2: Hent Grundloven

```bash
curl "http://localhost:5000/api/law/1953/169"
```

### Eksempel 3: Hent lov som markdown

```bash
curl "http://localhost:5000/api/law/2024/616/markdown?paragraphs=1-3"
```

## 🛠️ Teknologier

- **Backend**: Flask (Python web framework)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **API**: Retsinformation API (https://retsinformation-api.dk)
- **HTTP Client**: Requests library

## 📝 Licens

Dette er et demonstrationsprojekt til uddannelsesformål.

## 🔗 Links

- [Retsinformation API Dokumentation](https://retsinformation-api.dk/docs)
- [Retsinformation API Hjemmeside](https://retsinformation-api.dk)
- [Flask Dokumentation](https://flask.palletsprojects.com/)

## 🤝 Bidrag

Dette er et demo-projekt. Føl dig fri til at forke og tilpasse det til dine behov.

## ⚠️ Bemærkninger

- API'et er gratis at bruge
- Ingen API-nøgle påkrævet
- Data kommer fra officielle danske lovdatabaser
- Respekter API'ets rate limits

## 📧 Support

For spørgsmål om Retsinformation API, besøg deres hjemmeside eller dokumentation.

---

**God fornøjelse med at udforske dansk lovgivning! 🇩🇰**