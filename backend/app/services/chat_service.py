from app.models.llm_model import LLMModel

class ChatService:
    def __init__(self):
        self.llm = LLMModel()
        self.messages = []

    def set_system_prompt(self, context: str):
        self.messages.append({
            "role": "system",
            "content": context
        })

    def ask(self, user_input: str) -> str:
        self.messages.append({
            "role": "user",
            "content": user_input
        })

        response = self.llm.generate(self.messages)

        self.messages.append({
            "role": "assistant",
            "content": response
        })

        return response