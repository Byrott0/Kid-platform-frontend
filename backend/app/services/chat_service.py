from app.models.llm_model import LLMModel
from app.models.ChatHistory import ChatHistory


class ChatService:
    def __init__(self):
        self.history = ChatHistory()
        self.llm = LLMModel()

        self.history.add_system_message(
            "You are a helpful AI assistant."
        )

    def send_message(self, user_message: str) -> str:

        # Voeg user bericht toe aan history
        self.history.add_user_message(user_message)

        # Haal volledige conversation op
        messages = self.history.get_messages()

        # Stuur conversation naar LLM
        response = self.llm.generate(messages)

        # Voeg AI response toe aan history
        self.history.add_chatbot_message(response)

        # Geef antwoord terug
        return response