import os
from dotenv import load_dotenv

load_dotenv()

OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3")
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

# Database
DATABASE_URL = os.getenv("DATABASE_URL", "")

# API
#APP_NAME = os.getenv("APP_NAME", "Subbi-AI Backend")
#APP_VERSION = os.getenv("APP_VERSION", "1.0.0")
#DEBUG = os.getenv("DEBUG", "true").lower() == "true"