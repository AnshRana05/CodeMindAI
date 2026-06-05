from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from pydantic import BaseModel
from typing import List, Optional
from ..database import get_db
from ..models.code import CodeHistory
from ..models.user import User
from ..services.ai_service import ai_service
from ..services.code_analyzer import code_analyzer
from ..utils.auth import get_optional_user

router = APIRouter()

class CodeRequest(BaseModel):
    code: str
    language: str = "python"
    explanation: Optional[str] = None

class LineByLineItem(BaseModel):
    line: str
    number: int
    explanation: str
    concepts: List[str] = []
    question: str = ""

class KeyConcept(BaseModel):
    concept: str
    definition: str
    analogy: str = ""

class VariableTracking(BaseModel):
    variable: str
    line: int
    value: str
    description: str = ""

class FlowchartNode(BaseModel):
    id: str
    type: str
    label: str
    branch_yes: Optional[str] = None
    branch_no: Optional[str] = None

class Inefficiency(BaseModel):
    issue: str
    severity: str
    suggestion: str
    impact: str = ""

class CommonMistake(BaseModel):
    mistake: str
    why: str
    fix: str

class RelatedQuestion(BaseModel):
    question: str
    answer: str
    difficulty: str = "easy"

class InterviewQuestions(BaseModel):
    beginner: List[str] = []
    intermediate: List[str] = []
    advanced: List[str] = []

class CodeResponse(BaseModel):
    explanation: str
    line_by_line: List[LineByLineItem]
    key_concepts: List[KeyConcept] = []
    code_walkthrough: str = ""
    variable_tracking: List[VariableTracking] = []
    time_complexity: str
    space_complexity: str
    pseudocode: str
    flowchart_nodes: List[FlowchartNode] = []
    inefficiencies: List[Inefficiency]
    improved_code: str
    common_mistakes: List[CommonMistake] = []
    related_questions: List[RelatedQuestion] = []
    interview_questions: InterviewQuestions
    study_notes: str

class InterviewRequest(BaseModel):
    code: str
    language: str = "python"

class NotesRequest(BaseModel):
    code: str
    language: str = "python"
    explanation: str = ""

class TranslateRequest(BaseModel):
    code: str
    language: str = "python"
    target_language: str = "javascript"

class BeginnerRequest(BaseModel):
    code: str
    language: str = "python"

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: int
    explanation: str
    difficulty: str = "easy"

class QuizResponse(BaseModel):
    questions: List[QuizQuestion]
    total_questions: int

@router.post("/explain")
async def explain_code(req: CodeRequest):
    try:
        result = await ai_service.analyze_code(req.code, req.language)
        return CodeResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e) or "Failed to analyze code")

@router.post("/analyze")
async def analyze_code(req: CodeRequest):
    analysis = code_analyzer.basic_analysis(req.code)
    return analysis

@router.post("/interview")
async def generate_interview(req: InterviewRequest):
    try:
        result = await ai_service.generate_interview_questions(req.code, req.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e) or "Failed to generate interview questions")

@router.post("/notes")
async def convert_notes(req: NotesRequest):
    try:
        result = await ai_service.convert_to_notes(req.code, req.language, req.explanation)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e) or "Failed to convert notes")

@router.post("/quiz")
async def generate_quiz(req: CodeRequest):
    try:
        result = await ai_service.generate_quiz(req.code, req.language)
        return QuizResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e) or "Failed to generate quiz")

@router.post("/translate")
async def translate_code(req: TranslateRequest):
    try:
        result = await ai_service.translate_code(req.code, req.language, req.target_language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e) or "Failed to translate code")

@router.post("/beginner")
async def beginner_explanation(req: BeginnerRequest):
    try:
        result = await ai_service.beginner_explanation(req.code, req.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e) or "Failed to generate beginner explanation")

@router.post("/save")
def save_code(req: CodeRequest, db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    history = CodeHistory(
        code=req.code,
        language=req.language,
        explanation=req.explanation[:1000] if req.explanation else f"Code analysis for {req.language} code. See the full analysis in the dashboard.",
        user_id=current_user.id if current_user else None,
    )
    db.add(history)
    db.commit()
    db.refresh(history)
    return {"id": history.id, "message": "Code saved successfully"}

@router.post("/detect-language")
def detect_language(req: CodeRequest):
    lang = code_analyzer.detect_language(req.code)
    return {"language": lang}
