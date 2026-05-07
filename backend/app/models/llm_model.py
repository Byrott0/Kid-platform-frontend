from ollama import chat, ChatResponse
from app.core.config import OLLAMA_MODEL


class LLMModel:
    def __init__(self, model_name: str = OLLAMA_MODEL):
        self.model_name = model_name

    def generate(self, messages: list) -> str:
        try:
            response: ChatResponse = chat(model=self.model_name, messages=messages)
            return response["message"]["content"]
        except Exception as e:
            print(f"fout opgetreden bij {e}")
            raise