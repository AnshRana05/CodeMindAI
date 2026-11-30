
# CodeMind AI

**Understand Code Smarter with AI**

CodeMind AI is a professional full-stack AI-powered code explanation tool. It helps students, beginners, and developers understand programming code through intelligent analysis, visualizations, and interactive learning features.

## Features

- **Line-by-Line Code Explanation** - AI explains each line of your code in beginner-friendly language
- **Complexity Analysis** - Time & Space complexity with Big-O notation
- **Pseudocode Generation** - Convert code into step-by-step algorithmic format
- **Flowchart Generation** - Visual logic flowcharts powered by Mermaid.js
- **Inefficiency Detection** - Identify nested loops, redundant operations, unused variables, and poor patterns
- **Multi-Language Support** - Python, JavaScript, Java, C++, C, Go
- **AI Interview Questions** - Beginner, Intermediate, and Advanced questions generated from your code
- **Code-to-Notes Conversion** - Transform explanations into organized study notes
- **Beginner-Friendly Mode** - Dedicated explanation with everyday analogies, no programming jargon
- **Code Translation** - Convert code between 14+ programming languages (Python ↔ JavaScript, Java ↔ C++, etc.)
- **Voice Explanation** - AI reads explanations aloud using browser Speech Synthesis
- **Syntax Highlighting** - Monaco Editor (VS Code-like) with custom dark theme
- **Real-Time Updates** - Explanations update with debounce optimization
- **History & Notes** - Save and search your analysis history and study notes
- **User Authentication** - Register/Login system with JWT tokens
- **Responsive Design** - Professional dark theme inspired by VS Code and GitHub

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Framer Motion |
| Code Editor | Monaco Editor (@monaco-editor/react) |
| Visualization | Mermaid.js |
| Backend | Python FastAPI |
| Database | SQLite (SQLAlchemy ORM) |
| AI | Google Gemini API / OpenAI API |
| Auth | JWT (python-jose + passlib) |
| Icons | react-icons (Feather) |
| State | Zustand |
| PDF | jsPDF |

## Project Structure

```
CodeMindAI/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Configuration & env vars
│   │   ├── database.py          # SQLAlchemy setup
│   │   ├── models/
│   │   │   ├── user.py          # User model
│   │   │   └── code.py          # CodeHistory, SavedNote, InterviewQuestion models
│   │   ├── routes/
│   │   │   ├── auth.py          # Register/Login endpoints
│   │   │   ├── code.py          # Code analysis endpoints
│   │   │   └── history.py       # History/Notes CRUD endpoints
│   │   ├── services/
│   │   │   ├── ai_service.py    # Gemini/OpenAI integration
│   │   │   └── code_analyzer.py # Local code analysis
│   │   └── utils/
│   │       └── prompts.py       # AI prompt templates
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js               # Router & main app
│   │   ├── index.js             # Entry point
│   │   ├── index.css            # Tailwind & global styles
│   │   ├── components/
│   │   │   ├── Layout/          # App layout wrapper
│   │   │   ├── Sidebar/         # Navigation sidebar
│   │   │   ├── CodeEditor/      # Monaco Editor component
│   │   │   └── OutputPanel/     # AI output display panel
│   │   ├── pages/
│   │   │   ├── Dashboard.js     # Main code explainer page
│   │   │   ├── History.js       # Analysis history
│   │   │   ├── Notes.js         # Saved study notes
│   │   │   ├── Interview.js     # Interview questions
│   │   │   └── Settings.js      # Account & preferences
│   │   ├── services/
│   │   │   └── api.js           # Axios API client
│   │   └── store/
│   │       └── index.js         # Zustand state management
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## Installation

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
```

### Frontend Setup

```bash
cd frontend
npm install
```

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your own values (never commit `.env`):

```env
SECRET_KEY=replace-with-a-strong-random-secret
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
AI_PROVIDER=gemini
DATABASE_URL=sqlite:///./codemind.db
```

Generate a strong `SECRET_KEY` with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.

Get a free API key from [Google AI Studio](https://aistudio.google.com/) or [OpenAI](https://platform.openai.com/).

## Running the Application

### Start Backend

```bash
cd backend
venv\Scripts\activate    # Windows
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

### Start Frontend

```bash
cd frontend
npm start
```

The app will open at `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/code/explain` | Full code analysis |
| POST | `/api/code/analyze` | Basic static analysis |
| POST | `/api/code/interview` | Generate interview questions |
| POST | `/api/code/notes` | Convert to study notes |
| POST | `/api/code/save` | Save code to history |
| POST | `/api/code/translate` | Translate code to another language |
| POST | `/api/code/beginner` | Get beginner-friendly explanation |
| POST | `/api/code/detect-language` | Auto-detect language |
| GET | `/api/history/code` | List analysis history |
| GET | `/api/history/code/{id}` | Get specific analysis |
| DELETE | `/api/history/code/{id}` | Delete history item |
| GET | `/api/history/notes` | List saved notes |
| POST | `/api/history/notes` | Save a note |
| DELETE | `/api/history/notes/{id}` | Delete a note |
| GET | `/api/history/interview` | List interview history |
| GET | `/api/health` | Health check |

## Usage

1. Open the app in your browser
2. Write or paste code in the Monaco Editor
3. Select the programming language
4. Click **Explain Code**
5. View results in the AI Output Panel:
   - **Explanation** - Overall summary + line-by-line breakdown
   - **Complexity** - Time & Space complexity analysis
   - **Pseudocode** - Step-by-step algorithm
   - **Flowchart** - Visual logic diagram
   - **Issues** - Detected inefficiencies
    - **Improvements** - Optimized code suggestions
    - **Study Notes** - Converted bullet-point notes
    - **Beginner** - Simplified explanation with analogies and no jargon
    - **Translate** - Translate code to another programming language
6. Use voice playback, copy, or download as PDF
7. Save to history for future reference
8. Generate interview questions on the Interview page

## Troubleshooting

- **CORS errors**: Ensure the backend is running on port 8000
- **AI not responding**: Check your API key in `.env`
- **Editor not loading**: Clear browser cache and reload
- **Speech not working**: Use a supported browser (Chrome/Edge)

## License

MIT


Collaborator: Anish Kumar Singh (anish0001-tech)
