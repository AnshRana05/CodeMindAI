from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from ..database import Base

class CodeHistory(Base):
    __tablename__ = "code_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    language = Column(String, nullable=False)
    code = Column(Text, nullable=False)
    explanation = Column(Text, nullable=True)
    complexity = Column(Text, nullable=True)
    pseudocode = Column(Text, nullable=True)
    inefficiencies = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    title = Column(String, nullable=True)

class SavedNote(Base):
    __tablename__ = "saved_notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    code_history_id = Column(Integer, ForeignKey("code_history.id"), nullable=True)
    title = Column(String, nullable=True)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    code = Column(Text, nullable=False)
    language = Column(String, nullable=False)
    questions = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
