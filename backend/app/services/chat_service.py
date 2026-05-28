from uuid import UUID

from sqlalchemy.orm import Session

from app.models.llm_model import LLMModel
from app.models.chatMessage import ChatMessage


class ChatService:
    def __init__(self):
        self.llm = LLMModel()
        self.system_message = (
            "Je bent een behulpzame AI assistent die vragen beantwoordt en informatie geeft over subsidies in Den Haag."
        )

        # wanneer er met login wordt bijgehouden, nu is het in memory voor de gebruiker
    # def get_chat_history(self, db: Session, user_id: UUID) -> list[ChatMessage]:
    #     return (
    #         db.query(ChatMessage)
    #         .filter(ChatMessage.user_id == user_id)
    #         .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
    #         .all()
    #     )
    
    # gebruik wanneer er login toegevoegd kan worden voor de gebruikers.
    # def send_message(self, db: Session, user_id: UUID, user_message: str) -> str:
    #     history = self.get_chat_history(db, user_id)
    #     messages = [{"role": "system", "content": self.system_message}]

    #     for message in history:
    #         messages.append({"role": message.role, "content": message.content})

    #     messages.append({"role": "user", "content": user_message})

    #     response = self.llm.generate(messages)

    #     db.add(ChatMessage(user_id=user_id, role="user", content=user_message))
    #     db.add(ChatMessage(user_id=user_id, role="assistant", content=response))
    #     db.commit()

    #     return response

    def send_anonymous_message(self, user_message: str) -> str:
        messages = [
            {"role": "system", "content": self.system_message},
            {"role": "user", "content": user_message},
        ]

        return self.llm.generate(messages)


chat_service = ChatService()
