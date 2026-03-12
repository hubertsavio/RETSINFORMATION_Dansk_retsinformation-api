# 🏛️ Retsinformation Q&A Interface

En simpel og intuitiv chat-baseret grænseflade til at stille spørgsmål om dansk lovgivning.

## 🚀 Hurtig Start

### Metode 1: Brug startup scriptet (Anbefalet)

```bash
cd retsinformation_demo
./start_qa.sh
```

### Metode 2: Manuel start

```bash
cd retsinformation_demo
source venv/bin/activate
python3 qa_app.py
```

Åbn derefter din browser på: **http://localhost:5001**

## 💬 Sådan bruger du det

### Stil spørgsmål i naturligt sprog

Interfacet forstår forskellige typer spørgsmål:

#### 1. Spørg om en specifik lov
```
"Hvad handler lov 616 af 2024 om?"
"Fortæl mig om lov 616/2024"
"Hvad siger lovnummer 616 fra 2024?"
```

#### 2. Søg efter love
```
"Find love om skat"
"Fortæl mig om grundloven"
"Søg efter love om miljø"
```

#### 3. Se lovtekst
```
"Vis mig teksten i lov 616 af 2024"
"Hvad er indholdet af lov 616 af 2024?"
```

#### 4. Se ændringshistorik
```
"Hvilke ændringer er der til lov 616 af 2024?"
"Vis ændringshistorik for lov 616 af 2024"
```

## ✨ Funktioner

- **💬 Chat-baseret interface** - Stil spørgsmål som om du taler med en person
- **🔍 Intelligent søgning** - Finder relevante love baseret på nøgleord
- **📜 Detaljerede lovoplysninger** - Se titel, ministerium, datoer og status
- **📝 Lovtekst** - Læs selve lovteksten direkte i interfacet
- **🔄 Ændringshistorik** - Se alle ændringer til en lov
- **💡 Eksempler** - Klik på eksempelspørgsmål for at komme i gang

## 🎯 Eksempler på spørgsmål

### Generelle spørgsmål
- "Hvad handler lov 616 af 2024 om?"
- "Fortæl mig om grundloven"
- "Find love om skat"

### Specifikke forespørgsler
- "Vis mig teksten i lov 616 af 2024"
- "Hvilke ændringer er der til lov 616 af 2024?"
- "Hvad er status på lov 616 af 2024?"

### Søgninger
- "Find love om miljø"
- "Søg efter love om arbejdsmarked"
- "Hvilke love handler om uddannelse?"

## 🎨 Interface Features

### Chat-stil
- Dine spørgsmål vises til højre (blå)
- Svar vises til venstre (grå)
- Smooth animationer og scroll

### Lovkort
Når du spørger om en specifik lov, får du et kort med:
- Lovens titel
- LOV nummer og år
- Populært navn (hvis relevant)
- Ministerium
- Ikrafttrædelsesdato
- Status (aktiv/historisk)

### Søgeresultater
Når du søger, får du en liste af relevante love:
- Klik på et resultat for at få mere information
- Se titel og lovnummer for hver lov

### Lovtekst
Når du beder om tekst, vises:
- Formateret lovtekst
- Scrollbar hvis teksten er lang
- Monospace font for læsbarhed

## 🔧 Tekniske detaljer

### Backend
- Flask web framework
- Intelligent spørgsmålsfortolkning
- Regex-baseret parsing af lovnumre
- Keyword extraction for søgning

### Frontend
- Responsivt design
- Vanilla JavaScript (ingen frameworks)
- CSS animations
- Mobile-friendly

### API Integration
- Direkte integration med Retsinformation API
- Automatisk håndtering af forskellige spørgsmålstyper
- Fejlhåndtering og brugervenlige beskeder

## 📱 Responsivt Design

Interfacet fungerer på:
- 💻 Desktop computere
- 📱 Tablets
- 📱 Smartphones

## ⚠️ Bemærkninger

- **Port 5001**: Hvis porten er optaget, rediger `qa_app.py` linje 154
- **Rate limits**: API'et kan have rate limits - undgå for mange forespørgsler
- **Ingen API-nøgle**: Ingen autentificering påkrævet
- **Dansk sprog**: Interfacet er på dansk og forstår danske spørgsmål

## 🐛 Fejlfinding

### Port allerede i brug
Rediger `qa_app.py` linje 154:
```python
app.run(debug=True, host='0.0.0.0', port=5002)  # Skift til 5002
```

### Kan ikke finde modul
Sørg for at virtual environment er aktiveret:
```bash
source venv/bin/activate
```

### Ingen svar på spørgsmål
- Tjek din internetforbindelse
- Prøv at være mere specifik i dit spørgsmål
- Angiv lovnummer og år hvis muligt

## 🆚 Forskel fra hovedapplikationen

| Feature | Q&A Interface | Hoved App |
|---------|---------------|-----------|
| Interface | Chat-baseret | Form-baseret |
| Spørgsmål | Naturligt sprog | Strukturerede felter |
| Port | 5001 | 5000 |
| Fokus | Enkelhed | Funktionalitet |
| Målgruppe | Almindelige brugere | Power users |

## 📚 Relaterede filer

- `qa_app.py` - Backend applikation
- `templates/qa_interface.html` - Frontend interface
- `src/retsinformation_client.py` - API client
- `start_qa.sh` - Startup script

## 🤝 Bidrag

Dette er et demo-projekt. Føl dig fri til at:
- Tilføje flere spørgsmålstyper
- Forbedre NLP-parsing
- Tilføje flere sprog
- Forbedre UI/UX

---

**God fornøjelse med at udforske dansk lovgivning! 🇩🇰**