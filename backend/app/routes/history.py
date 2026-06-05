from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from pydantic import BaseModel
from typing import Optional
from ..database import get_db
from ..models.code import CodeHistory, SavedNote, InterviewQuestion
from ..models.user import User
from ..utils.auth import get_optional_user

router = APIRouter()

class NoteCreate(BaseModel):
    title: str
    content: str

@router.get("/code")
def get_history(db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    query = db.query(CodeHistory)
    if current_user:
        query = query.filter(CodeHistory.user_id == current_user.id)
    items = query.order_by(desc(CodeHistory.created_at)).limit(50).all()
    return [{"id": h.id, "language": h.language, "code": h.code[:200], "title": h.title or f"Code {h.id}", "created_at": h.created_at.isoformat() if h.created_at else None} for h in items]

@router.get("/code/{item_id}")
def get_code_item(item_id: int, db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    item = db.query(CodeHistory).filter(CodeHistory.id == item_id).first()
    if not item:
        return {"error": "Not found"}
    if current_user and item.user_id and item.user_id != current_user.id:
        return {"error": "Not found"}
    return {"id": item.id, "language": item.language, "code": item.code, "explanation": item.explanation, "created_at": item.created_at.isoformat() if item.created_at else None}

@router.delete("/code/{item_id}")
def delete_code_item(item_id: int, db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    item = db.query(CodeHistory).filter(CodeHistory.id == item_id).first()
    if not item:
        return {"message": "Deleted"}
    if current_user and item.user_id and item.user_id != current_user.id:
        return {"error": "Not found"}
    db.delete(item)
    db.commit()
    return {"message": "Deleted"}

@router.get("/notes")
def get_notes(db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    query = db.query(SavedNote)
    if current_user:
        query = query.filter(SavedNote.user_id == current_user.id)
    items = query.order_by(desc(SavedNote.created_at)).all()
    return [{"id": n.id, "title": n.title or "Untitled Note", "content": n.content[:300], "created_at": n.created_at.isoformat() if n.created_at else None} for n in items]

@router.post("/notes")
def save_note(note: NoteCreate, db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    db_note = SavedNote(title=note.title, content=note.content, user_id=current_user.id if current_user else None)
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return {"id": db_note.id, "message": "Note saved"}

@router.delete("/notes/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    note = db.query(SavedNote).filter(SavedNote.id == note_id).first()
    if not note:
        return {"message": "Deleted"}
    if current_user and note.user_id and note.user_id != current_user.id:
        return {"error": "Not found"}
    db.delete(note)
    db.commit()
    return {"message": "Deleted"}

@router.get("/interview")
def get_interviews(db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_user)):
    query = db.query(InterviewQuestion)
    if current_user:
        query = query.filter(InterviewQuestion.user_id == current_user.id)
    items = query.order_by(desc(InterviewQuestion.created_at)).all()
    return [{"id": i.id, "language": i.language, "code": i.code[:200], "created_at": i.created_at.isoformat() if i.created_at else None} for i in items]
