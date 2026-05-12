from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth_routes, chat_routes, protected_routes, subsidy_routes
from app.core.config import APP_NAME, APP_VERSION, DEBUG


FRONTEND_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]


def create_app() -> FastAPI:
    app = FastAPI(
        title=APP_NAME,
        version=APP_VERSION,
        debug=DEBUG,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=FRONTEND_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth_routes.router)
    app.include_router(chat_routes.router)
    app.include_router(protected_routes.router)
    app.include_router(subsidy_routes.router)

    @app.get("/")
    def health_check():
        return {"status": "ok", "app": APP_NAME}

    return app


app = create_app()
