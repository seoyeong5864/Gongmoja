import logging
import sys
import asyncio
from datetime import datetime, date
from app.services.ipo_service import (
    save_ipos_to_db, 
    enrich_ipo_putback_option, 
    enrich_ipo_initial_prices,
    enrich_ipo_initial_prices_v2
)
from app.services import crawler
from app.core.database import async_session_factory, get_sync_session
from sqlalchemy import text

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s', stream=sys.stdout)
logger = logging.getLogger("master_recovery")

async def master_reconstruction():
    logger.info("Starting Master Reconstruction Pipeline v2 (Final Fix)...")
    
    # 0. Clean Slat
    try:
        logger.info("[Step 0] Truncating tables for clean rebuild...")
        session = get_sync_session()
        session.execute(text("SET FOREIGN_KEY_CHECKS = 0;"))
        session.execute(text("TRUNCATE TABLE company_finance;"))
        session.execute(text("TRUNCATE TABLE ipo_broker;"))
        session.execute(text("TRUNCATE TABLE ipo;"))
        session.execute(text("TRUNCATE TABLE company;"))
        session.execute(text("SET FOREIGN_KEY_CHECKS = 1;"))
        session.commit()
        session.close()
        logger.info("[Step 0] Truncate successful.")
    except Exception as e:
        logger.warning("[Step 0] Truncate failed (might be permissions), continuing: %s", str(e))

    # 1. Scrape basic IPO list from 38com (Baseline + Financials)
    try:
        logger.info("[Step 1] Crawling IPO list from 38com (including Financials)...")
        # 2024년 1월 1일부터 현재까지의 데이터를 수집
        raw_ipos = crawler.crawl_38com(listing_start=date(2024, 1, 1), listing_end=date.today())
        logger.info(f"[Step 1] Collected {len(raw_ipos)} items. Saving to DB...")
        
        async with async_session_factory() as db:
            await save_ipos_to_db(db, raw_ipos)
            
        logger.info("[Step 1] Initial list & financial collection successful.")
    except Exception as e:
        logger.error("[Step 1] Failed: %s", str(e), exc_info=True)
        return

    # 2. Enrich Put-back Option via DART (Sync)
    try:
        logger.info("[Step 2] Enriching Put-back options via DART...")
        res_pb = enrich_ipo_putback_option()
        logger.info("[Step 2] Done. Result: %s", res_pb)
    except Exception as e:
        logger.warning("[Step 2] Put-back enrichment failed: %s", str(e))

    # 3. Enrich Initial Prices via KIS (Historical, Sync)
    try:
        logger.info("[Step 3] Enriching Initial Prices via KIS API (Source of Truth)...")
        # force_update=True로 하여 초기 수집 데이터를 공식 데이터로 덮어씀
        res_price = enrich_ipo_initial_prices(only_null=False, force_update=True)
        logger.info("[Step 3] Done. Result: %s", res_price)
    except Exception as e:
        logger.warning("[Step 3] KIS Price enrichment failed: %s", str(e))

    # 4. Correct Prices via 38com (Backup for KIS Outliers/Nulls)
    try:
        logger.info("[Step 4] Correcting anomalous prices via 38com New Listing table...")
        # KIS에서 실패했거나 이상치로 판단되었지만 자동으로 걸러지지 못한 항목(예: CK솔루션)을 
        # 38com 데이터로 강제 보정 (force_update=True)
        res_corr = enrich_ipo_initial_prices_v2(start_dt_str="2024-01-01", force_update=True)
        logger.info("[Step 4] Done. Result: %s", res_corr)
    except Exception as e:
        logger.warning("[Step 4] 38com correction failed: %s", str(e))

    logger.info("Master Reconstruction Pipeline v2 Finished.")

if __name__ == "__main__":
    asyncio.run(master_reconstruction())
