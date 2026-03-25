from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.api.v1 import ipo, ml, rag
from app.core.config import settings
from app.core.redis_client import close_redis, get_redis

limiter = Limiter(key_func=get_remote_address)


def get_origins() -> list[str]:
    return [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await get_redis()
    except Exception:
        pass
    yield
    await close_redis()


app = FastAPI(
    title="공모자 AI 서버",
    description="공모주 일정·AI 분석 API (FastAPI)",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.include_router(ipo.router, prefix="/api/v1")
app.include_router(ml.router, prefix="/api/v1")
app.include_router(rag.router, prefix="/api/v1")


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/internal/health")
async def internal_health():
    from app.core.redis_client import redis_client

    redis_ok = redis_client is not None
    return {
        "status": "ok",
        "redis": "connected" if redis_ok else "disconnected",
    }
