from fastapi import FastAPI

from app.api.routes import auth_routes, chat_routes, protected_routes
from app.core.config import APP_NAME, APP_VERSION, DEBUG


def create_app() -> FastAPI:
    app = FastAPI(
        title=APP_NAME,
        version=APP_VERSION,
        debug=DEBUG,
    )

    app.include_router(auth_routes.router)
    app.include_router(chat_routes.router)
    app.include_router(protected_routes.router)

    @app.get("/")
    def health_check():
        return {"status": "ok", "app": APP_NAME}

    return app


app = create_app()
