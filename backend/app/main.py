from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.routes import auth_routes, chat_routes, protected_routes
from app.core.config import APP_NAME, APP_VERSION, DEBUG
from app.core.database import Base, engine
from app.models.chatMessage import ChatMessage  # Registers the model with SQLAlchemy metadata.
from app.models.user import User  # Registers the model with SQLAlchemy metadata.


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title=APP_NAME,
        version=APP_VERSION,
        debug=DEBUG,
        lifespan=lifespan,
    )

    app.include_router(auth_routes.router)
    app.include_router(chat_routes.router)
    app.include_router(protected_routes.router)

    @app.get("/")
    def health_check():
        return {"status": "ok", "app": APP_NAME}

    return app


app = create_app()
