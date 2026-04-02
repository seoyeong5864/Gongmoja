"""Google Gemini API 클라이언트."""

from __future__ import annotations

import httpx
from loguru import logger

from app.core.config import settings


def _parse_google_api_keys(raw: str) -> list[str]:
    return [k.strip() for k in (raw or "").split(",") if k.strip()]


def _should_try_next_gemini_key(exc: httpx.HTTPStatusError) -> bool:
    code = exc.response.status_code
    if code in (401, 403, 429, 502, 503, 504):
        return True
    if code == 400:
        body = (exc.response.text or "").lower()
        if any(x in body for x in ("quota", "resource_exhausted", "rate limit", "rate_limit")):
            return True
    return False


def gemini_chat_completion(
    *,
    user_content: str,
    developer_content: str = "주식 초보자를 위한 친절한 공모주 멘토로서 답변하세요. 반드시 JSON 객체만 출력하세요.",
    temperature: float = 0.2,
    model: str = "gemini-2.5-flash",
) -> str:
    keys = _parse_google_api_keys(settings.GOOGLE_API_KEY or "")
    if not keys:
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

    last_err: Exception | None = None
    for idx, key in enumerate(keys):
        params = {"key": key}
        try:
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
        except httpx.HTTPStatusError as e:
            last_err = e
            if _should_try_next_gemini_key(e) and idx < len(keys) - 1:
                logger.warning(
                    "Gemini 호출 실패 (키 {}/{}, status={}), 다음 키로 재시도",
                    idx + 1,
                    len(keys),
                    e.response.status_code,
                )
                continue
            raise
        except (httpx.TimeoutException, httpx.ConnectError, httpx.NetworkError) as e:
            last_err = e
            if idx < len(keys) - 1:
                logger.warning(
                    "Gemini 네트워크 오류 (키 {}/{}), 다음 키로 재시도 err={}",
                    idx + 1,
                    len(keys),
                    e,
                )
                continue
            raise

    if last_err:
        raise last_err
    raise RuntimeError("Gemini 호출 실패")
