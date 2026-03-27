import asyncio
from datetime import date, datetime, timedelta

from sqlalchemy import and_, or_, select

from app.core.database import async_session_factory
from app.core.database import get_sync_session
from app.models.db_models import Company, Ipo, IpoAnalysis
from app.scheduler.celery_app import celery_app
from app.services.crawler import crawl_38com as _crawl_38com
from app.services.dart_client import enrich_and_save_ipo_from_dart as _enrich_and_save_ipo_from_dart
from app.services.ipo_service import (
    save_ipos_to_db as _save_ipos_to_db,
    enrich_ipo_putback_option as _enrich_ipo_putback_option,
    enrich_ipo_brokers_from_dart as _enrich_ipo_brokers_from_dart,
)
from app.services.kis_client import collect_and_save_kis_ipo as _collect_and_save_kis_ipo
from app.services.company_filters import is_spac_company_name
from app.services.prospectus_summary_service import generate_and_save_prospectus_summary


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


def _select_eligible_ipo_ids_for_analysis(*, limit: int = 0) -> list[int]:
    now = datetime.now()
    s = get_sync_session()
    try:
        stmt = (
            select(Ipo.ipo_id, Company.company_name)
            .join(Company, Company.company_id == Ipo.company_id)
            .outerjoin(IpoAnalysis, IpoAnalysis.ipo_id == Ipo.ipo_id)
            .where(
                and_(
                    Ipo.df_end_dt.is_not(None),
                    Ipo.df_end_dt <= now,
                    Ipo.inst_comp_rate.is_not(None),
                    Ipo.pledge_rate.is_not(None),
                    or_(
                        IpoAnalysis.ipo_id.is_(None),
                        IpoAnalysis.prospectus_sum.is_(None),
                        IpoAnalysis.finance_summary.is_(None),
                        IpoAnalysis.risk_factors.is_(None),
                        IpoAnalysis.ai_rating.is_(None),
                        IpoAnalysis.predict_revenue.is_(None),
                    ),
                )
            )
            .order_by(Ipo.df_end_dt.desc())
        )
        if limit and limit > 0:
            stmt = stmt.limit(limit)
        rows = s.execute(stmt).all()
        return [ipo_id for ipo_id, company_name in rows if not is_spac_company_name(company_name)]
    finally:
        s.close()


@celery_app.task(bind=True)
def generate_ipo_analysis_task(self, limit: int = 0):
    """수요예측 종료(DF end) 후 데이터가 채워진 IPO를 대상으로 LLM 분석을 생성하고 DB에 저장."""
    try:
        ipo_ids = _select_eligible_ipo_ids_for_analysis(limit=limit)
        if not ipo_ids:
            return {"status": "ok", "message": "No eligible IPO for analysis", "count": 0}

        ok = 0
        fail = 0
        for ipo_id in ipo_ids:
            try:
                generate_and_save_prospectus_summary(ipo_id)
                ok += 1
            except Exception:
                fail += 1
        return {"status": "ok" if fail == 0 else "partial", "count": len(ipo_ids), "ok": ok, "fail": fail}
    except Exception as e:
        return {"status": "error", "message": str(e)}
