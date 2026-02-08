import time

from fastapi import APIRouter, Depends

from ...core.config import get_settings
from ...services.rag_service import RagService
from ..schemas import ChatRequest, ChatResponse


router = APIRouter()


@router.get("/health")
def health():
    return {"ok": True, "time": int(time.time())}


def get_rag_service() -> RagService:
    return RagService(settings=get_settings())


@router.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest, service: RagService = Depends(get_rag_service)):
    return service.answer(req)
