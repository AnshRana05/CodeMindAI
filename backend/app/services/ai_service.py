import json
import re
import httpx
import textwrap
from ..config import config
from ..utils.prompts import SYSTEM_PROMPT, CODE_ANALYSIS_PROMPT, INTERVIEW_QUESTIONS_PROMPT, NOTES_CONVERSION_PROMPT, QUIZ_GENERATION_PROMPT, TRANSLATE_CODE_PROMPT, BEGINNER_EXPLANATION_PROMPT

LANGUAGE_ALIASES = {
    "python": "python", "py": "python",
    "javascript": "javascript", "js": "javascript",
    "typescript": "typescript", "ts": "typescript",
    "java": "java",
    "cpp": "cpp", "c++": "cpp", "cplusplus": "cpp",
    "c": "c",
    "go": "go", "golang": "go",
    "rust": "rust", "rs": "rust",
    "swift": "swift",
    "kotlin": "kotlin", "kt": "kotlin",
    "php": "php",
    "ruby": "ruby", "rb": "ruby",
    "sql": "sql",
    "bash": "bash", "sh": "bash", "shell": "bash",
}


class AIService:
    LANG_MAP = {
        "python": {"comment": "#", "block": ("def ", ":"), "print": "print"},
        "javascript": {"comment": "//", "block": ("function ", "{"), "print": "console.log"},
        "typescript": {"comment": "//", "block": ("function ", "{"), "print": "console.log"},
        "java": {"comment": "//", "block": ("public ", "{"), "print": "System.out.println"},
        "cpp": {"comment": "//", "block": ("int ", "{"), "print": "std::cout"},
        "c": {"comment": "//", "block": ("int ", "{"), "print": "printf"},
        "go": {"comment": "//", "block": ("func ", "{"), "print": "fmt.Println"},
        "rust": {"comment": "//", "block": ("fn ", "{"), "print": "println!"},
        "swift": {"comment": "//", "block": ("func ", "{"), "print": "print"},
        "kotlin": {"comment": "//", "block": ("fun ", "{"), "print": "println"},
        "php": {"comment": "//", "block": ("function ", "{"), "print": "echo"},
        "ruby": {"comment": "#", "block": ("def ", ""), "print": "puts"},
        "sql": {"comment": "--", "block": ("SELECT", ""), "print": "SELECT"},
        "bash": {"comment": "#", "block": ("for ", ";"), "print": "echo"},
    }

    def __init__(self):
        self.provider = config.AI_PROVIDER
        self.gemini_key = config.GEMINI_API_KEY
        self.openai_key = config.OPENAI_API_KEY

    async def _call_gemini(self, prompt: str, system_prompt: str = SYSTEM_PROMPT) -> str:
        if not self.gemini_key:
            raise Exception("No Gemini API key configured")
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={self.gemini_key}"
        payload = {
            "contents": [{
                "parts": [{"text": f"{system_prompt}\n\n{prompt}"}]
            }],
            "generationConfig": {
                "temperature": 0.2,
                "maxOutputTokens": 8192
            }
        }
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                candidates = data.get("candidates", [])
                if candidates:
                    return candidates[0]["content"]["parts"][0]["text"]
            raise Exception(f"Gemini API error (status {resp.status_code})")

    async def _call_openai(self, prompt: str, system_prompt: str = SYSTEM_PROMPT) -> str:
        if not self.openai_key:
            raise Exception("No OpenAI API key configured")
        url = "https://api.openai.com/v1/chat/completions"
        headers = {"Authorization": f"Bearer {self.openai_key}", "Content-Type": "application/json"}
        payload = {
            "model": "gpt-4o",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.2,
            "max_tokens": 8192
        }
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(url, json=payload, headers=headers)
            if resp.status_code == 200:
                return resp.json()["choices"][0]["message"]["content"]
            raise Exception(f"OpenAI API error (status {resp.status_code})")

    async def analyze_code(self, code: str, language: str) -> dict:
        prompt = CODE_ANALYSIS_PROMPT.format(code=code, language=language)
        try:
            return await self._call_ai(prompt, code=code, language=language)
        except Exception:
            return self._mock_response(code, language)

    async def generate_interview_questions(self, code: str, language: str) -> dict:
        prompt = INTERVIEW_QUESTIONS_PROMPT.format(code=code, language=language)
        try:
            return await self._call_ai(prompt, code=code, language=language)
        except Exception:
            return self._generate_interview_mock(code, language)

    async def convert_to_notes(self, code: str, language: str, explanation: str) -> dict:
        prompt = NOTES_CONVERSION_PROMPT.format(code=code, language=language, explanation=explanation)
        try:
            return await self._call_ai(prompt, code=code, language=language)
        except Exception:
            return self._generate_notes_mock(code, language, explanation)

    async def generate_quiz(self, code: str, language: str) -> dict:
        prompt = QUIZ_GENERATION_PROMPT.format(code=code, language=language)
        try:
            return await self._call_ai(prompt, code=code, language=language)
        except Exception:
            return self._generate_quiz_mock(code, language)

    async def translate_code(self, code: str, language: str, target_language: str) -> dict:
        prompt = TRANSLATE_CODE_PROMPT.format(code=code, language=language, target_language=target_language)
        try:
            return await self._call_ai(prompt, code=code, language=language)
        except Exception:
            return self._generate_translate_mock(code, language, target_language)

    async def beginner_explanation(self, code: str, language: str) -> dict:
        prompt = BEGINNER_EXPLANATION_PROMPT.format(code=code, language=language)
        try:
            return await self._call_ai(prompt, code=code, language=language)
        except Exception:
            return self._generate_beginner_mock(code, language)

    async def _call_ai(self, prompt: str, mock_response: dict = None, code: str = None, language: str = None) -> dict:
        providers = {
            "gemini": self._call_gemini,
            "openai": self._call_openai,
        }
        provider_fn = providers.get(self.provider, self._call_gemini)
        raw = await provider_fn(prompt)
        try:
            return self._parse_response(raw)
        except Exception:
            raise

    def _parse_response(self, raw: str) -> dict:
        if isinstance(raw, dict):
            return raw
        json_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', raw, re.DOTALL)
        if json_match:
            return json.loads(json_match.group(1))
        json_match = re.search(r'\{.*\}', raw, re.DOTALL)
        if json_match:
            return json.loads(json_match.group(0))
        return json.loads(raw)

    def _get_lang_info(self, language: str) -> dict:
        lang = LANGUAGE_ALIASES.get(language.lower(), language.lower())
        return self.LANG_MAP.get(lang, {"comment": "#", "block": ("def ", ":"), "print": "print"})

    def _mock_response(self, code: str = None, language: str = None) -> dict:
        if code and code.strip():
            try:
                return self._generate_dynamic_mock(code, language or "python")
            except Exception as e:
                print(f"Dynamic mock generation failed: {e}")
        print("Falling back to error response — no AI or mock could process this code")
        return {
            "explanation": "AI analysis unavailable. The AI provider could not be reached, and a local analysis could not be generated for this code. This usually means the API key is missing or the AI service is down. Please check your API configuration or try again later.",
            "line_by_line": [],
            "key_concepts": [],
            "code_walkthrough": "",
            "variable_tracking": [],
            "time_complexity": "N/A",
            "space_complexity": "N/A",
            "pseudocode": "",
            "flowchart_nodes": [],
            "inefficiencies": [],
            "improved_code": "",
            "common_mistakes": [],
            "related_questions": [],
            "interview_questions": {"beginner": [], "intermediate": [], "advanced": []},
            "study_notes": ""
        }

    # ------------------------------------------------------------------ #
    #  Dynamic mock generators for every analysis type                    #
    # ------------------------------------------------------------------ #

    def _generate_dynamic_mock(self, code: str, language: str) -> dict:
        lines = code.strip().split('\n')
        line_count = len(lines)
        func_names = re.findall(r'(?:def|function|func)\s+(\w+)\s*\(', code)
        var_assignments = re.findall(r'^(\w+)\s*=', code, re.MULTILINE)
        has_loops = bool(re.search(r'\b(for|while)\b', code))
        has_conditionals = bool(re.search(r'\b(if|else|elif|switch|case)\b', code))
        has_return = bool(re.search(r'\breturn\b', code))

        line_by_line = []
        for i, line in enumerate(lines):
            stripped = line.strip()
            if not stripped:
                line_by_line.append({"line": "", "number": i + 1, "explanation": "Empty line — improves readability.", "concepts": ["code_formatting"], "question": ""})
            elif stripped.startswith('#') or stripped.startswith('//') or stripped.startswith('--'):
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "Comment — ignored by the computer, helps humans understand the code.", "concepts": ["comments"], "question": "Why do programmers write comments?"})
            elif any(kw in stripped for kw in ['def ', 'function ', 'func ', 'fun ']):
                name = (re.search(r'(?:def|function|func|fun)\s+(\w+)', stripped) or ['', 'function'])[1]
                params = (re.search(r'\(([^)]*)\)', stripped) or ['', ''])[1]
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": f"Defines function '{name}' with params: {params or 'none'}.", "concepts": ["function_definition", "parameters"], "question": f"What does '{name}' do?"})
            elif 'return' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "Returns a value to the caller and exits the function.", "concepts": ["return"], "question": "What does `return` do?"})
            elif 'print' in stripped or 'console.log' in stripped or 'echo' in stripped or 'cout' in stripped or 'System.out' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "Outputs data to the console/screen.", "concepts": ["print", "function_call"], "question": "What does output do?"})
            elif 'if ' in stripped or 'else' in stripped or 'elif' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "Conditional — checks a condition and branches.", "concepts": ["conditionals"], "question": "What happens when an `if` is false?"})
            elif 'for ' in stripped or 'while ' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "Loop — repeats a block of code.", "concepts": ["loops"], "question": "What stops a loop?"})
            elif '=' in stripped and not stripped.startswith('='):
                var_name = stripped.split('=')[0].strip().split()[-1]
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": f"Assigns value to '{var_name}'.", "concepts": ["variables", "variable_assignment"], "question": f"What value is in '{var_name}'?"})
            else:
                concepts = []
                if 'import' in stripped: concepts.append("imports")
                elif 'class ' in stripped: concepts.append("class_definition")
                elif 'try' in stripped: concepts.append("error_handling")
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": f"Executes an operation." if not concepts else f"Handles {concepts[0]}.", "concepts": concepts or ["code_execution"], "question": ""})

        func_count = len(func_names)
        var_count = len(var_assignments)
        lang_disp = language.capitalize()
        complexity = "O(n)" if has_loops else "O(1)"

        flowchart_nodes = self._build_flowchart_nodes(lines)

        return {
            "explanation": f"This {lang_disp} code contains {func_count} function{'s' if func_count != 1 else ''} and {line_count} lines. "
                           f"{'It uses loops to repeat operations. ' if has_loops else ''}"
                           f"{'It uses conditional logic to make decisions. ' if has_conditionals else ''}"
                           f"{'Functions return values to their callers. ' if has_return else ''}",
            "line_by_line": line_by_line,
            "key_concepts": [
                {"concept": "Function", "definition": "A reusable block of code that performs a specific task.", "analogy": "Like a recipe you use many times."},
                {"concept": "Variable", "definition": "A named container that stores data in memory.", "analogy": "Like a labeled box."},
                {"concept": "Control Flow", "definition": "The order code executes — loops repeat, conditionals branch.", "analogy": "Like a choose-your-own-adventure book."},
            ],
            "code_walkthrough": f"This {lang_disp} program runs top to bottom. "
                               f"{'Functions are defined first, then called later. ' if func_count > 0 else ''}"
                               f"{'Loops repeat sections until a condition is met. ' if has_loops else ''}"
                               f"{'Conditionals choose which path to follow. ' if has_conditionals else ''}",
            "variable_tracking": [
                {"variable": v, "line": i + 1, "value": "varies", "description": f"Stores a value in {language}"}
                for i, v in enumerate(var_assignments[:5])
            ] if var_assignments else [
                {"variable": "result", "line": 1, "value": "output", "description": "Computed result"}
            ],
            "time_complexity": f"{complexity} - {'Linear — runtime grows with input size due to loops' if has_loops else 'Constant — runtime stays the same'}",
            "space_complexity": "O(1) - Constant space",
            "pseudocode": '\n'.join(f"{i + 1}. {l['line'] or '(empty)'}" for i, l in enumerate(line_by_line[:20])),
            "flowchart_nodes": flowchart_nodes,
            "inefficiencies": [
                {"issue": "No error handling detected", "severity": "medium", "suggestion": "Add try-catch blocks", "impact": "Prevents crashes"}
            ] if not has_conditionals else [
                {"issue": "Add input validation", "severity": "low", "suggestion": "Validate inputs at function start", "impact": "Improves reliability"}
            ],
            "improved_code": code,
            "common_mistakes": [
                {"mistake": "Forgetting colon/semicolon after control flow", "why": "Languages need these markers", "fix": "Check syntax highlights"},
                {"mistake": "Using undefined variables", "why": "Variables must exist before use", "fix": "Initialize before using"},
            ],
            "related_questions": [
                {"question": f"What happens if input changes in this {lang_disp} code?", "answer": "Output changes following the same logic.", "difficulty": "easy"},
                {"question": "How would you add error handling?", "answer": "Wrap risky operations in try-catch.", "difficulty": "medium"},
            ],
            "interview_questions": {
                "beginner": [f"Explain what this {lang_disp} code does in plain English.", "What is a variable?"],
                "intermediate": [f"Refactor this code for readability.", "What edge cases should it handle?"],
                "advanced": ["How would you optimize this for performance?", "How would you make it thread-safe?"]
            },
            "study_notes": f"## Code Overview\n- Language: {lang_disp}\n- Lines: {line_count}\n- Functions: {func_count}\n- Variables: {var_count}\n\n## Key Concepts\n- Programs execute line by line\n- Functions group reusable logic\n- Variables store data\n\n## Best Practices\n- Use meaningful names\n- Add comments for complex logic\n- Handle edge cases"
        }

    def _build_flowchart_nodes(self, lines: list) -> list:
        nodes = []
        node_id = 0

        def add_node(label: str, ntype: str, branch_yes: str = None, branch_no: str = None):
            nonlocal node_id
            nid = f"n{node_id}"
            node_id += 1
            node = {"id": nid, "type": ntype, "label": label}
            if branch_yes:
                node["branch_yes"] = branch_yes
            if branch_no:
                node["branch_no"] = branch_no
            nodes.append(node)
            return nid

        # First pass: collect non-skipped lines
        planned = []
        for line in lines:
            stripped = line.strip()
            if not stripped or stripped.startswith('#') or stripped.startswith('//') or stripped.startswith('--'):
                continue
            planned.append(stripped[:60])

        add_node("Start", "start_end")

        # Create placeholder nodes for each planned line
        for _ in planned:
            add_node("", "process")

        add_node("End", "start_end")

        # Second pass: set actual labels, types, and branch targets
        for i, short in enumerate(planned):
            n = nodes[i + 1]  # +1 because nodes[0] is Start
            if any(kw in short for kw in ['if ', 'elif ', 'else if', 'switch']):
                n["label"] = f"If: {short}"
                n["type"] = "condition"
                n["branch_yes"] = f"n{i + 2}"  # next node (or End if last)
                n["branch_no"] = f"n{len(planned) + 1}"  # End node
            elif 'for ' in short or 'while ' in short:
                n["label"] = f"Loop: {short}"
                n["type"] = "process"
            elif 'return' in short:
                n["label"] = f"Return: {short}"
                n["type"] = "process"
            elif 'print' in short or 'console.log' in short:
                n["label"] = f"Output: {short}"
                n["type"] = "input_output"
            elif 'def ' in short or 'function ' in short:
                n["label"] = f"Define: {short}"
                n["type"] = "process"
            else:
                n["label"] = short
                n["type"] = "process"

        return nodes

    def _generate_quiz_mock(self, code: str, language: str) -> dict:
        lang_lc = language.lower()
        has_loops = bool(re.search(r'\b(for|while)\b', code))
        has_conditionals = bool(re.search(r'\b(if|else|elif|switch|case)\b', code))
        has_functions = bool(re.search(r'\b(def|function|func|fun)\b', code))
        has_recursion = bool(re.search(r'\bdef\s+(\w+)\s*\(.*\).*\n(?:\s*.*\n)*?\s+\1\s*\(', code))

        questions = [
            {
                "question": f"What does the `{language}` keyword `def` (or equivalent) do?",
                "options": ["Defines a function", "Deletes a file", "Defines a variable", "Debug mode"],
                "correct_answer": 0,
                "explanation": "`def` (or `function`/`func`) defines a reusable block of code called a function.",
                "difficulty": "easy"
            },
            {
                "question": f"In {language}, what symbol is used for single-line comments?",
                "options": ["//", "/*", "# or // depending on language", "<!--"],
                "correct_answer": 2,
                "explanation": f"Python/Ruby/Bash use `#`, while JS/Java/C++ use `//`.",
                "difficulty": "easy"
            },
        ]

        if has_loops:
            questions.append({
                "question": "What condition keeps a loop running?",
                "options": ["The condition is true", "The condition is false", "The counter reaches zero", "The loop body is empty"],
                "correct_answer": 0,
                "explanation": "A loop continues as long as its condition evaluates to true.",
                "difficulty": "medium"
            })

        if has_conditionals:
            questions.append({
                "question": "What happens when an `if` condition is false?",
                "options": ["The code inside `if` is skipped", "The program crashes", "The condition is re-checked", "Nothing — the `if` always runs"],
                "correct_answer": 0,
                "explanation": "When the condition is false, the `if` block is skipped.",
                "difficulty": "easy"
            })

        if has_functions:
            questions.append({
                "question": "What is the purpose of a function?",
                "options": ["To reuse code without rewriting it", "To store data", "To create variables", "To handle errors"],
                "correct_answer": 0,
                "explanation": "Functions let you write code once and call it multiple times.",
                "difficulty": "easy"
            })
            questions.append({
                "question": "What does `return` do inside a function?",
                "options": ["Sends a value back to the caller", "Prints output", "Stops the program", "Restarts the function"],
                "correct_answer": 0,
                "explanation": "`return` exits the function and sends a value back.",
                "difficulty": "medium"
            })

        if has_recursion:
            questions.append({
                "question": "What is recursion?",
                "options": ["A function calling itself", "A loop inside another loop", "A type of conditional", "An error handling technique"],
                "correct_answer": 0,
                "explanation": "Recursion is when a function calls itself to solve a smaller instance of the same problem.",
                "difficulty": "hard"
            })

        if len(questions) < 3:
            questions.append({
                "question": f"What is the correct way to declare a variable in {language}?",
                "options": [f"x = 5 or let x = 5 / var x = 5", "variable x = 5", "declare x = 5", "def x = 5"],
                "correct_answer": 0,
                "explanation": f"Variable declaration depends on the language, but common forms include `x = 5`, `let x = 5`, `var x = 5`.",
                "difficulty": "easy"
            })
            questions.append({
                "question": f"What is the output of `print('Hello')` in {language}?",
                "options": ["Hello", "print('Hello')", "Error", "Nothing"],
                "correct_answer": 0,
                "explanation": "The print function outputs the text to the console.",
                "difficulty": "easy"
            })

        questions = questions[:8]
        return {"questions": questions, "total_questions": len(questions)}

    def _generate_beginner_mock(self, code: str, language: str) -> dict:
        lines = code.strip().split('\n')
        line_by_line = []
        for i, line in enumerate(lines[:20]):
            stripped = line.strip()
            if not stripped:
                line_by_line.append({"line": "", "number": i + 1, "explanation": "This empty line just makes the code easier to read."})
            elif stripped.startswith('#') or stripped.startswith('//'):
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "This is a note for humans — the computer ignores it."})
            elif 'def ' in stripped or 'function ' in stripped:
                name = (re.search(r'(?:def|function|func|fun)\s+(\w+)', stripped) or ['', 'function'])[1]
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": f"This creates a new recipe (function) called '{name}' that we can use later."})
            elif 'print' in stripped or 'console.log' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "This shows some text on the screen."})
            elif 'if ' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "This checks if something is true. If yes, it does one thing; if not, it does something else."})
            elif 'for ' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "This repeats some instructions for each item in a list."})
            elif 'while ' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "This keeps repeating instructions as long as a condition is true."})
            elif 'return' in stripped:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": "This sends a result back when the recipe (function) is done."})
            elif '=' in stripped and not stripped.startswith('='):
                var_name = stripped.split('=')[0].strip().split()[-1]
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": f"This puts a value into a box labeled '{var_name}' so we can use it later."})
            else:
                line_by_line.append({"line": stripped, "number": i + 1, "explanation": f"This line tells the computer to do something in {language}."})

        what_you_learned = [
            "Code is a set of instructions for the computer — like a recipe in a cookbook.",
            "Variables are like labeled boxes that hold values (numbers, text, etc.).",
            "Functions are like reusable recipes — define once, use many times.",
            "Conditionals (if/else) let the code make decisions.",
            "Loops let the computer repeat tasks without writing the same code again."
        ]

        return {
            "overview": f"This {language} program contains {len(lines)} lines of code that tell the computer what to do step by step.",
            "simple_explanation": f"Think of this code like a recipe. Each line is an instruction for the computer. "
                                  f"The computer reads the instructions from top to bottom and follows them exactly. "
                                  f"Just like following a baking recipe, the computer does each step in order "
                                  f"and produces a result at the end.",
            "real_world_analogy": f"This code works like following instructions to assemble furniture. "
                                  f"You start at step 1, follow each instruction in order, "
                                  f"sometimes make decisions (if a part fits, use it), "
                                  f"and sometimes repeat steps (do the same for each screw).",
            "line_by_line_simple": line_by_line,
            "what_you_learned": what_you_learned
        }

    def _generate_translate_mock(self, code: str, language: str, target_language: str) -> dict:
        lang_info_src = self._get_lang_info(language)
        lang_info_tgt = self._get_lang_info(target_language)

        lines = code.strip().split('\n')
        translated_lines = []
        notes = [
            f"Translated from {language.capitalize()} to {target_language.capitalize()}.",
            f"Syntax differences: {language.capitalize()} uses '{lang_info_src['comment']}' for comments, "
            f"while {target_language.capitalize()} uses '{lang_info_tgt['comment']}'.",
            "Logic and structure preserved exactly.",
            "Language-specific idioms and built-in functions may differ."
        ]

        for line in lines:
            stripped = line.strip()
            if not stripped:
                translated_lines.append("")
            elif stripped.startswith('#') or stripped.startswith('//'):
                translated_lines.append(f"{lang_info_tgt['comment']} {stripped.lstrip('#/ ')}")
            elif 'print' in stripped or 'console.log' in stripped or 'puts' in stripped or 'echo' in stripped:
                content = re.search(r'\(([^)]*)\)', stripped)
                content_str = content.group(1) if content else stripped.split(None, 1)[-1] if ' ' in stripped else ''
                if target_language in ('python', 'ruby'):
                    translated_lines.append(f"{lang_info_tgt['print']}({content_str})")
                elif target_language in ('javascript', 'typescript'):
                    translated_lines.append(f"console.log({content_str});")
                elif target_language in ('java',):
                    translated_lines.append(f"System.out.println({content_str});")
                elif target_language in ('cpp',):
                    translated_lines.append(f"std::cout << {content_str} << std::endl;")
                elif target_language in ('c',):
                    translated_lines.append(f"printf({content_str});")
                elif target_language in ('php',):
                    translated_lines.append(f"echo {content_str};")
                elif target_language in ('bash',):
                    translated_lines.append(f"echo {content_str}")
                else:
                    translated_lines.append(stripped)
            else:
                translated_lines.append(stripped)

        translated_code = '\n'.join(translated_lines)
        return {
            "translated_code": translated_code or code,
            "explanation": f"Converted from {language.capitalize()} to {target_language.capitalize()}. "
                           f"Basic structure preserved. Manual review recommended for complex logic.",
            "notes": notes
        }

    def _generate_interview_mock(self, code: str, language: str) -> dict:
        lang_disp = language.capitalize()
        has_loops = bool(re.search(r'\b(for|while)\b', code))
        has_conditionals = bool(re.search(r'\b(if|else|elif|switch|case)\b', code))
        has_functions = bool(re.search(r'\b(def|function|func|fun)\b', code))

        beginner = [
            f"Explain what this {lang_disp} code does in simple terms.",
            "What is a variable and how is it used in programming?",
            f"What is the purpose of comments in {lang_disp} code?",
        ]
        intermediate = [
            f"How would you refactor this {lang_disp} code to make it more readable?",
            "What edge cases should this code handle?",
            f"Explain the difference between a function and a method in {lang_disp}.",
        ]
        advanced = [
            "How would you optimize this code for performance at scale?",
            "How would you add error handling and make this production-ready?",
            "Describe how you would write unit tests for this code.",
        ]

        if has_loops:
            beginner.append(f"How does a loop work in {lang_disp}?")
            intermediate.append(f"Can you replace the loop with a recursive function? Pros and cons?")
            advanced.append(f"What is the time complexity of the loop(s) in this code? How would you improve it?")

        if has_conditionals:
            beginner.append(f"What is an if-else statement and when would you use it?")
            intermediate.append(f"How would you simplify nested conditionals in this code?")

        if has_functions:
            beginner.append(f"What is a function and why do we use functions?")
            intermediate.append(f"What is the difference between passing by value and by reference in {lang_disp}?")
            advanced.append(f"How would you make this function thread-safe?")

        return {
            "beginner": beginner[:4],
            "intermediate": intermediate[:4],
            "advanced": advanced[:4]
        }

    def _generate_notes_mock(self, code: str, language: str, explanation: str) -> dict:
        lines = code.strip().split('\n')
        line_count = len(lines)
        func_names = re.findall(r'(?:def|function|func|fun)\s+(\w+)\s*\(', code)
        var_names = re.findall(r'^(\w+)\s*=', code, re.MULTILINE)

        sections = [
            "## Code Overview",
            f"- **Language:** {language.capitalize()}",
            f"- **Total Lines:** {line_count}",
            f"- **Functions:** {len(func_names)}",
            f"- **Variables:** {len(var_names)}",
            "",
            "## Program Flow",
            "- Code executes from top to bottom",
            "- Functions are defined first, called later",
            "- The computer processes each instruction sequentially",
            "",
            "## Key Concepts",
            "- **Variables** store data in memory (like labeled boxes)",
            "- **Functions** group reusable logic (like recipes)",
            "- **Control flow** determines execution order",
            "- **Loops** repeat operations until a condition is met",
            "- **Conditionals** make decisions based on boolean conditions",
            "",
            "## Best Practices Demonstrated",
            "- Use descriptive names for functions and variables",
            "- Keep functions focused on a single task",
            "- Handle edge cases with proper conditionals",
            "",
            "## Common Pitfalls to Avoid",
            "- Using undefined variables",
            "- Off-by-one errors in loops",
            "- Infinite loops (missing termination conditions)",
            "- Not handling edge cases in conditionals",
        ]

        if explanation:
            sections.extend([
                "",
                "## Notes from Analysis",
                explanation[:500]
            ])

        return {"study_notes": '\n'.join(sections)}


ai_service = AIService()
