from contextlib import asynccontextmanager

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy import text

from app.api.v1 import ipo, ml, rag
from app.core.config import settings
from app.core.database import async_session_factory
from app.core.redis_client import close_redis, get_redis
from app.scheduler.tasks import (
    collect_kis_ipo,
    crawl_38_communication,
    enrich_ipo_brokers_task,
    enrich_ipo_from_dart_task,
    enrich_putback_option_task,
    generate_ipo_analysis_task,
    reconstruct_company_finance_from_txt_task,
    run_analysis_pipeline_task,
    seed_dart_rag_all_ipos_task,
)
from app.services.kis_client import get_access_token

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
    db_ok = False
    redis_ok = False
    kis_ok = False
    try:
        async with async_session_factory() as db:
            await db.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        db_ok = False
    try:
        client = await get_redis()
        redis_ok = (await client.ping()) is True
    except Exception:
        redis_ok = False
    try:
        kis_ok = bool(get_access_token())
    except Exception:
        kis_ok = False
    overall = db_ok and redis_ok and kis_ok
    return {
        "status": "ok" if overall else "degraded",
        "database": "connected" if db_ok else "disconnected",
        "redis": "connected" if redis_ok else "disconnected",
        "kis": "connected" if kis_ok else "disconnected",
    }


@app.post("/internal/batch/trigger")
async def internal_batch_trigger(x_internal_api_key: str | None = Header(default=None)):
    if not settings.INTERNAL_API_KEY or x_internal_api_key != settings.INTERNAL_API_KEY:
        raise HTTPException(status_code=401, detail="Unauthorized")

    task_ids = {
        "run_analysis_pipeline_task": run_analysis_pipeline_task.delay().id,
        "seed_dart_rag_all_ipos_task": seed_dart_rag_all_ipos_task.delay().id,
        "collect_kis_ipo": collect_kis_ipo.delay().id,
        "crawl_38_communication": crawl_38_communication.delay().id,
        "enrich_ipo_from_dart_task": enrich_ipo_from_dart_task.delay().id,
        "enrich_putback_option_task": enrich_putback_option_task.delay().id,
        "enrich_ipo_brokers_task": enrich_ipo_brokers_task.delay().id,
        "reconstruct_company_finance_from_txt_task": reconstruct_company_finance_from_txt_task.delay().id,
        "generate_ipo_analysis_task": generate_ipo_analysis_task.delay().id,
    }
    return {"status": "queued", "tasks": task_ids}
