import json
import re
import time
from functools import lru_cache
from pathlib import Path
from typing import Dict, List, Tuple

import faiss
from fastapi import HTTPException
from sentence_transformers import SentenceTransformer

from ..clients import ollama
from ..core.config import Settings
from ..api.schemas import ChatRequest, ChatResponse


EVADE_PATTERNS = [
    r"\b(bypass|evade|avoid)\b.*\b(detection|fraud|kyc|aml|checks?)\b",
    r"\bhow to\b.*\b(get away|not get caught)\b",
    r"\btrick\b.*\b(system|model|detection)\b",
    r"\bbeat\b.*\b(fraud|kyc|aml)\b",
]

@lru_cache(maxsize=8)
def _load_store_cached(out_dir_str: str) -> Tuple[faiss.Index, List[Dict], Dict, SentenceTransformer]:
    out_dir = Path(out_dir_str)
    cfg_path = out_dir / "config.json"
    if not cfg_path.exists():
        raise FileNotFoundError(f"Missing {cfg_path}. Run ingest first.")

    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    embed_model = cfg["embed_model"]

    index = faiss.read_index(str(out_dir / "faiss.index"))
    metas = [json.loads(line) for line in (out_dir / "chunks.jsonl").read_text(encoding="utf-8").splitlines()]
    embedder = SentenceTransformer(embed_model)
    return index, metas, cfg, embedder


def is_evasion_request(q: str) -> bool:
    qq = q.lower()
    return any(re.search(p, qq) for p in EVADE_PATTERNS)


def load_store(out_dir: Path) -> Tuple[faiss.Index, List[Dict], Dict, SentenceTransformer]:
    """
    Loads FAISS index + metadata + config + embedder.
    Uses a cache to avoid reloading on every request.
    """
    cache_key = str(out_dir.resolve())
    return _load_store_cached(cache_key)


def retrieve(
    index: faiss.Index,
    metas: List[Dict],
    embedder: SentenceTransformer,
    query: str,
    k: int = 8,
    min_score: float = 0.25,
) -> List[Dict]:
    """
    Uses cosine similarity (IP over normalized vectors).
    min_score prevents low-relevance hallucination.
    """
    v = embedder.encode([query], normalize_embeddings=True).astype("float32")
    scores, ids = index.search(v, k)

    results = []
    for score, idx in zip(scores[0], ids[0]):
        if idx == -1:
            continue
        s = float(score)
        if s < min_score:
            continue
        m = metas[idx]
        results.append(
            {
                "score": s,
                "doc_name": m.get("doc_name"),
                "section": m.get("section"),
                "page": m.get("page"),
                "chunk_index": m.get("chunk_index"),
                "text": m.get("text") or "",
            }
        )
    return results


def format_citation(r: Dict) -> str:
    cite = f'{r["doc_name"]}'
    if r.get("section"):
        cite += f' § {r["section"]}'
    if r.get("page"):
        cite += f' (p.{r["page"]})'
    return cite


def build_context_block(results: List[Dict], max_chars: int = 14000) -> Tuple[str, List[Dict]]:
    """
    Build a numbered context block with citations.
    Returns (context_text, sources_list).
    """
    parts = []
    sources = []
    total = 0
    for i, r in enumerate(results, 1):
        source_id = f"S{i}"
        cite = format_citation(r)
        chunk = r["text"].strip()
        block = f"[{source_id}] Source: {cite}\n{chunk}\n"
        if total + len(block) > max_chars:
            break
        parts.append(block)
        total += len(block)
        sources.append(
            {
                "source_id": source_id,
                "score": r["score"],
                "doc_name": r["doc_name"],
                "section": r.get("section"),
                "page": r.get("page"),
                "chunk_index": r.get("chunk_index"),
                "text": r["text"],
            }
        )
    return ("\n".join(parts).strip(), sources)


def build_user_prompt(question: str, context_block: str) -> str:
    return (
        "Context sources:\n"
        f"{context_block}\n\n"
        "Question:\n"
        f"{question}\n\n"
        "Answer requirements:\n"
        "- Answer using ONLY the context sources.\n"
        "- If the context does not contain the answer, say so.\n"
        "- Cite sources like [S1], [S2] next to relevant sentences.\n"
        "- Provide defensive, investigation-oriented guidance (no evasion advice).\n"
    )


def ollama_chat(prompt: str, model: str, base_url: str, temperature: float, timeout_s: int) -> str:
    return ollama.chat(
        prompt=prompt,
        model=model,
        base_url=base_url,
        temperature=temperature,
        timeout_s=timeout_s,
    )


def extract_citations(answer: str) -> List[str]:
    return sorted(set(re.findall(r"\[(S\d+)\]", answer)))


def build_references_block(citations: List[str], sources: List[Dict]) -> str:
    if not citations:
        return ""
    by_id = {s.get("source_id"): s for s in sources}
    lines = []
    for cid in citations:
        src = by_id.get(cid)
        if not src:
            continue
        lines.append(f"- [{cid}] {format_citation(src)}")
    if not lines:
        return ""
    return "\n\nReferences:\n" + "\n".join(lines)


def no_results_payload() -> Dict:
    return {
        "refused": False,
        "answer": (
            "I couldn’t find relevant information in your indexed documents for that question. "
            "Add more docs (SOPs, taxonomy, examples) or rephrase more specifically."
        ),
        "citations": [],
        "sources": [],
    }


class RagService:
    def __init__(self, settings: Settings, chat_fn=ollama_chat):
        self.settings = settings
        self._chat_fn = chat_fn

    def answer(self, req: ChatRequest) -> ChatResponse:
        t0 = time.time()

        q = req.question.strip()
        ql = q.lower()

        greetings = ["hi", "hello", "hey", "greetings"]
        if any(g == ql or ql.startswith(g + " ") for g in greetings):
            return ChatResponse(
                refused=False,
                answer="Hi. How can I help you?",
                citations=[],
                sources=[],
                latency_ms=int((time.time() - t0) * 1000),
            )

        identity_phrases = ["who are you", "who are u", "what are you", "what is this"]
        if any(p in ql for p in identity_phrases):
            return ChatResponse(
                refused=False,
                answer="I am fraud monitoring chatbot. I'm here to help.",
                citations=[],
                sources=[],
                latency_ms=int((time.time() - t0) * 1000),
            )

        if is_evasion_request(q):
            return ChatResponse(
                refused=True,
                answer=(
                    "I can't help with bypassing or evading fraud/KYC/AML checks. "
                    "I can explain defensive controls and investigation steps instead."
                ),
                citations=[],
                sources=[],
                latency_ms=int((time.time() - t0) * 1000),
            )

        out_dir = Path(req.out_dir or self.settings.out_dir)
        try:
            index, metas, _cfg, embedder = load_store(out_dir)
        except FileNotFoundError as e:
            raise HTTPException(status_code=400, detail=str(e)) from e
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to load store: {e}") from e

        k = req.k if req.k is not None else self.settings.k
        min_score = req.min_score if req.min_score is not None else self.settings.min_score
        results = retrieve(index, metas, embedder, q, k=k, min_score=min_score)

        if not results:
            payload = no_results_payload()
            return ChatResponse(
                **payload,
                latency_ms=int((time.time() - t0) * 1000),
            )

        max_ctx = req.max_context_chars if req.max_context_chars is not None else self.settings.max_context_chars
        context_block, sources = build_context_block(results, max_chars=max_ctx)
        prompt = build_user_prompt(q, context_block)

        model = req.model or self.settings.model
        base_url = req.base_url or self.settings.base_url
        temperature = req.temperature if req.temperature is not None else self.settings.temperature

        try:
            answer = self._chat_fn(
                prompt=prompt,
                model=model,
                base_url=base_url,
                temperature=temperature,
                timeout_s=self.settings.ollama_timeout_s,
            )
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Ollama error: {e}") from e

        citations = extract_citations(answer)
        refs_block = build_references_block(citations, sources)
        if refs_block:
            sep = "\n\n" if not answer.endswith("\n") else "\n"
            answer_with_refs = answer + sep + refs_block.lstrip("\n")
        else:
            answer_with_refs = answer

        return ChatResponse(
            refused=False,
            answer=answer_with_refs,
            citations=citations,
            sources=sources,
            latency_ms=int((time.time() - t0) * 1000),
        )
