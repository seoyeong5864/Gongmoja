import asyncio
from datetime import datetime, timedelta

from app.core.database import get_db
from app.scheduler.celery_app import celery_app
from app.services.crawler import crawl_38com as _crawl_38com
from app.services.dart_client import enrich_and_save_ipo_from_dart as _enrich_and_save_ipo_from_dart
from app.services.ipo_service import save_ipos_to_db as _save_ipos_to_db
from app.services.kis_client import collect_and_save_kis_ipo as _collect_and_save_kis_ipo


@celery_app.task(bind=True)
def health_check(self):
    return {"status": "ok", "broker": "connected"}


@celery_app.task(bind=True)
def collect_kis_ipo(self):
    """한국투자증권 공모주 일정 수집 배치"""
    try:
        return _collect_and_save_kis_ipo()
    except Exception as e:
        return {"status": "error", "message": str(e)}


@celery_app.task(bind=True)
def enrich_ipo_from_dart_task(self, only_null: bool = True, delay_sec: float = 0.2):
    """DART API를 통한 누락 데이터 보강 배치"""
    try:
        return _enrich_and_save_ipo_from_dart(only_null=only_null, delay_sec=delay_sec)
    except Exception as e:
        return {"status": "error", "message": str(e)}


async def _run_crawl_38com():
    """38커뮤니케이션 크롤링 및 DB 저장을 위한 비동기 래퍼"""
    today = datetime.utcnow()
    # 상장일 기준 오늘부터 30일 후까지 미래 데이터 중심 수집 (과거 데이터는 초기 시드로 존재)
    start_dt = today.strftime("%Y-%m-%d")
    end_dt = (today + timedelta(days=30)).strftime("%Y-%m-%d")

    raw_ipos = await _crawl_38com(listing_start=start_dt, listing_end=end_dt, delay_sec=0.2)
    if not raw_ipos:
        return {"status": "ok", "message": "No data found in range", "count": 0}

    async for db in get_db():
        count = await _save_ipos_to_db(db, raw_ipos)
        return {"status": "ok", "message": f"Crawled and saved {count} items", "count": count}


@celery_app.task(bind=True)
def crawl_38_communication(self):
    """38커뮤니케이션 데이터 수집 배치 (기관경쟁률, 의무보유 등)"""
    try:
        return asyncio.run(_run_crawl_38com())
    except Exception as e:
        return {"status": "error", "message": str(e)}
