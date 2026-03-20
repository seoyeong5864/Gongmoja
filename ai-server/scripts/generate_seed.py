import asyncio
import os
import sys
from datetime import date

# 상위 디렉토리를 path에 추가하여 app 패키지를 찾을 수 있게 함
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from loguru import logger
from sqlalchemy import text
from app.core.database import get_sync_session, get_db
from app.services.crawler import crawl_38com
from app.services.ipo_service import save_ipos_to_db
from app.services.dart_client import enrich_and_save_ipo_from_dart

def clear_ipo_tables():
    logger.info("기존 공모주 데이터 삭제 중 (broker 제외)...")
    db = get_sync_session()
    try:
        db.execute(text("SET FOREIGN_KEY_CHECKS = 0;"))
        db.execute(text("TRUNCATE TABLE ipo_broker;"))
        db.execute(text("TRUNCATE TABLE company_finance;"))
        db.execute(text("TRUNCATE TABLE ipo;"))
        db.execute(text("TRUNCATE TABLE company;"))
        db.execute(text("SET FOREIGN_KEY_CHECKS = 1;"))
        db.commit()
    except Exception as e:
        db.rollback()
        logger.error(f"테이블 비우기 실패: {e}")
    finally:
        db.close()

async def collect_seed_data():
    clear_ipo_tables()
    
    start_dt = date(2026, 1, 1)
    end_dt = date(2026, 3, 31)
    
    logger.info(f"=== {start_dt} ~ {end_dt} 시드 데이터 수집 시작 ===")
    
    # 1. 38커뮤니케이션 크롤링
    raw_ipos = crawl_38com(listing_start=start_dt, listing_end=end_dt, delay_sec=0.2)
    logger.info(f"수집된 종목 수: {len(raw_ipos)}개")
    
    if not raw_ipos:
        logger.error("데이터를 수집하지 못했습니다.")
        return

    # 2. DB 적재
    async for db in get_db():
        await save_ipos_to_db(db, raw_ipos)
        break
    
    # 3. DART 보완
    logger.info("=== DART API를 통한 결측치 보완 진행 ===")
    result = enrich_and_save_ipo_from_dart(only_null=True, delay_sec=0.2)
    logger.info(f"DART 보완 완료: {result}")
    
    logger.info("=== 시드 데이터 DB 적재 파이프라인 완료 ===")

if __name__ == "__main__":
    asyncio.run(collect_seed_data())
