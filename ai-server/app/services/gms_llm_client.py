"""GMS(OpenAI Proxy) Chat Completions 클라이언트."""

from __future__ import annotations

import httpx

from app.core.config import settings


def gms_chat_completion(
    *,
    user_content: str,
    developer_content: str = "한국어로 답변해.",
    temperature: float = 0.2,
) -> str:
    key = (settings.GMS_API_KEY or "").strip()
    if not key:
        raise RuntimeError("GMS_API_KEY 설정 필요")

    base = (settings.GMS_BASE_URL or "").strip().rstrip("/")
    if not base:
        raise RuntimeError("GMS_BASE_URL 설정 필요")

    model = (settings.GMS_CHAT_MODEL or "").strip() or "gpt-5.2"
    url = f"{base}/chat/completions"

    payload = {
        "model": model,
        "messages": [
            {"role": "developer", "content": developer_content},
            {"role": "user", "content": user_content},
        ],
        "temperature": temperature,
    }

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {key}",
    }

    with httpx.Client(timeout=60) as client:
        r = client.post(url, headers=headers, json=payload)
        r.raise_for_status()
        data = r.json()

    try:
        return (data["choices"][0]["message"]["content"] or "").strip()
    except Exception:
        raise RuntimeError(f"GMS 응답 파싱 실패: {data}")

