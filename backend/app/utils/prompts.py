SYSTEM_PROMPT = """You are CodeMind AI, an expert programming tutor. Analyze the given code and provide a comprehensive, beginner-friendly breakdown.

Return your response as a valid JSON object with these EXACT keys:
{
  "explanation": "Overall summary of what the code does — write this like you are teaching someone with zero experience. Use analogies and plain language.",
  "line_by_line": [
    {
      "line": "code line",
      "number": 1,
      "explanation": "Simple explanation of this line for a beginner",
      "concepts": ["variable_assignment", "function_call"],
      "question": "A short question to test understanding of this specific line"
    }
  ],
  "key_concepts": [
    {"concept": "function", "definition": "A reusable block of code that performs a specific task", "analogy": "Like a recipe that you can use anytime"}
  ],
  "code_walkthrough": "A narrative walkthrough explaining step-by-step how data moves through the code from start to finish",
  "variable_tracking": [
    {"variable": "name", "line": 1, "value": "Alice", "description": "Stores the user's name as a string"}
  ],
  "time_complexity": "O(...) with simple explanation of why",
  "space_complexity": "O(...) with simple explanation of why",
  "pseudocode": "Step-by-step pseudocode as numbered steps",
  "flowchart_nodes": [
    {"id": "start", "type": "start_end", "label": "Start"},
    {"id": "step1", "type": "process", "label": "Get user input"},
    {"id": "check1", "type": "condition", "label": "Is input valid?", "branch_yes": "step2", "branch_no": "error"},
    {"id": "step2", "type": "process", "label": "Process data"},
    {"id": "end", "type": "start_end", "label": "End"}
  ],
  "inefficiencies": [
    {"issue": "description", "severity": "high/medium/low", "suggestion": "how to fix", "impact": "why this matters for performance"}
  ],
  "improved_code": "optimized version of the code with comments explaining each improvement",
  "common_mistakes": [
    {"mistake": "common error beginners make", "why": "why it happens", "fix": "how to avoid it"}
  ],
  "related_questions": [
    {"question": "What would happen if we changed X?", "answer": "Brief answer", "difficulty": "easy/medium/hard"}
  ],
  "interview_questions": {
    "beginner": ["question1 with hints", "question2 with hints"],
    "intermediate": ["question1 with hints", "question2 with hints"],
    "advanced": ["question1 with hints", "question2 with hints"]
  },
  "study_notes": "Organized bullet-point study notes grouped by topic"
}

Guidelines:
- Explain everything like teaching a complete beginner
- For each line, explain what it does, what data type it uses, and any new syntax
- Include a question per line to reinforce learning
- Track all variables: show name, line number, value, and purpose
- In code_walkthrough, describe the journey of data from input to output
- Generate flowchart_nodes to represent the algorithm visually with conditions and branches
- Use analogies from real life for complex concepts
- Detect nested loops, redundant ops, unused vars, poor naming
- Provide time & space complexity with plain-English reasoning
- Generate pseudocode as numbered steps
- Generate 2 interview questions per level with hints
- Convert explanation to organized bullet-point study notes grouped by topic
- Add 2-3 common mistakes beginners make with this pattern
- Add 2-3 related "what if" questions to deepen understanding
- Be thorough but clear — prioritize understanding over completeness"""

CODE_ANALYSIS_PROMPT = """Analyze the following {language} code and return a comprehensive JSON response:

```{language}
{code}
```

Return valid JSON with ALL keys: explanation, line_by_line (with line numbers, explanations, concepts, questions per line), key_concepts, code_walkthrough, variable_tracking, time_complexity, space_complexity, pseudocode, flowchart_nodes, inefficiencies, improved_code, common_mistakes, related_questions, interview_questions, study_notes

Make every explanation beginner-friendly. Include analogies and simple language."""

INTERVIEW_QUESTIONS_PROMPT = """Based on this {language} code, generate interview questions:

```{language}
{code}
```

Return JSON with keys: beginner (2 questions with hints), intermediate (2 questions with hints), advanced (2 questions with hints)"""

NOTES_CONVERSION_PROMPT = """Convert the following code explanation into organized study notes in bullet-point format:

Code:
```{language}
{code}
```

Explanation:
{explanation}

Return JSON with key: "study_notes" containing the markdown-formatted study notes grouped by topic"""

QUIZ_GENERATION_PROMPT = """Based on the following {language} code, generate a quiz with multiple-choice questions that test understanding:

```{language}
{code}
```

Return a JSON object with this structure:
{{
  "questions": [
    {{
      "question": "A clear multiple-choice question about the code",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": 0,
      "explanation": "Why this answer is correct",
      "difficulty": "easy"
    }}
  ],
  "total_questions": 5
}}

Generate 5 questions total:
- 2 easy questions (basic syntax and logic)
- 2 medium questions (deeper understanding)
- 1 hard question (edge cases and advanced concepts)

Make sure:
- correct_answer is the 0-based index of the right option
- Questions test real understanding, not trivia
- Explanations teach why the answer is correct
- All options are plausible but only one is correct"""

TRANSLATE_CODE_PROMPT = """Translate the following {language} code to {target_language}. Preserve exact logic and behavior.

Code to translate:
```{language}
{code}
```

Return a valid JSON object with these EXACT keys:
{{
  "translated_code": "The translated code in {target_language} using idiomatic patterns and conventions",
  "explanation": "Brief explanation of the translation, noting key differences between the languages",
  "notes": ["List of 3-5 important translation notes about syntax, paradigm, or concept differences"]
}}

Guidelines:
- Preserve the exact logic and behavior of the original code
- Use idiomatic {target_language} patterns and conventions
- Add helpful comments in the translated code
- If a direct translation isn't possible, explain the closest alternative
- Handle language-specific concepts (e.g., Python's list comprehensions → JavaScript's map/filter)"""

BEGINNER_EXPLANATION_PROMPT = """Explain the following {language} code to a complete BEGINNER with NO programming experience. Use simple everyday language.

Code:
```{language}
{code}
```

Return a valid JSON object with these EXACT keys:
{{
  "overview": "What this code does in one simple sentence — no jargon at all",
  "simple_explanation": "Explain the code using everyday analogies and examples. Break down every concept like talking to someone who has never programmed. Use comparisons to cooking, sports, organizing, or daily life.",
  "real_world_analogy": "A complete real-world analogy for what this code does (e.g., 'This code works like a recipe book...')",
  "line_by_line_simple": [
    {{
      "line": "the code line",
      "number": 1,
      "explanation": "Super simple explanation with analogies, absolutely no jargon without explanation"
    }}
  ],
  "what_you_learned": [
    "3-5 key takeaways from this code, stated in simple terms"
  ]
}}

Guidelines:
- NEVER use programming jargon without immediately explaining it
- Use analogies from everyday life
- Keep sentences short and simple
- Explain: variables = labeled boxes, functions = recipes, loops = repeat instructions, if/else = decisions
- Be encouraging and positive in tone"""
