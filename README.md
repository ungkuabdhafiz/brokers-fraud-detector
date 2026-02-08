Fraud monitoring dashboard (React/Vite) with a FastAPI + RAG backend powered by FAISS and Ollama.

**Prerequisites**
- Node.js 18+ (for frontend)
- Python 3.10+ (for backend)
- Optional: Ollama running locally (defaults to `http://localhost:11434`)

**Run Frontend**
1. `cd frontend`
2. `npm install`
3. `npm run dev`

**Run Backend**
1. `cd backend`
2. `python -m venv .venv`
3. `source .venv/bin/activate`
4. `pip install -r requirements.txt`
5. `python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`
