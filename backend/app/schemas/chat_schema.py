from datetime import datetime

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(min_length=1)
    history: list["ChatHistoryMessage"] = Field(default_factory=list)


class ChatHistoryMessage(BaseModel):
    role: str
    content: str


class ChatResponse(BaseModel):
    response: str


class ChatOptionRequest(BaseModel):
    option_id: str = Field(min_length=1)


class ChatFlowOption(BaseModel):
    id: str
    label: str


class ChatFlowResponse(BaseModel):
    message: str
    options: list[ChatFlowOption] = Field(default_factory=list)


class ChatMessageRead(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}
