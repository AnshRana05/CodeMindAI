from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import declarative_base, sessionmaker
from .config import config

database_url = config.DATABASE_URL
backend_name = make_url(database_url).get_backend_name()

engine_kwargs = {}
if backend_name == "sqlite":
    engine_kwargs["connect_args"] = {"check_same_thread": False}
elif backend_name == "postgresql":
    engine_kwargs.update(
        pool_pre_ping=True,
        pool_size=3,
        max_overflow=2,
        pool_timeout=30,
        pool_recycle=300,
    )

engine = create_engine(database_url, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
