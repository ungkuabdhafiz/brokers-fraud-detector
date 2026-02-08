from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    out_dir: str = "rag_store"
    k: int = 8
    min_score: float = 0.25
    model: str = "gemma3:4b"
    base_url: str = "http://localhost:11434"
    max_context_chars: int = 14000
    temperature: float = 0.2

    cors_origins: List[str] = Field(default_factory=lambda: ["*"])
    ollama_timeout_s: int = 180
    preload_out_dir: str = Field("rag_store", env="PRELOAD_OUT_DIR")

    class Config:
        env_prefix = ""


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
