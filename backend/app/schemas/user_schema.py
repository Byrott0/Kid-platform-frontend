from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field

# maakt en leest deze classes voor de api voor usergegevens
class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(min_length=3, max_length=100)
    password: str = Field(min_length=8, max_length=72)


class UserRead(BaseModel):
    id: UUID
    email: EmailStr
    username: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}
