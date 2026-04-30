from ollama import chat, ChatResponse

class LLMModel:
    def __init__(self, model_name: str = "llama3"):
        self.model_name = model_name

    def generate(self, messages: list) -> str:
        response: ChatResponse = chat(
            model=self.model_name,
            messages=messages
        )

        return response["message"]["content"]