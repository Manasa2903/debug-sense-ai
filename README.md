# DebugSense AI 🐛🧠

> AI-powered debugging assistant built with **Google ADK**, **Gemini 2.0 Flash**, and deployed on **Cloud Run**.

![Architecture](https://img.shields.io/badge/Google_ADK-Agent-blue?style=flat-square)
![Model](https://img.shields.io/badge/Gemini_2.0-Flash-orange?style=flat-square)
![Deploy](https://img.shields.io/badge/Cloud_Run-Deployed-green?style=flat-square)

---

## What It Does

DebugSense AI takes your **buggy code** and **error message**, then returns a structured analysis:

| Section                | Description                                             |
| ---------------------- | ------------------------------------------------------- |
| **Root Cause**         | What exactly is causing the bug                         |
| **Explanation**        | Simple, beginner-friendly explanation of why it happens |
| **Fix (Step-by-Step)** | Numbered steps to resolve the issue                     |
| **Improved Code**      | Corrected code with comments                            |

---

## Architecture

```
┌──────────────┐     HTTP/JSON     ┌──────────────────┐     ADK Runner     ┌──────────────┐
│  React App   │ ──────────────▶   │   FastAPI Server  │ ─────────────▶    │  ADK Agent   │
│  (Frontend)  │ ◀──────────────   │   (Backend)       │ ◀─────────────    │  (Gemini)    │
└──────────────┘                   └──────────────────┘                    └──────┬───────┘
                                                                                  │
                                                                          ┌───────▼───────┐
                                                                          │  Agent Tools   │
                                                                          │ • Error Analyzer│
                                                                          │ • Doc Search   │
                                                                          │ • Code Analysis│
                                                                          └───────────────┘
```

**Stack:**

- **Frontend**: React + Vite + react-markdown + react-syntax-highlighter
- **Backend**: FastAPI + Google ADK + Gemini 2.0 Flash
- **Deployment**: Docker + Google Cloud Run
- **Agent Tools**: Error pattern analyzer, documentation search, code structure analyzer

---

## Project Structure

```
debugsense/
├── backend/
│   ├── agent/
│   │   ├── __init__.py          # Agent exports
│   │   ├── agent.py             # ADK agent definition + instructions
│   │   └── tools.py             # Custom tools (error analysis, docs, code structure)
│   ├── main.py                  # FastAPI server
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CodeInput.jsx    # Code + error input panel
│   │   │   ├── ResultPanel.jsx  # Markdown-rendered AI response
│   │   │   └── ExampleCards.jsx # Pre-built example bugs
│   │   ├── App.jsx              # Main application
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Full design system
│   ├── index.html
│   ├── vite.config.js
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── deploy.sh                    # One-click Cloud Run deployment
├── .gitignore
└── README.md
```

---

## Quick Start (Local Development)

### Prerequisites

- Python 3.11+
- Node.js 18+
- [Google AI API Key](https://aistudio.google.com/apikey)

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure API key
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY

# Run the server
python main.py
```

Backend will be running at `http://localhost:8080`.

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies to backend)
npm run dev
```

Frontend will be running at `http://localhost:3000`.

---

## Deploy to Cloud Run

### Prerequisites

- [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) installed
- A GCP project with billing enabled

### Option 1: Automated Deployment

```bash
# Store your API key as a secret first
echo -n "YOUR_API_KEY" | gcloud secrets create debugsense-gemini-key --data-file=- --project=YOUR_PROJECT_ID

# Deploy everything
./deploy.sh YOUR_PROJECT_ID us-central1
```

### Option 2: Manual Deployment

```bash
# Build and push backend
cd backend
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/debugsense-backend

# Deploy backend
gcloud run deploy debugsense-backend \
  --image gcr.io/YOUR_PROJECT_ID/debugsense-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "GOOGLE_API_KEY=your-key-here"

# Build and push frontend
cd ../frontend
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/debugsense-frontend

# Deploy frontend
gcloud run deploy debugsense-frontend \
  --image gcr.io/YOUR_PROJECT_ID/debugsense-frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

---

## How It Works — ADK Agent

The core of DebugSense is a **Google ADK Agent** configured with:

1. **Model**: `gemini-2.0-flash` — fast, capable, and cost-effective
2. **Instruction prompt**: Guides the agent to always respond with the 4-section structured format
3. **Custom tools** the agent can invoke:
   - `analyze_error_pattern()` — classifies errors against 15+ known patterns
   - `search_documentation()` — looks up relevant programming concepts
   - `analyze_code_structure()` — parses code for functions, classes, and anti-patterns

The ADK Runner manages multi-turn sessions, allowing follow-up questions on the same debugging context.

---

## API Reference

### `POST /api/debug`

Debug a code snippet.

**Request:**

```json
{
  "code": "def foo():\n  return bar",
  "error_message": "NameError: name 'bar' is not defined",
  "language": "python",
  "session_id": null
}
```

**Response:**

```json
{
  "session_id": "uuid-here",
  "response": "## Root Cause\n...",
  "status": "success"
}
```

### `GET /health`

Health check endpoint.

---

## License

MIT
