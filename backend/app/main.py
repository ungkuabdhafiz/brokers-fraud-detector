from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import get_settings
from .api.routes.chat import router as chat_router
from .services.rag_service import load_store


_SETTINGS = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    preload_dir = _SETTINGS.preload_out_dir
    try:
        load_store(Path(preload_dir))
    except Exception:
        pass
    yield


app = FastAPI(title="Fraud Investigation Server", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_SETTINGS.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(chat_router)


__all__ = ["app"]
