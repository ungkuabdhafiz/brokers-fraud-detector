import requests


def chat(prompt: str, model: str, base_url: str, temperature: float, timeout_s: int) -> str:
    url = f"{base_url}/api/chat"
    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a fraud-awareness assistant for an online broker. "
                    "You must provide defensive guidance only. "
                    "Use ONLY the provided context to answer. "
                    "If the answer is not in the context, say you don't know and suggest what document or detail is missing. "
                    "Always include citations in the form [S1], [S2], etc. for factual statements."
                ),
            },
            {"role": "user", "content": prompt},
        ],
        "options": {"temperature": temperature},
        "stream": False,
    }
    r = requests.post(url, json=payload, timeout=timeout_s)
    r.raise_for_status()
    data = r.json()
    return data["message"]["content"]
