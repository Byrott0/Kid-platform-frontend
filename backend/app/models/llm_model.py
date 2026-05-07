from ollama import chat, ChatResponse
from app.core.config import OLLAMA_MODEL, OLLAMA_BASE_URL


class LLMModel:
    def __init__(self, model_name: str = OLLAMA_MODEL):
        self.model_name = model_name
      # self.client = Client(base_url=OLLAMA_BASE_URL) 
      # later voor containerization handig

    def generate(self, messages: list) -> str:
        try:
            response: ChatResponse = chat(model=self.model_name, messages=messages)
            return response["message"]["content"]
        except Exception as e:
            print(f"fout opgetreden bij {e}")
            raise