import asyncio
from datetime import date, timedelta

from app.core.database import async_session_factory
from app.scheduler.celery_app import celery_app
from app.services.crawler import crawl_38com as _crawl_38com
from app.services.dart_client import enrich_and_save_ipo_from_dart as _enrich_and_save_ipo_from_dart
from app.services.ipo_service import (
    save_ipos_to_db as _save_ipos_to_db,
    enrich_ipo_putback_option as _enrich_ipo_putback_option,
    enrich_ipo_brokers_from_dart as _enrich_ipo_brokers_from_dart,
)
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


@celery_app.task(bind=True)
def enrich_putback_option_task(self):
    """DART API를 통한 환매청구권 여부 보강 배치 (put_back_option이 NULL인 IPO 대상)"""
    try:
        return _enrich_ipo_putback_option()
    except Exception as e:
        return {"status": "error", "message": str(e)}


@celery_app.task(bind=True)
def enrich_ipo_brokers_task(self):
    """DART API를 통한 주관 증권사(ipo_broker) 보강 배치 (브로커 미보유 IPO 대상)"""
    try:
        return _enrich_ipo_brokers_from_dart()
    except Exception as e:
        return {"status": "error", "message": str(e)}


async def _run_crawl_38com():
    """38커뮤니케이션 크롤링 및 DB 저장을 위한 비동기 래퍼"""
    today = date.today()
    # 최근 상장 완료 IPO 상태 업데이트(-30일) + 향후 예정 IPO 수집(+30일)
    start_dt = today - timedelta(days=30)
    end_dt = today + timedelta(days=30)

    raw_ipos = _crawl_38com(listing_start=start_dt, listing_end=end_dt, delay_sec=0.2)
    if not raw_ipos:
        return {"status": "ok", "message": "No data found in range", "count": 0}

    async with async_session_factory() as db:
        await _save_ipos_to_db(db, raw_ipos)
    return {"status": "ok", "message": f"Crawled and saved {len(raw_ipos)} items", "count": len(raw_ipos)}


@celery_app.task(bind=True)
def crawl_38_communication(self):
    """38커뮤니케이션 데이터 수집 배치 (기관경쟁률, 의무보유 등)"""
    try:
        return asyncio.run(_run_crawl_38com())
    except Exception as e:
        return {"status": "error", "message": str(e)}
