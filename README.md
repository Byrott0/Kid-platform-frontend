# KID Platform: Subbi-AI

Subbi-AI is een AI-chatbot assistent ontwikkeld voor de Gemeente Den Haag binnen de minor Innovative Data Visualisation.

De applicatie helpt gebruikers bij het vinden en aanvragen van subsidies door het proces overzichtelijker en toegankelijker te maken.

## Functionaliteit

- Vindt relevante subsidies op basis van user input  
- Geeft een overzicht van voorwaarden, en bedragen  
- Beantwoordt vragen via een AI-chatbot  
- Verwijst door naar de juiste aanvraagkanalen  

## Doel

Het vereenvoudigen van het huidige subsidiesysteem, dat te ingewikkeld en onoverzichtelijk is, door middel van een interactieve AI-oplossing.

## Tech Stack

- Frontend: React (Vite)  
- Backend: Python & Ollama(LLM)
- Database: PostgresQL

## Gebruik

Installeer en start de frontend:

```bash
cd frontend
npm install
npm run dev
```

Je kunt de frontend-scripts ook vanaf de projectroot draaien:

```bash
npm run dev
npm run build
npm run lint
```

Installeer en migreer de backend:

```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

Nieuwe databasewijzigingen maak je met:

```bash
cd backend
alembic revision --autogenerate -m "beschrijf wijziging"
alembic upgrade head
```

Start de applicatie en begin de procedure in de chatbot:

De chatbot geeft vervolgens een overzicht van passende subsidies en vervolgstappen.

## De applicatie runt nu op:
frontend: http://localhost:5173/

backend: http://127.0.0.1:8000/docs 


