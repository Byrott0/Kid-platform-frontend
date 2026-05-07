from pathlib import Path

from dotenv import dotenv_values


ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
ENV_VALUES = dotenv_values(ENV_FILE)


def get_required_env(name: str) -> str:
    value = ENV_VALUES.get(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


# LLM Model
OLLAMA_MODEL = get_required_env("OLLAMA_MODEL")
OLLAMA_BASE_URL = get_required_env("OLLAMA_BASE_URL")

# Database
DATABASE_URL = get_required_env("DATABASE_URL")

# API
APP_NAME = get_required_env("APP_NAME")
APP_VERSION = get_required_env("APP_VERSION")
DEBUG = get_required_env("DEBUG").lower() == "true"

# Auth
JWT_SECRET_KEY = get_required_env("JWT_SECRET_KEY")
JWT_ALGORITHM = get_required_env("JWT_ALGORITHM")
ACCESS_TOKEN_EXPIRE_MINUTES = int(get_required_env("ACCESS_TOKEN_EXPIRE_MINUTES"))
