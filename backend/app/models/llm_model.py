import json
from collections.abc import Callable
from typing import Any

from ollama import ChatResponse, Client
from app.core.config import OLLAMA_MODEL, OLLAMA_BASE_URL


class LLMModel:
    default_options = {
        "num_ctx": 3072,
        "num_predict": 220,
        "temperature": 0.2,
        "repeat_penalty": 1.1,
    }

    def __init__(self, model_name: str = OLLAMA_MODEL):
        self.model_name = model_name
        self.client = Client(host=OLLAMA_BASE_URL)

    def generate(self, messages: list) -> str:
        try:
            response: ChatResponse = self.client.chat(
                model=self.model_name,
                messages=messages,
                options=self.default_options,
                think=False,
                keep_alive="15m",
            )
            if isinstance(response, dict):
                return response["message"]["content"]

            return str(response.message.content)
        except Exception as e:
            print(f"fout opgetreden bij {e}")
            raise RuntimeError(f"Fout bij het genereren van tekst: {str(e)}")
