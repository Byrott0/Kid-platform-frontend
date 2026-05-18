from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth_dependencies import get_current_user
from app.models.user import User
from app.schemas.chat_schema import ChatMessageRead, ChatRequest, ChatResponse
from app.services.chat_service import chat_service


router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/test_message", response_model=ChatResponse)
def send_anonymous_chat_message(chat_request: ChatRequest):
    response = chat_service.send_anonymous_message(chat_request.message)
    return ChatResponse(response=response)


@router.post("/chat_message", response_model=ChatResponse)
def send_chat_message(
    chat_request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    response = chat_service.send_message(
        db=db,
        user_id=current_user.id,
        user_message=chat_request.message,
    )
    return ChatResponse(response=response)


@router.get("/history", response_model=list[ChatMessageRead])
def read_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return chat_service.get_chat_history(db, current_user.id)
