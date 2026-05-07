from fastapi import APIRouter, Depends

from app.dependencies.auth_dependencies import get_current_user
from app.models.user import User
from app.schemas.user_schema import UserRead

# routes van api die weergeven wie de huidige gebruiker is en een voorbeeldroute 
# die alleen toegankelijk is met een geldig JWT access token.

router = APIRouter(prefix="/protected", tags=["protected"])


@router.get("/me", response_model=UserRead)
def read_current_user(current_user: User = Depends(get_current_user)):
    return current_user


@router.get("/example")
def protected_example(current_user: User = Depends(get_current_user)):
    return {
        "message": "You can only see this with a valid JWT access token.",
        "user_id": current_user.id,
        "email": current_user.email,
    }
