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
from app.services.finance_reconstruct_service import (
    reconstruct_company_finance_all_from_txt as _reconstruct_company_finance_all_from_txt,
)
from app.services.prospectus_summary_service import generate_and_save_prospectus_summary
from app.services.rag_service import batch_seed_dart_rag_for_all_ipos as _batch_seed_dart_rag_for_all_ipos


@celery_app.task(bind=True)
def health_check(self):
    return {"status": "ok", "broker": "connected"}


@celery_app.task(bind=True)
def seed_dart_rag_all_ipos_task(self, force_refresh: bool = False):
    """전 IPO DART PDF·TXT 저장 및 Chroma 적재 (크롤/분석 배치보다 먼저 실행 권장)."""
    try:
        return _batch_seed_dart_rag_for_all_ipos(force_refresh=force_refresh)
    except Exception as e:
        return {"status": "error", "message": str(e)}


@celery_app.task(bind=True)
def reconstruct_company_finance_from_txt_task(self):
    """DART TXT 기반으로 company_finance를 재구성한다."""
    try:
        result = _reconstruct_company_finance_all_from_txt(only_missing=True)
        return {"status": "ok", **result}
    except Exception as e:
        return {"status": "error", "message": str(e)}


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
    cutoff_listing_dt = datetime(2026, 1, 1)
    s = get_sync_session()
    try:
        stmt = (
            select(Ipo.ipo_id, Company.company_name)
            .join(Company, Company.company_id == Ipo.company_id)
            .outerjoin(IpoAnalysis, IpoAnalysis.ipo_id == Ipo.ipo_id)
            .where(
                or_(
                    and_(
                        Ipo.df_end_dt.is_not(None),
                        Ipo.listing_dt.is_(None),
                        Ipo.df_end_dt >= cutoff_listing_dt,
                        or_(
                            IpoAnalysis.ipo_id.is_(None),
                            IpoAnalysis.prospectus_sum.is_(None),
                            IpoAnalysis.finance_summary.is_(None),
                        ),
                    ),
                    and_(
                        Ipo.df_end_dt.is_not(None),
                        Ipo.df_end_dt <= now,
                        Ipo.listing_dt.is_not(None),
                        Ipo.listing_dt >= cutoff_listing_dt,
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
    """상장일 미정 IPO는 prospectus/finance만 선행 생성하고, 상장일 확정 IPO는 수요예측 종료 후 전체 분석을 생성한다."""
    return _run_generate_ipo_analysis(limit=limit)


def _run_generate_ipo_analysis(*, limit: int = 0) -> dict:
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


@celery_app.task(bind=True)
def run_analysis_pipeline_task(self, force_refresh: bool = False, limit: int = 0):
    """
    분석 파이프라인 순차 보장 실행:
    1) DART RAG 시드 -> 2) company_finance 재구성 -> 3) IPO 분석
    """
    seed = seed_dart_rag_all_ipos_task.run(force_refresh=force_refresh)  # type: ignore[attr-defined]
    if seed.get("status") == "error":
        return {"status": "error", "step": "seed_dart_rag_all_ipos_task", "result": seed}

    finance = reconstruct_company_finance_from_txt_task.run()  # type: ignore[attr-defined]
    if finance.get("status") == "error":
        return {"status": "error", "step": "reconstruct_company_finance_from_txt_task", "result": finance}

    analysis = _run_generate_ipo_analysis(limit=limit)
    if analysis.get("status") == "error":
        return {"status": "error", "step": "generate_ipo_analysis_task", "result": analysis}

    return {
        "status": "ok",
        "pipeline": {
            "seed_dart_rag_all_ipos_task": seed,
            "reconstruct_company_finance_from_txt_task": finance,
            "generate_ipo_analysis_task": analysis,
        },
    }
