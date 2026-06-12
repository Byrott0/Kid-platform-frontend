from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth_dependencies import get_current_user
from app.models.user import User
from app.schemas.chat_schema import (
    ChatFlowResponse,
    ChatMessageRead,
    ChatOptionRequest,
    ChatRequest,
    ChatResponse,
)
from app.services.chat_flow_service import chat_flow_service
from app.services.chat_service import chat_service


router = APIRouter(prefix="/chat", tags=["chat"])


@router.get("/start_subsidy", response_model=ChatFlowResponse)
def start_chat_flow():
    return chat_flow_service.get_start_message()


@router.post("/option", response_model=ChatFlowResponse)
def choose_chat_flow_option(
    option_request: ChatOptionRequest,
    db: Session = Depends(get_db),
):
    return chat_flow_service.handle_option(option_request.option_id, db)


@router.post("/message_chatbot", response_model=ChatResponse)
def send_anonymous_chat_message(
    chat_request: ChatRequest,
    db: Session = Depends(get_db),
):
    response = chat_service.send_anonymous_message(
        user_message=chat_request.message,
        db=db,
        history=[
            message.model_dump()
            for message in chat_request.history
        ],
    )
    return ChatResponse(response=response)


