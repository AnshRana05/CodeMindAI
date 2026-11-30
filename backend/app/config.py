import os
import secrets
from dotenv import load_dotenv

load_dotenv()


def _normalize_database_url(url: str) -> str:
    url = (url or "").strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


def _is_production() -> bool:
    for var in ("ENVIRONMENT", "APP_ENV", "ENV"):
        if os.getenv(var, "").strip().lower() in ("production", "prod"):
            return True
    if os.getenv("RENDER", "").strip().lower() in ("true", "1", "yes"):
        return True
    return False


_PLACEHOLDER_SECRETS = {"replace-with-a-strong-random-secret", "your-secret-key-here"}


def _load_secret_key() -> str:
    secret = (os.getenv("SECRET_KEY") or "").strip()
    if _is_production():
        if not secret or secret in _PLACEHOLDER_SECRETS:
            raise RuntimeError(
                "SECRET_KEY environment variable is required and must be set to a "
                "strong, unique value in production. Generate one with: "
                'python -c "import secrets; print(secrets.token_urlsafe(48))"'
            )
        return secret
    return secret or secrets.token_urlsafe(48)


class Config:
    SECRET_KEY = _load_secret_key()
    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    AI_PROVIDER = os.getenv("AI_PROVIDER", "gemini")

    DATABASE_URL = _normalize_database_url(
        os.getenv("DATABASE_URL", "sqlite:///./codemind.db")
    )

    class Config:
        env_file = ".env"

config = Config()
