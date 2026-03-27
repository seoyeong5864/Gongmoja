"""Google Gemini API 클라이언트."""

from __future__ import annotations

import httpx

from app.core.config import settings


def gemini_chat_completion(
    *,
    user_content: str,
    developer_content: str = "주식 초보자를 위한 친절한 공모주 멘토로서 답변하세요. 반드시 JSON 객체만 출력하세요.",
    temperature: float = 0.2,
    model: str = "gemini-2.5-flash",
) -> str:
    key = (settings.GOOGLE_API_KEY or "").strip()
    if not key:
        raise RuntimeError("GOOGLE_API_KEY 설정 필요")

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": f"{developer_content}\n\n{user_content}"}],
            }
        ],
        "generationConfig": {
            "temperature": temperature,
        },
    }
    params = {"key": key}

    with httpx.Client(timeout=60) as client:
        r = client.post(url, params=params, json=payload)
        r.raise_for_status()
        data = r.json()

    try:
        candidates = data.get("candidates") or []
        parts = (((candidates[0] or {}).get("content") or {}).get("parts") or [])
        return (parts[0].get("text") or "").strip()
    except Exception:
        raise RuntimeError(f"Gemini 응답 파싱 실패: {data}")
