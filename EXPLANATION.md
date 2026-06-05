# CodeMind AI — Complete Code Explanation

## Table of Contents
1. [Architecture Overview](#1-architecture-overview)
2. [Backend: ai_service.py (Line-by-Line)](#2-backend-aiservicepy-line-by-line)
3. [Frontend: Dashboard.js (Line-by-Line)](#3-frontend-dashboardjs-line-by-line)
4. [Frontend: OutputPanel.js (Key Sections)](#4-frontend-outputpaneljs-key-sections)
5. [Database Models Explained](#5-database-models-explained)
6. [Related Questions for Deeper Understanding](#6-related-questions)
7. [Suggested Advanced Features](#7-suggested-advanced-features)
8. [How Everything Connects — Full Flowchart](#8-how-everything-connects)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    USER (Browser)                           │
│  ┌──────────┐          ┌──────────────────────────────┐    │
│  │Monaco    │          │  OutputPanel (11 Tabs)        │    │
│  │Editor    │  ┌──────►│  - Explanation               │    │
│  │(write    │  │       │  - Walkthrough               │    │
│  │ code)    │  │       │  - Concepts                  │    │
│  └────┬─────┘  │       │  - Complexity                │    │
│       │        │       │  - Pseudocode                │    │
│       │"Explain│       │  - Flowchart (Mermaid.js)    │    │
│       │ Code"  │       │  - Variables                 │    │
│       ▼        │       │  - Issues                    │    │
│  ┌──────────┐  │       │  - Improvements              │    │
│  │Dashboard ├──┘       │  - Quiz                      │    │
│  │(orchestr)│          │  - Notes                     │    │
│  └────┬─────┘          └──────────────────────────────┘    │
└───────┼────────────────────────────────────────────────────┘
        │  POST /api/code/explain
        ▼
┌─────────────────────────────────────────────────────────────┐
│               FASTAPI BACKEND (Python)                      │
│  ┌──────────┐    ┌──────────────┐    ┌──────────────────┐   │
│  │Routes    │───►│AIService     │───►│Gemini / OpenAI   │   │
│  │(code.py) │    │(ai_service)  │    │(or Mock fallback)│   │
│  └──────────┘    └──────────────┘    └──────────────────┘   │
│       │                                                      │
│       ▼                                                      │
│  ┌──────────┐    ┌──────────────┐                            │
│  │Database  │    │CodeAnalyzer  │                            │
│  │(SQLite)  │    │(local stats) │                            │
│  └──────────┘    └──────────────┘                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Backend: ai_service.py (Line-by-Line)

This is the **brain** of CodeMind. It talks to Google Gemini or OpenAI and returns structured JSON.

### Imports (Lines 1-5)

```python
import json          # Converts Python dictionaries ↔ JSON strings
import re            # Regular expressions — finds patterns in text
import httpx         # Modern Python HTTP client (like requests, but async)
from ..config import config           # Import config (API keys, provider choice)
from ..utils.prompts import (         # Import AI prompt templates
    SYSTEM_PROMPT,                    # System instruction telling AI its role
    CODE_ANALYSIS_PROMPT,             # Main code analysis prompt
    INTERVIEW_QUESTIONS_PROMPT,       # Interview question prompt
    NOTES_CONVERSION_PROMPT           # Study notes prompt
)
```

| Import | What it does | Analogy |
|--------|-------------|---------|
| `json` | Reads/writes JSON data | Like a translator between Python and JSON language |
| `re`   | Pattern-matching in text | Like Ctrl+F on steroids — finds complex patterns |
| `httpx` | Sends HTTP requests | Like a mail carrier that delivers/receives messages from AI APIs |
| `config` | App settings (API keys, etc.) | Like a settings panel — controls which AI to use |

### Mock Response (Lines 7-60)

```python
MOCK_RESPONSE_JSON = json.dumps({...})  # ⬅️ Pre-made JSON for when no API key is set
```

**What this is:** A pre-written example response for a simple `greet()` function. When you don't have API keys configured, this mock data is used instead of calling real AI. This lets the app work without paid API access.

**Key fields in the mock response:**

| Field | Purpose | Example |
|-------|---------|---------|
| `explanation` | Overall summary (plain English) | "This creates a function called greet..." |
| `line_by_line` | Array of line-by-line breakdowns | Each line has: line text, line number, explanation, concepts, question |
| `key_concepts` | Important programming concepts explained | Function, Parameter, f-string, Return value |
| `code_walkthrough` | Step-by-step execution narrative | "First Python reads the def, then..." |
| `variable_tracking` | Track every variable and its value | name → "Developer", return value → greeting string |
| `time_complexity` | Big-O time analysis | O(1) — constant time |
| `space_complexity` | Big-O space analysis | O(1) — constant space |
| `pseudocode` | Human-readable step-by-step logic | "1. START 2. DEFINE function greet..." |
| `flowchart_nodes` | Nodes for visual flowchart | start → call_greet → assign_param → ... |
| `inefficiencies` | Code quality issues detected | "Hardcoded greeting message" |
| `improved_code` | Better version of the code | With input validation and customization |
| `common_mistakes` | Frequent beginner errors | Forgetting colon `:`, using print vs return, missing `f` |
| `related_questions` | "What if" scenarios to deepen understanding | 3 questions at easy/medium/hard levels |
| `interview_questions` | Interview prep questions | beginner, intermediate, advanced levels |
| `study_notes` | Markdown-formatted study notes | Grouped by topic with bullet points |

### Class AIService (Lines 62-153)

```python
class AIService:                    # ⬅️ Blueprint for AI service objects
    def __init__(self):             # Constructor — runs when object is created
        self.provider = config.AI_PROVIDER    # "gemini" or "openai"
        self.gemini_key = config.GEMINI_API_KEY  # Google's API key
        self.openai_key = config.OPENAI_API_KEY  # OpenAI's API key
```

**What `__init__` does:** When `AIService()` is called, this method runs automatically. It reads the config to know which AI provider to use and stores the API keys.

---

### `_call_gemini` (Lines 68-88) — Talk to Google Gemini

```python
async def _call_gemini(self, prompt: str, system_prompt: str = SYSTEM_PROMPT) -> str:
    if not self.gemini_key:                    # If no API key configured...
        return self._mock_response()           # ...use mock data instead
    
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={self.gemini_key}"
    # ^^ Google Gemini API endpoint URL
    
    payload = {                                # Request body (what we send)
        "contents": [{                         #   List of conversation turns
            "parts": [{"text": f"{system_prompt}\n\n{prompt}"}]  # System + user prompt
        }],
        "generationConfig": {                  #   AI generation settings
            "temperature": 0.2,                #   0 = strict, 1 = creative
            "maxOutputTokens": 8192            #   Max response length
        }
    }
    
    async with httpx.AsyncClient(timeout=60) as client:  # ⬅️ Create HTTP client
        resp = await client.post(url, json=payload)      # ⬅️ Send POST request (async)
        
        if resp.status_code == 200:                       # If successful...
            data = resp.json()                            # Parse JSON response
            candidates = data.get("candidates", [])       # Get AI response list
            if candidates:                                # If response exists...
                return candidates[0]["content"]["parts"][0]["text"]  # Extract text
        raise Exception(f"Gemini API error: {resp.text}") # Or throw error
```

**Flow for `_call_gemini`:**

```
┌─────────────┐
│ Start       │
└──────┬──────┘
       │
       ▼
┌──────────────────┐     YES     ┌────────────────┐
│ Has API key?     ├────────────►│ Return mock    │
└──────┬───────────┘             │ response       │
       │ NO                      └────────────────┘
       ▼
┌──────────────────┐
│ Build API URL    │
│ + payload JSON   │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ Send POST request│
│ to Gemini API    │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐     YES     ┌────────────────┐
│ Status = 200?    ├────────────►│ Parse response │
└──────┬───────────┘             │ & return text  │
       │ NO                      └────────────────┘
       ▼
┌──────────────────┐
│ Raise Exception  │
└──────────────────┘
```

---

### `_call_openai` (Lines 90-108) — Talk to OpenAI (GPT-4o)

```python
async def _call_openai(self, prompt: str, system_prompt: str = SYSTEM_PROMPT) -> str:
    if not self.openai_key:            # No key? Return mock
        return self._mock_response()
    
    url = "https://api.openai.com/v1/chat/completions"  # OpenAI endpoint
    
    headers = {
        "Authorization": f"Bearer {self.openai_key}",   # Auth header
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": "gpt-4o",                              # Model name
        "messages": [
            {"role": "system", "content": system_prompt},  # System message (role)
            {"role": "user", "content": prompt}            # User's code
        ],
        "temperature": 0.2,
        "max_tokens": 8192
    }
    
    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(url, json=payload, headers=headers)
        if resp.status_code == 200:
            return resp.json()["choices"][0]["message"]["content"]  # Extract text
        raise Exception(f"OpenAI API error: {resp.text}")
```

**Difference from Gemini:**
- OpenAI uses `headers` for auth; Gemini uses `?key=` in URL
- OpenAI uses `messages` array with `role: system/user`; Gemini uses `contents` with `parts`
- Both return text from the AI

---

### `analyze_code` (Lines 110-113) — The Main Entry Point

```python
async def analyze_code(self, code: str, language: str) -> dict:
    prompt = CODE_ANALYSIS_PROMPT.format(code=code, language=language)  # ⬅️ Fill template
    raw = await self._call_ai(prompt)                                   # ⬅️ Call Gemini/OpenAI
    return self._parse_response(raw)                                    # ⬅️ Convert to dict
```

**Step-by-step:**
1. Take the `CODE_ANALYSIS_PROMPT` template (from `prompts.py`)
2. Insert the user's code and language into the `{code}` and `{language}` placeholders
3. Send the filled prompt to the AI provider (Gemini or OpenAI)
4. Parse the AI's text response into a Python dictionary
5. Return the dictionary to the caller (the route handler)

**Template filling example:**
```python
CODE_ANALYSIS_PROMPT = """Analyze the following {language} code..."""
# After .format(code="def greet(): ...", language="python"):
# → "Analyze the following python code..."
```

---

### `_call_ai` (Lines 125-135) — Smart Router

```python
async def _call_ai(self, prompt: str) -> str:
    providers = {                                    # Dictionary mapping names to methods
        "gemini": self._call_gemini,
        "openai": self._call_openai,
    }
    provider_fn = providers.get(self.provider, self._call_gemini)  # Get correct method
    
    try:
        return await provider_fn(prompt)             # Call it
    except Exception as e:
        print(f"AI provider error: {e}, falling back to mock")  # Log error
        return self._mock_response()                 # Graceful fallback
```

**Why this pattern is smart:**
- **Strategy Pattern**: You can add new providers (Anthropic Claude, etc.) by just adding to the `providers` dict
- **Graceful Degradation**: If Gemini is down, it falls back to mock instead of crashing
- **Single Entry Point**: All AI calls go through one method

```
┌─────────────────┐
│  _call_ai(prompt)│
└────────┬────────┘
         │
         ▼
┌─────────────────────┐
│ Which provider?     │
│ gemini → _call_gemini│
│ openai → _call_openai│
└────────┬────────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌──────┐ ┌──────┐
│Gemini│ │OpenAI│
└──┬───┘ └──┬───┘
   │        │
   ▼        ▼
┌────────────────┐
│ If FAILS →     │
│ Return mock    │
└────────────────┘
```

---

### `_parse_response` (Lines 137-149) — Clean Up AI's Response

```python
def _parse_response(self, raw: str) -> dict:
    if isinstance(raw, dict):      # Already a dict? Return as-is
        return raw
    
    try:
        # Try 1: Find JSON inside ```json ... ``` code blocks
        json_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', raw, re.DOTALL)
        if json_match:
            return json.loads(json_match.group(1))
        
        # Try 2: Find any {...} JSON object in the text
        json_match = re.search(r'\{.*\}', raw, re.DOTALL)
        if json_match:
            return json.loads(json_match.group(0))
        
        # Try 3: Assume the entire string is JSON
        return json.loads(raw)
    
    except (json.JSONDecodeError, TypeError):  # If all parsing fails
        return json.loads(MOCK_RESPONSE_JSON)  # Use mock data
```

**Why this is necessary:** AI models sometimes wrap JSON in markdown code fences or add extra text before/after. This method strips that noise.

```
Raw AI Response:
─────────────────────────────────────
"Here's your analysis:

```json
{
  "explanation": "This code...",
  "line_by_line": [...]
}
```

Hope this helps!"
─────────────────────────────────────
                    │
                    ▼
_parse_response finds JSON inside ```...```:
─────────────────────────────────────
{
  "explanation": "This code...",
  "line_by_line": [...]
}
─────────────────────────────────────
                    │
                    ▼
Returns Python dictionary:
{
  'explanation': 'This code...',
  'line_by_line': [...]
}
```

---

### `_mock_response` (Lines 151-152)

```python
def _mock_response(self) -> str:
    return MOCK_RESPONSE_JSON
```

Simple method that returns the pre-made mock JSON. Used when:
- No API key is configured
- The AI provider returns an error

---

### Singleton Pattern (Line 154)

```python
ai_service = AIService()  # ⬅️ Create ONE instance (singleton)
```

This creates a single `AIService` object when the module loads. Any file that imports `ai_service` from this module gets the same instance (reuses the same API keys and config).

---

## 3. Frontend: Dashboard.js (Line-by-Line)

This is the **main page** — the user writes code here and sees the AI output.

```javascript
// ===== LINES 1-7: IMPORTS =====
import React, { useCallback, useRef } from 'react';
//         ^        ^            ^
//         Library  Hooks for    Hook for
//                  performance  DOM refs
//                  optimization

import { motion } from 'framer-motion';           // Animation library
import CodeEditor from '../components/CodeEditor/CodeEditor';  // Monaco editor component
import OutputPanel from '../components/OutputPanel/OutputPanel'; // AI output display
import useStore from '../store';                   // Global state (Zustand)
import { explainCode, saveCode } from '../services/api';  // API functions
import toast from 'react-hot-toast';               // Toast notifications
```

| Import | Purpose | Real-world Analogy |
|--------|---------|-------------------|
| `useCallback` | Prevents functions from being recreated on every render | Like a bookmark you don't rewrite every time you look at it |
| `useRef` | Persists a value across renders without causing re-renders | Like a scratchpad that doesn't trigger alarms when you write on it |
| `framer-motion` | Smooth animations | Like a movie director that makes UI transitions look smooth |
| `useStore` | Global state management | Like a central bulletin board everyone reads from |
| `toast` | Pop-up notifications | Like a notification bell on your phone |

```javascript
// ===== LINE 9: COMPONENT DEFINITION =====
export default function Dashboard() {
```

**Question:** What does `export default` mean?
**Answer:** It makes this function available to other files. When `App.js` imports `Dashboard`, this is what it gets.

```javascript
// ===== LINE 10: STATE FROM STORE =====
const { code, language, setOutput, setProcessing, output } = useStore();
```

This destructures (extracts) specific values from the global store:
- `code` → The code the user typed in the editor
- `language` → Selected programming language (python, javascript, etc.)
- `setOutput` → Function to save AI results
- `setProcessing` → Function to toggle loading state
- `output` → The AI analysis results (or null if none)

```javascript
// ===== LINE 11: DEBOUNCE REF =====
const debounceRef = useRef(null);
```

Creates a mutable reference that survives re-renders. Currently unused in this snippet but available for debouncing auto-save.

```javascript
// ===== LINES 13-30: THE MAIN EXPLAIN FUNCTION =====
const handleExplain = useCallback(async () => {   // Create a memoized async function
    if (!code.trim()) {                            // If code is empty or whitespace...
      toast.error('Please write some code first'); // ...show error notification
      return;                                      // ...stop execution
    }
    
    setProcessing(true);                           // Show loading spinner
    
    try {
      const result = await explainCode(code, language);  // ⬅️ CALL BACKEND API
      setOutput(result);                          // Save result to global state
      
      saveCode(code, language).catch(() => {});   // Auto-save to history (ignore errors)
      
      toast.success('Analysis complete!');        // Show success notification
    } catch (err) {                               // If anything fails...
      toast.error(                                // ...show error message
        err.response?.data?.detail || 'Failed to analyze code. Please try again.'
      );
      setOutput(null);                            // Clear any stale output
    } finally {                                   // This ALWAYS runs (success or failure)
      setProcessing(false);                       // Hide loading spinner
    }
}, [code, language, setOutput, setProcessing]);   // Recreate only if these change
```

### Complete Flow of `handleExplain`:

```
        User clicks "Explain Code"
                  │
                  ▼
        ┌─────────────────────┐
        │ Is code empty?      │──YES──► Show error toast ──► STOP
        └─────────────────────┘
                  │ NO
                  ▼
        ┌─────────────────────┐
        │ setProcessing(true)  │──► Show loading spinner
        └─────────────────────┘
                  │
                  ▼
        ┌─────────────────────────────────────────┐
        │ explainCode(code, language)              │
        │   ↓                                     │
        │ POST /api/code/explain                  │
        │   ↓                                     │
        │ Backend receives request                │
        │   ↓                                     │
        │ AIService.analyze_code() called         │
        │   ↓                                     │
        │ Prompt built with code + language       │
        │   ↓                                     │
        │ Gemini/OpenAI API called                │
        │   ↓                                     │
        │ Response parsed & returned              │
        └─────────────────────────────────────────┘
                  │
          ┌───────┴────────┐
          ▼                ▼
       SUCCESS           ERROR
          │                │
          ▼                ▼
  setOutput(result)   toast.error(...)
  saveCode() async    setOutput(null)
  toast.success()         │
          │               │
          └───────┬───────┘
                  ▼
        ┌─────────────────────┐
        │ setProcessing(false) │──► Hide loading spinner
        └─────────────────────┘
                  │
                  ▼
          UI updates with AI output
```

```javascript
// ===== LINES 32-63: RENDER (JSX) =====
return (
    <div className="h-full flex flex-col">           // Full-height vertical layout
      
      {/* TOP BAR */}
      <div className="flex items-center justify-between px-6 py-3 ...">
        <div>
          <h1>Code Explainer</h1>
          <p>Paste your code below and let AI explain it</p>
        </div>
        <div className="flex items-center gap-3">
          {output && (                                 // If we have AI output...
            <span className="badge-green ...">         // ...show "Analyzed" badge
              <span className="w-1.5 h-1.5 rounded-full bg-accent-green" />
              Analyzed
            </span>
          )}
        </div>
      </div>

      {/* MAIN CONTENT AREA — SPLIT LAYOUT */}
      <div className="flex-1 flex gap-4 p-4 min-h-0 overflow-hidden">
        
        {/* LEFT: CODE EDITOR */}
        <div className="flex-1 min-w-0 flex flex-col">
          <CodeEditor onExplain={handleExplain} />     // Pass explain function as prop
        </div>

        {/* RIGHT: OUTPUT PANEL */}
        <div className="w-[500px] min-w-[400px] flex flex-col flex-shrink-0">
          <OutputPanel />                              // Display AI analysis results
        </div>
      </div>
    </div>
);
```

**Layout visualization:**

```
┌──────────────────────────────────────────────────────┐
│  Code Explainer                              Analyzed │  ← Top Bar
│  Paste your code below and let AI explain it          │
├───────────────────────────────┬──────────────────────┤
│                               │                      │
│  ┌─────────────────────┐      │  ┌────────────────┐  │
│  │                     │      │  │ AI Output      │  │
│  │   Monaco Editor     │      │  │                │  │
│  │   (Code Editor)     │      │  │ Explanation    │  │
│  │                     │      │  │ Walkthrough    │  │
│  │                     │      │  │ Concepts       │  │
│  │                     │      │  │ Complexity     │  │
│  │                     │      │  │ Flowchart      │  │
│  │                     │      │  │ ...            │  │
│  └─────────────────────┘      │  └────────────────┘  │
│                               │                      │
├───────────────────────────────┴──────────────────────┤
│  [Explain Code] button (in CodeEditor)                │
└──────────────────────────────────────────────────────┘
```

---

## 4. Frontend: OutputPanel.js (Key Sections)

This is the **most complex component** (587 lines). It displays 11 different views of the AI analysis.

### Tab System (Lines 45-57)

```javascript
const TABS = [
  { id: 'explanation', label: 'Explanation', icon: FiMessageSquare },
  { id: 'walkthrough', label: 'Walkthrough', icon: FiActivity },
  { id: 'concepts',   label: 'Concepts',     icon: FiBookOpen },
  { id: 'complexity', label: 'Complexity',   icon: FiBarChart2 },
  { id: 'pseudocode', label: 'Pseudocode',   icon: FiCode },
  { id: 'flowchart',  label: 'Flowchart',    icon: FiGitBranch },
  { id: 'variables',  label: 'Variables',    icon: FiEye },
  { id: 'inefficiencies', label: 'Issues',   icon: FiAlertTriangle },
  { id: 'improvements', label: 'Improvements', icon: FiZap },
  { id: 'quiz',       label: 'Quiz',        icon: FiHelpCircle },
  { id: 'notes',      label: 'Notes',       icon: FiFileText },
];
```

### Flowchart Generation — `generateFlowchart()` (Lines 92-151)

This converts the AI's `flowchart_nodes` into a Mermaid.js diagram definition.

```javascript
const generateFlowchart = () => {
    if (!output) return '';
    const nodes = output.flowchart_nodes || [];
    
    if (nodes.length > 0) {
      // PREFERRED: Use AI-generated flowchart nodes
      const lines = ['flowchart TD'];  // TD = Top-Down direction
      
      nodes.forEach((n) => {
        const label = n.label.replace(/"/g, '#quot;').substring(0, 50);  // Escape quotes
        const id = n.id.replace(/[^a-zA-Z0-9]/g, '_');  // Sanitize ID
        
        switch (n.type) {
          case 'start_end':       // Rounded rectangle for start/end
            lines.push(`    ${id}(["${label}"])`);
            break;
          case 'condition':       // Diamond shape for if/else
            lines.push(`    ${id}{"${label}"}`);
            if (n.branch_yes) lines.push(`    ${id} -->|Yes| ${n.branch_yes.replace(...)}`);
            if (n.branch_no) lines.push(`    ${id} -->|No| ${n.branch_no.replace(...)}`);
            break;
          case 'input_output':    // Parallelogram for I/O
            lines.push(`    ${id}[/"${label}"/]`);
            break;
          default:                // Rectangle for processes
            lines.push(`    ${id}["${label}"]`);
        }
      });
      
      // Connect nodes sequentially (if not already connected by conditions)
      nodes.forEach((n, i) => { /* ... connection logic ... */ });
      
      return lines.join('\n');  // Join into Mermaid definition string
    }
    
    // FALLBACK: Generate flowchart from line_by_line data
    // [similar logic for line-by-line based flowchart]
};
```

### Flowchart Rendering — `renderFlowchart()` (Lines 153-162)

```javascript
const renderFlowchart = async (definition) => {
    if (!flowchartRef.current) return;
    try {
      const id = 'flowchart-' + Date.now();  // Unique ID for each render
      const { svg } = await mermaid.render(id, definition);  // ⬅️ Mermaid converts to SVG
      flowchartRef.current.innerHTML = svg;   // Insert SVG into DOM
    } catch (err) {
      // Show error + raw definition as fallback
      flowchartRef.current.innerHTML = `<div class="text-red-400">Could not render flowchart.</div>
        <pre>${definition}</pre>`;
    }
};
```

**How Mermaid works:**
```
Text Definition:                    SVG Output:
─────────────────              ┌─────────────────────┐
flowchart TD                    │  ┌──────────────┐   │
  Start(["Start"])              │  │    Start     │   │
  Start --> Process             │  └──────┬───────┘   │
  Process(["Process"])          │         │           │
  Process --> End               │         ▼           │
  End(["End"])                  │  ┌──────────────┐   │
                                │  │   Process    │   │
                                │  └──────┬───────┘   │
                                │         │           │
                                │         ▼           │
                                │  ┌──────────────┐   │
                                │  │     End      │   │
                                │  └──────────────┘   │
                                └─────────────────────┘
```

### Concept Badge Colors (Lines 22-38)

```javascript
const CONCEPT_COLORS = {
  function_definition: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  parameters:         'bg-purple-500/20 text-purple-300 border-purple-500/30',
  return:             'bg-green-500/20 text-green-300 border-green-500/30',
  f_strings:          'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  loops:              'bg-red-500/20 text-red-300 border-red-500/30',
  conditionals:       'bg-amber-500/20 text-amber-300 border-amber-500/30',
  // ... more concepts
};
```

Each programming concept gets a unique color scheme, making it visually scannable.

### Speech Synthesis — `handleSpeak()` (Lines 183-204)

```javascript
const handleSpeak = () => {
    if (!window.speechSynthesis) {      // Check if browser supports it
      toast.error('Speech synthesis not supported');
      return;
    }
    if (isSpeaking) {                 // If already speaking → stop
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    
    const text = getTabContent();      // Get text from current tab
    const utterance = new SpeechSynthesisUtterance(text);  // Create speech object
    utterance.rate = 0.9;             // Speaking speed (0.1 to 10)
    utterance.pitch = 1;              // Voice pitch
    utterance.voice = window.speechSynthesis.getVoices()
        .find(v => v.lang.startsWith('en'));  // Find English voice
    utterance.onend = () => setIsSpeaking(false);  // Reset on end
    utterance.onerror = () => setIsSpeaking(false);  // Reset on error
    
    window.speechSynthesis.speak(utterance);  // ⬅️ Speak!
    setIsSpeaking(true);
};
```

### PDF Download — `handleDownloadPDF()` (Lines 172-181)

```javascript
const handleDownloadPDF = async () => {
    const { default: jsPDF } = await import('jspdf');  // ⬅️ Dynamic import (lazy load)
    const doc = new jsPDF();
    const text = getTabContent() || 'No content';
    const lines = doc.splitTextToSize(text, 180);  // Wrap text to fit page
    doc.setFontSize(10);
    doc.text(lines, 15, 20);  // Position: 15px left, 20px top
    doc.save(`codemind-${activeTab}.pdf`);  // Download with tab name
};
```

**Dynamic import** (`await import(...)`) means jsPDF is only loaded when the user clicks download, not on initial page load. This keeps the initial bundle smaller.

---

## 5. Database Models Explained

```python
class User(Base):          # Table: users
    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True)    # No duplicate usernames
    email = Column(String, unique=True)       # No duplicate emails
    hashed_password = Column(String)          # NEVER store plain passwords!
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

class CodeHistory(Base):   # Table: code_history
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))  # Links to user
    language = Column(String)
    code = Column(Text)           # The submitted code
    explanation = Column(Text)     # AI's full analysis
    created_at = Column(DateTime, server_default=func.now())

class SavedNote(Base):     # Table: saved_notes
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    code_history_id = Column(Integer, ForeignKey("code_history.id"))
    title = Column(String)
    content = Column(Text)
    created_at = Column(DateTime, server_default=func.now())

class InterviewQuestion(Base):  # Table: interview_questions
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    code = Column(Text)
    language = Column(String)
    questions = Column(Text)          # JSON string of questions
    created_at = Column(DateTime, server_default=func.now())
```

**Database Relationships (ER Diagram):**

```
┌─────────┐       ┌──────────────┐       ┌─────────────┐
│  users  │       │ code_history │       │ saved_notes │
├─────────┤       ├──────────────┤       ├─────────────┤
│ id (PK) │──┐    │ id (PK)      │──┐    │ id (PK)     │
│ username│  │    │ user_id (FK) │  │    │ user_id (FK)│
│ email   │  │    │ language     │  │    │ code_hist_id│
│ password│  │    │ code         │  │    │ title       │
│ is_active│ │    │ explanation  │  │    │ content     │
│ created │  │    │ created_at   │  │    │ created_at  │
└─────────┘  │    └──────────────┘  │    └─────────────┘
             │                      │
             │    ┌─────────────────┘
             │    │
             │    │    ┌─────────────────────┐
             └────┼────┤ interview_questions  │
                  │    ├─────────────────────┤
                  │    │ id (PK)             │
                  └────┤ user_id (FK)        │
                       │ code                │
                       │ language            │
                       │ questions           │
                       │ created_at          │
                       └─────────────────────┘
```

---

## 6. Related Questions

### Beginner Level
1. **What would happen if `explainCode()` API call fails?**
   - The `catch` block shows a toast error, calls `setOutput(null)` to clear stale data, and `setProcessing(false)` in `finally` ensures the spinner always stops.

2. **Why is `useCallback` used for `handleExplain`?**
   - It prevents the function from being recreated on every render. Only when `code`, `language`, `setOutput`, or `setProcessing` change does it recreate. This optimizes child component re-renders.

3. **What does `json.dumps()` do vs `json.loads()`?**
   - `json.dumps()` converts a Python dict → JSON string. `json.loads()` converts a JSON string → Python dict. Think of "dumps" as dumping out (serialize) and "loads" as loading in (deserialize).

### Intermediate Level
4. **Why does the mock response use `json.dumps()` on lines 7-60?**
   - The mock is stored as a JSON string (not a dict) so `_mock_response()` returns a string consistent with what `_call_gemini`/`_call_openai` would return. The `_parse_response` method then handles both string and dict inputs.

5. **How does the Strategy Pattern work in `_call_ai`?**
   - The `providers` dictionary maps provider names to method references. `providers.get(self.provider, self._call_gemini)` selects the right method by name. Adding a new AI provider (e.g., Anthropic) just means adding a `_call_anthropic` method and `"anthropic": self._call_anthropic` to the dict.

6. **Why does `renderFlowchart` use `Date.now()` in the Mermaid element ID?**
   - Mermaid requires unique IDs per render. Using the current timestamp ensures each re-render gets a different ID, preventing conflicts between old and new SVGs.

### Advanced Level
7. **How could you implement request caching for the AI service?**
   - Use a dictionary cache: `self._cache = {}` keyed by `hash(code + language)`. Before calling AI, check cache. On response, store in cache. Add TTL (time-to-live) to expire old entries.

8. **How would you make the speech synthesis support multiple languages?**
   - Add a language selector in Settings. Pass the selected language to `handleSpeak()` and use it in `getVoices().find(v => v.lang.startsWith(selectedLang))`. Map BCP-47 codes (e.g., 'hi' for Hindi, 'es' for Spanish).

9. **What are the security implications of the `_parse_response` regex patterns?**
   - The regex `r'\{.*\}'` with `re.DOTALL` could match unintended content if the AI response contains multiple JSON objects or nested braces. Using `re.DOTALL` makes `.` match newlines, which is needed but can be greedy. The fallback ordering (code fences first, then greedy match, then full string) minimizes risk.

---

## 7. Suggested Advanced Features

### Feature 1: Code Diff Viewer
- **What:** Show side-by-side or inline diff between original and improved code
- **Why:** Makes improvements visually obvious — users can see exactly what changed
- **Implementation:** Use `diff-match-patch` library or a React diff component

### Feature 2: Collaborative Sharing
- **What:** Generate shareable links with read-only view of analysis
- **Why:** Students can share their analysis with peers or instructors
- **Implementation:** Add a `share_id` UUID column to `CodeHistory`, create a public route

### Feature 3: Multi-File Project Analysis
- **What:** Upload entire projects (zip) and analyze cross-file dependencies
- **Why:** Real-world code exists in multiple files — analyzing just one snippet is limiting
- **Implementation:** Accept zip uploads, extract and analyze each file, show dependency graph

### Feature 4: AI Chat Assistant
- **What:** Follow-up chat after analysis — ask "what if I change X to Y?"
- **Why:** Passive reading is less effective than interactive learning
- **Implementation:** Add a chat panel that sends follow-up prompts to AI with context

### Feature 5: Code Execution Sandbox
- **What:** Run the code directly in the browser (Pyodide for Python, Sandpack for JS)
- **Why:** Seeing actual output alongside explanation confirms understanding
- **Implementation:** Use Pyodide (WebAssembly Python) or code-sandbox API

### Feature 6: Progress Tracking & Spaced Repetition
- **What:** Track which concepts the user has learned, schedule review reminders
- **Why:** Spaced repetition is proven to improve long-term retention
- **Implementation:** Store concept mastery levels in DB, use SM-2 algorithm for scheduling

### Feature 7: Visual Code Path Tracer
- **What:** Step through code execution with animated data flow visualization
- **Why:** Visual learners understand data flow better with animated arrows/traces
- **Implementation:** Use Framer Motion to animate flowchart nodes, highlighting the active step

### Feature 8: Export to Anki / Quizlet
- **What:** One-click export of study notes to Anki (APKG) or Quizlet format
- **Why:** Bridges the gap between learning and long-term memory tools
- **Implementation:** Generate APKG files using `genanki` Python library

### Feature 9: Team / Classroom Mode
- **What:** Teachers create assignments, students submit code, teacher sees analysis
- **Why:** Classroom adoption requires teacher oversight and assignment workflow
- **Implementation:** Add roles (teacher/student), assignment CRUD, submission tracking

### Feature 10: VS Code Extension
- **What:** Right-click code in VS Code → "Explain with CodeMind"
- **Why:** Developers spend most time in their editor — bringing AI there is natural
- **Implementation:** Create VS Code extension that calls the CodeMind API

---

## 8. How Everything Connects

### Full Request Lifecycle

```
  USER                          FRONTEND (React)                  BACKEND (FastAPI)                  AI PROVIDER
   │                                │                                │                                │
   │  1. Types code                 │                                │                                │
   │───────────────────────────────►│                                │                                │
   │                                │                                │                                │
   │  2. Clicks "Explain Code"      │                                │                                │
   │───────────────────────────────►│                                │                                │
   │                                │                                │                                │
   │                                │  3. POST /api/code/explain     │                                │
   │                                │───────────────────────────────►│                                │
   │                                │                                │                                │
   │                                │                                │  4. Format prompt with code    │
   │                                │                                │───────────────────────────────►│
   │                                │                                │                                │
   │                                │                                │  5. AI generates JSON response  │
   │                                │                                │◄───────────────────────────────┤
   │                                │                                │                                │
   │                                │                                │  6. Parse & validate JSON      │
   │                                │                                │                                │
   │                                │  7. Return CodeResponse        │                                │
   │                                │◄───────────────────────────────┤                                │
   │                                │                                │                                │
   │                                │  8. Save to history (async)    │                                │
   │                                │───────────────────────────────►│                                │
   │                                │                                │                                │
   │                                │  9. Render 11 tabs in          │                                │
   │                                │     OutputPanel                │                                │
   │                                │                                │                                │
   │  10. Sees analysis!            │                                │                                │
   │◄───────────────────────────────┤                                │                                │
   │                                │                                │                                │
   │  11. Clicks "Flowchart" tab    │                                │                                │
   │───────────────────────────────►│                                │                                │
   │                                │  12. generateFlowchart()       │                                │
   │                                │      → Mermaid definition      │                                │
   │                                │                                │                                │
   │                                │  13. renderFlowchart()         │                                │
   │                                │      → SVG via mermaid.render()│                                │
   │                                │                                │                                │
   │  14. Sees visual flowchart!    │                                │                                │
   │◄───────────────────────────────┤                                │                                │
```

### State Management Flow (Zustand)

```
                    ┌─────────────────────┐
                    │    useStore (Zustand)│
                    │                     │
                    │  auth:              │
                    │    token, username   │
                    │    isAuthenticated   │
                    │                     │
                    │  editor:            │
                    │    code ───────────────► Dashboard reads
                    │    language         │
                    │    output ─────────────► OutputPanel reads
                    │    isProcessing ────────► OutputPanel shows spinner
                    │                     │
                    │  actions:           │
                    │    login(token, user)──► Settings calls
                    │    logout()         │
                    │    setCode(code)──────► CodeEditor calls
                    │    setOutput(out)─────► Dashboard calls
                    │    setProcessing(b)───► Dashboard calls
                    └─────────────────────┘
                              │
                              │ localStorage: cm_token, cm_username
                              ▼
                    Survives browser refresh!
```

---

## Summary

| Layer | Technology | Key File | What It Does |
|-------|-----------|----------|-------------|
| **Frontend UI** | React 18 | `Dashboard.js` | Main page, coordinates editor + output |
| **Code Editor** | Monaco Editor | `CodeEditor.js` | Syntax-highlighted code input |
| **AI Output** | Custom tabs | `OutputPanel.js` | 11-tab display of AI analysis |
| **State** | Zustand | `store/index.js` | Global state management (auth, editor) |
| **API Client** | Axios | `services/api.js` | HTTP requests to backend |
| **Backend API** | FastAPI | `routes/code.py` | REST endpoints for analysis |
| **AI Service** | Gemini/OpenAI | `services/ai_service.py` | AI provider integration |
| **Prompts** | Template strings | `utils/prompts.py` | AI instruction templates |
| **Auth** | JWT | `routes/auth.py` | Register/login with tokens |
| **Database** | SQLite/SQLAlchemy | `models/` | Persistent storage |
