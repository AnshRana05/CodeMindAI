import re
from typing import List, Dict

class CodeAnalyzer:
    @staticmethod
    def detect_language(code: str) -> str:
        patterns = {
            "python": [r"\bdef\s+\w+\s*\(", r"\bimport\s+\w+", r"\bprint\s*\(", r"#\s+.*$", r"elif\s", r"\bclass\s+\w+:", r":\s*\n\s+"],
            "javascript": [r"\bfunction\s+\w+\s*\(", r"\bconst\s+\w+\s*=", r"\blet\s+\w+\s*=", r"\bconsole\.log\s*\(", r"=>\s*{", r"\bvar\s+\w+\s*="],
            "typescript": [r":\s*(string|number|boolean|void|any)\b", r"\binterface\s+\w+", r"\btype\s+\w+\s*=", r"<[A-Z]\w*>", r"\bas\s+\w+"],
            "java": [r"\bpublic\s+(class|void|static)", r"\bSystem\.out\.print", r"\bimport\s+java\.", r"class\s+\w+\s*\{", r"@Override", r"\bprivate\s+\w+\s+\w+\s*\("],
            "cpp": [r"#include\s*<", r"\bstd::", r"\bint\s+main\s*\(", r"cout\s*<<", r"->\w+\(", r"template\s*<"],
            "c": [r"#include\s*<", r"\bint\s+main\s*\(", r"printf\s*\(", r"scanf\s*\(", r"\bstruct\s+\w+\s*\{"],
            "go": [r"\bpackage\s+\w+", r"\bfunc\s+\w+\s*\(", r"\bimport\s+\(", r"\bdefer\s", r"\bgo\s+\w+\s*\("],
            "rust": [r"\bfn\s+\w+\s*\(", r"\blet\s+mut\s", r"::<", r"\bimpl\s+\w+", r"println!", r"\bmatch\s+\w+\s*\{"],
            "swift": [r"\bvar\s+\w+\s*:\s*\w+", r"\bfunc\s+\w+\s*\(", r"\bprint\s*\(", r"\bimport\s+(UIKit|Foundation)", r"\blet\s+\w+\s*:\s*\w+"],
            "kotlin": [r"\bfun\s+\w+\s*\(", r"\bval\s+\w+\s*:", r"\bvar\s+\w+\s*:", r"println\s*\(", r"override\s+fun"],
            "php": [r"<\?php", r"\$\w+\s*=", r"\bfunction\s+\w+\s*\(", r"\becho\s", r"__construct"],
            "ruby": [r"\bdef\s+\w+", r"\bend\b", r"\bputs\s", r"\battr_accessor", r"do\s*\|\w+\|"],
            "sql": [r"\bSELECT\b", r"\bFROM\b", r"\bWHERE\b", r"\bJOIN\b", r"\bINSERT\s+INTO", r"\bCREATE\s+TABLE"],
            "bash": [r"#!/bin/(bash|sh)", r"\bexport\s+\w+=", r"\becho\s+[\"\']", r"\bif\s+\[", r"\bfor\s+\w+\s+in", r"\bdone\b", r"\bcase\s+\w+\s+in"],
        }
        scores = {}
        for lang, pats in patterns.items():
            score = sum(1 for p in pats if re.search(p, code, re.MULTILINE))
            if score:
                scores[lang] = score
        return max(scores, key=scores.get) if scores else "python"

    @staticmethod
    def basic_analysis(code: str) -> Dict:
        lines = code.strip().split("\n")
        analysis = {
            "total_lines": len(lines),
            "empty_lines": sum(1 for l in lines if not l.strip()),
            "comment_lines": sum(1 for l in lines if l.strip().startswith("#") or l.strip().startswith("//")),
            "has_nested_loops": bool(re.search(r'(for|while)\s*\(.*\)\s*\{[^}]*?(for|while)', code, re.DOTALL) or
                                      re.search(r'for\s+\w+\s+in\s+\w+:\s*\n\s+for\s+', code, re.MULTILINE)),
            "has_recursion": bool(re.search(r'\bdef\s+(\w+)\s*\(.*\).*\n(?:.*\n)*?\s+\1\s*\(', code)),
            "function_count": len(re.findall(r'\bdef\s+\w+\s*\(', code)) + len(re.findall(r'\bfunction\s+\w+\s*\(', code)) + len(re.findall(r'\bfunc\s+\w+\s*\(', code)),
            "variable_count": len(re.findall(r'\b(let|const|var|int|float|str|String|bool)\s+\w+', code)) + len(re.findall(r'^(\w+)\s*=\s*', code, re.MULTILINE)),
        }
        return analysis

code_analyzer = CodeAnalyzer()
