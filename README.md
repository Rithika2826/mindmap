# 🧠 AI Smart Notes → Mind Map Generator

A full-stack web application that converts your notes into interactive mind maps, generates quizzes, and supports PDF uploads — all powered by OpenAI.

## Features

- 📝 **Notes Input** — Paste notes or upload a PDF
- 🗺️ **Mind Map Generation** — AI converts notes into a visual, interactive mind map
- ✏️ **Editable Mind Map** — Drag, edit, add, and delete nodes
- 🧪 **Quiz Generator** — 5 MCQs + 5 True/False questions from your notes
- 📤 **Export** — Download mind map as PNG or JSON
- 🌙 **Dark Mode** — Full dark/light theme toggle

## Project Structure

```
├── backend/
│   ├── routes/
│   │   ├── mindmap.js      # POST /api/generate-mindmap
│   │   ├── quiz.js         # POST /api/generate-quiz
│   │   └── upload.js       # POST /api/upload-pdf
│   ├── utils/
│   │   └── openai.js       # OpenAI client wrapper
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Header.jsx
    │   │   ├── NotesPanel.jsx
    │   │   ├── MindMapPanel.jsx
    │   │   ├── EditableNode.jsx
    │   │   └── QuizPanel.jsx
    │   ├── utils/
    │   │   ├── mindmapUtils.js   # JSON → React Flow nodes/edges
    │   │   └── exportUtils.js    # PNG + JSON export
    │   ├── App.jsx
    │   ├── index.js
    │   └── index.css
    ├── public/index.html
    ├── tailwind.config.js
    └── package.json
```

## Setup & Run

### Prerequisites
- Node.js 18+ and npm
- An OpenAI API key

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
npm run dev
```

The backend runs on **http://localhost:5000**

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend runs on **http://localhost:3000** and proxies API calls to port 5000.

### 3. Environment Variables

Create `backend/.env`:
```
OPENAI_API_KEY=sk-your-key-here
PORT=5000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate-mindmap` | Generate mind map JSON from notes |
| POST | `/api/generate-quiz` | Generate MCQ + T/F quiz from notes |
| POST | `/api/upload-pdf` | Extract text from uploaded PDF |
| GET  | `/api/health` | Health check |

## Usage

1. Open http://localhost:3000
2. Paste notes in the left panel (or upload a PDF)
3. Click **Generate Mind Map** to visualize your notes
4. Interact with the mind map: drag nodes, double-click to edit, use ➕ to add nodes
5. Click **Generate Quiz** to test your knowledge
6. Export the mind map as PNG or JSON using the toolbar buttons
