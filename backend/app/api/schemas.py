from typing import Dict, List, Optional

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1)
    out_dir: Optional[str] = None
    k: Optional[int] = Field(None, ge=1, le=50)
    min_score: Optional[float] = Field(None, ge=0.0, le=1.0)
    model: Optional[str] = None
    base_url: Optional[str] = None
    max_context_chars: Optional[int] = Field(None, ge=1000, le=40000)
    temperature: Optional[float] = Field(None, ge=0.0, le=1.5)


class ChatResponse(BaseModel):
    refused: bool
    answer: str
    citations: List[str]
    sources: List[Dict]
    latency_ms: int
