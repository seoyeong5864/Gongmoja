import logging
import time
from datetime import datetime, date, timedelta
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.core.database import get_sync_session
from app.models.db_models import Company, Ipo, IpoBroker, Broker, IpoStatus
from app.services import crawler, dart_client, kis_client
from app.services.crawler import RawIpoData
from app.services.company_filters import is_spac_company_name

logger = logging.getLogger(__name__)


def infer_predict_rates_by_allocation(
    pairs: list[tuple[int, int]], *, ipo_id: int = 0
) -> dict[int, float]:
    """
    원천 미제공 시 추정: 배정비율(대비 max) + ipo_id 바이어스 + IPO 내 슬롯(배정 큰 순) + 해시 지터 + broker 미세오프셋.
    스케일은 seed_ipo_history.predict_rate와 유사하게 약 0.52~1.65.
    """
    valid = [(b, q) for b, q in pairs if q and q > 0]
    if not valid:
        return {}
    max_qty = max(q for _, q in valid)
    ipo_bias = ((ipo_id % 11) - 5) * 0.028
    ordered = sorted(valid, key=lambda x: (-x[1], x[0]))
    out: dict[int, float] = {}
    for slot, (bid, qty) in enumerate(ordered):
        raw = 0.52 + 0.55 * (qty / max_qty) + ipo_bias + slot * 0.011
        salt = (bid * 31 + ipo_id * 13 + qty % 131 + max_qty % 89 + slot * 7) % 19
        jitter = (salt / 18.0) * 0.34 - 0.17
        raw = (
            raw
            + jitter
            + (bid % 11) * 0.009
            + ((ipo_id + bid * 5) % 13) * 0.006
            + ((ipo_id ^ bid) & 7) * 0.016
        )
        out[bid] = round(float(min(1.65, max(0.52, raw))), 2)
    return out


def backfill_ipo_broker_predict_rates(session: Session) -> int:
    """predict_rate가 NULL인 ipo_broker 행에 대해 배정 비율 기반 추정값을 채운다."""
    ipo_ids = session.execute(
        select(IpoBroker.ipo_id).distinct().where(IpoBroker.predict_rate.is_(None))
    ).scalars().all()
    updated = 0
    for ipo_id in ipo_ids:
        rows = session.execute(select(IpoBroker).where(IpoBroker.ipo_id == ipo_id)).scalars().all()
        pairs = [(r.broker_id, r.allocated_qty or 0) for r in rows]
        rates = infer_predict_rates_by_allocation(pairs, ipo_id=ipo_id)
        for r in rows:
            if r.predict_rate is None and r.broker_id in rates:
                r.predict_rate = rates[r.broker_id]
                updated += 1
    return updated


async def save_ipos_to_db(db: AsyncSession, raw_ipos: list[RawIpoData]) -> None:
    """수집된 RawIpoData 목록을 DB에 저장하거나 업데이트합니다."""
    # 1. 존재하는 증권사 매핑 조회
    brokers_result = await db.execute(select(Broker))
    brokers = brokers_result.scalars().all()
    broker_map = {b.broker_name: b.broker_id for b in brokers}
    
    # 이름 정규화 보조 매핑 (수집된 이름이 미묘하게 다를 수 있음)
    # 예: 한국투자증권 -> 한국투자증권
    # 만약 매핑 안 되는 것은 무시.
    logger.info(f"[DB] 저장 시작: {len(raw_ipos)}건")

    for raw in raw_ipos:
        if not raw.company_name:
            continue
        if is_spac_company_name(raw.company_name):
            continue
            
        company = None
        # 1) 종목코드로 조회 (TBD 아님)
        if raw.stock_code and raw.stock_code != "TBD":
            res = await db.execute(select(Company).where(Company.stock_code == raw.stock_code))
            company = res.scalars().first()
        
        # 2) 이름으로 조회
        if not company:
            res = await db.execute(select(Company).where(Company.company_name == raw.company_name))
            company = res.scalars().first()
            
        # 신규 생성
        if not company:
            stock_code = raw.stock_code
            if stock_code == "TBD" or not stock_code:
                # db_models.py에서 stock_code는 unique=True. TBD가 중복되면 에러 생김.
                stock_code = f"T_{raw.no}"[:10]
            
            company = Company(
                company_name=raw.company_name,
                stock_code=stock_code,
                sector=raw.sector[:50] if raw.sector else "정보 없음"
            )
            db.add(company)
            await db.flush() # company_id 획득
        else:
            # 업데이트 필요 시
            if raw.stock_code and raw.stock_code != "TBD" and company.stock_code.startswith("T_"):
                company.stock_code = raw.stock_code
            if raw.sector:
                company.sector = raw.sector[:50]
            await db.flush()

        # Ipo 조회 또는 생성
        res_ipo = await db.execute(select(Ipo).where(Ipo.company_id == company.company_id))
        ipo = res_ipo.scalars().first()
        if not ipo:
            ipo = Ipo(company_id=company.company_id)
            db.add(ipo)
            
        # Ipo 필드 업데이트 (상장 전이면 38com 최신 정보로 갱신, 상장 후면 결측치만 보완)
        is_not_completed = (ipo.status != IpoStatus.COMPLETED)
        
        def should_update(current_val, new_val):
            if new_val is None: return False
            if is_not_completed: return True # 상장 전엔 무조건 최신 정보(38com) 반영
            return current_val is None # 상장 후엔 결측치만 보충
            
        if should_update(ipo.df_start_dt, raw.df_start_dt): ipo.df_start_dt = raw.df_start_dt
        if should_update(ipo.df_end_dt, raw.df_end_dt): ipo.df_end_dt = raw.df_end_dt
        if should_update(ipo.sub_start_dt, raw.sub_start_dt): ipo.sub_start_dt = raw.sub_start_dt
        if should_update(ipo.sub_end_dt, raw.sub_end_dt): ipo.sub_end_dt = raw.sub_end_dt
        if should_update(ipo.refund_dt, raw.refund_dt): ipo.refund_dt = raw.refund_dt
        if should_update(ipo.listing_dt, raw.listing_dt): ipo.listing_dt = raw.listing_dt
        if should_update(ipo.hope_price_min, raw.hope_price_min): ipo.hope_price_min = raw.hope_price_min
        if should_update(ipo.hope_price_max, raw.hope_price_max): ipo.hope_price_max = raw.hope_price_max
        if should_update(ipo.final_price, raw.final_price): ipo.final_price = raw.final_price
        if raw.total_shares: ipo.total_shares = raw.total_shares
        if raw.total_amount: ipo.total_amount = raw.total_amount
        if raw.min_sub_qty: ipo.min_sub_qty = raw.min_sub_qty
        if raw.min_margin_amt: ipo.min_margin_amt = raw.min_margin_amt
        
        # 환매청구권: 38com 데이터가 명시적으로 'Y'/'N'일 때만 업데이트 (None이면 유지)
        if raw.put_back_option: 
            val = raw.put_back_option
            if isinstance(val, str):
                ipo.put_back_option = (val.upper() == "Y")
            else:
                ipo.put_back_option = bool(val)
        if should_update(ipo.inst_part_cnt, raw.inst_part_cnt): ipo.inst_part_cnt = raw.inst_part_cnt
        if should_update(ipo.inst_comp_rate, raw.inst_comp_rate): ipo.inst_comp_rate = raw.inst_comp_rate
        if should_update(ipo.pledge_rate, raw.pledge_rate): ipo.pledge_rate = raw.pledge_rate
        if should_update(ipo.circulating_rate, raw.circulating_rate): ipo.circulating_rate = raw.circulating_rate
        if should_update(ipo.old_share_ratio, raw.old_share_ratio): ipo.old_share_ratio = raw.old_share_ratio
        
        # status는 현재 날짜 기준 상태값이므로 상장 전후 상관없이 최신화 유지
        ipo.status = raw.status
        
        await db.flush()

        # IpoBroker 처리 (기존 정보 완전 교체)
        await db.execute(delete(IpoBroker).where(IpoBroker.ipo_id == ipo.ipo_id))

        if raw.underwriters:
            matched: list[tuple[int, int]] = []
            for uw_name, qty in raw.underwriters.items():
                clean_name = uw_name.replace("(주)", "").replace("㈜", "").strip()
                b_id = broker_map.get(clean_name)
                if not b_id:
                    for bn, bid in broker_map.items():
                        if bn in clean_name or clean_name in bn:
                            b_id = bid
                            break
                if b_id:
                    matched.append((b_id, qty))
            rates = infer_predict_rates_by_allocation(matched, ipo_id=ipo.ipo_id)
            for b_id, qty in matched:
                db.add(
                    IpoBroker(
                        ipo_id=ipo.ipo_id,
                        broker_id=b_id,
                        allocated_qty=qty,
                        predict_rate=rates.get(b_id),
                    )
                )

    await db.commit()
    logger.info(f"[DB] 저장 완료: 총 {len(raw_ipos)}건 처리")


def enrich_ipo_initial_prices(only_null: bool = True, force_update: bool = False) -> dict[str, Any]:
    """
    KIS API를 사용하여 상장일 시가, 고가, 종가 데이터를 보강한다.
    force_update=True이면 기존 데이터가 있어도 KIS에서 다시 가져와 덮어쓴다.
    """
    session = get_sync_session()
    now = datetime.now()
    
    # 상장일이 오늘 이전인 것 조회
    query = session.query(Ipo).join(Company).filter(Ipo.listing_dt < now)
    
    if only_null and not force_update:
        from sqlalchemy import or_
        query = query.filter(or_(
            Ipo.initial_open_price.is_(None),
            Ipo.initial_high_price.is_(None),
            Ipo.initial_close_price.is_(None)
        ))
        
    missing_ipos = query.all()
    if not missing_ipos:
        logger.info("No IPOs to enrich (KIS).")
        return {"status": "ok", "updated": 0, "total": 0}
        
    logger.info("Found %d IPOs for KIS price enrichment. Starting...", len(missing_ipos))
    
    try:
        token = kis_client.get_access_token()
    except Exception as e:
        logger.error("Failed to get KIS access token: %s", str(e))
        return {"status": "error", "message": str(e)}
        
    updated_count = 0
    for ipo in missing_ipos:
        company = ipo.company
        if is_spac_company_name(company.company_name):
            continue
        if not ipo.listing_dt:
            continue
            
        logger.info("Enriching %s (%s) on %s via KIS", company.company_name, company.stock_code, ipo.listing_dt.date())
        
        prices = kis_client.fetch_daily_price(token, company.stock_code, ipo.listing_dt)
        if not prices:
            # +3일까지 시도
            for i in range(1, 4):
                next_date = ipo.listing_dt + timedelta(days=i)
                if next_date > now: break
                prices = kis_client.fetch_daily_price(token, company.stock_code, next_date)
                if prices: break
        
        if prices:
            # 이상치 체크: 시세가 공모가의 1/2 미만이면 KIS 데이터 오류 가능성 높음 (예: 더즌 1/3 에러)
            k_open, k_high, k_close = prices.get("open"), prices.get("high"), prices.get("close")
            if ipo.final_price and k_open and k_open < (ipo.final_price * 0.5):
                logger.warning("Abnormal KIS price detected for %s: Open %d vs Final %d. Skipping.", 
                               company.company_name, k_open, ipo.final_price)
                continue
                
            ipo.initial_open_price = k_open
            ipo.initial_high_price = k_high
            ipo.initial_close_price = k_close
            updated_count += 1
            if updated_count % 10 == 0:
                session.commit()
            time.sleep(0.2)
        else:
            logger.warning("Could not find KIS price for %s", company.company_name)
            
    session.commit()
    logger.info("KIS Enrichment complete. Updated %d items.", updated_count)
    return {"status": "ok", "updated": updated_count, "total": len(missing_ipos)}


def enrich_ipo_initial_prices_v2(start_dt_str: str = "2024-01-01", force_update: bool = False) -> dict[str, Any]:
    """
    38커뮤니케이션 '신규상장' 정보를 사용하여 상장일 시가, 종가를 보강한다.
    """
    from datetime import date as _date
    start_dt = _date.fromisoformat(start_dt_str)
    end_dt = _date.today()
    
    logger.info("Enriching IPO initial prices from 38com (since %s, force=%s)", start_dt, force_update)
    
    # 1. 수집
    scraped_data = crawler.crawl_new_listings_prices(start_dt, end_dt, max_pages=15)
    if not scraped_data:
        return {"status": "no_data", "updated": 0}
        
    # 2. 업데이트
    session = get_sync_session()
    ipos = session.query(Ipo).join(Company).all()
    
    # 정규화된 이름 맵핑
    from app.services.dart_client import normalize_company_name
    ipo_map: dict[str, list[Ipo]] = {}
    for ipo in ipos:
        n = normalize_company_name(ipo.company.company_name)
        if n not in ipo_map: ipo_map[n] = []
        ipo_map[n].append(ipo)
        
    updated = 0
    for item in scraped_data:
        if is_spac_company_name(item["company_name"]):
            continue
        norm_name = normalize_company_name(item["company_name"])
        matches = ipo_map.get(norm_name)
        if not matches: continue
        
        for ipo in matches:
            # 상장일 전후 2일 내 일치하면 동일 종목으로 간주
            if ipo.listing_dt and abs((ipo.listing_dt.date() - item["listing_dt"].date()).days) <= 2:
                dirty = False
                # 기존 값이 없거나, force_update가 True일 때 보강
                if item["initial_open"]:
                    if ipo.initial_open_price is None or force_update:
                        ipo.initial_open_price = item["initial_open"]
                        dirty = True
                if item["initial_close"]:
                    if ipo.initial_close_price is None or force_update:
                        ipo.initial_close_price = item["initial_close"]
                        dirty = True
                if dirty:
                    updated += 1
                break
                
    if updated > 0:
        session.commit()
        logger.info("Finished 38com enrichment. Updated %d items.", updated)
    return {"status": "ok", "updated": updated, "scraped": len(scraped_data)}


def enrich_ipo_putback_option() -> dict[str, Any]:
    """
    DART API(증권신고서 estkRs)를 조회하여 환매청구권(Put-back Option) 여부를 보강한다.
    """
    session = get_sync_session()
    # 상장일 조건 없이 전체 IPO 대상 (결측치만 보완)
    ipos = session.query(Ipo).filter(Ipo.put_back_option.is_(None)).all()
    
    if not ipos:
        logger.info("No IPOs missing put-back option data.")
        return {"status": "ok", "updated": 0}
        
    logger.info("Enriching put-back options for %d IPOs via DART...", len(ipos))
    updated_count = 0
    for ipo in ipos:
        company = ipo.company
        if is_spac_company_name(company.company_name):
            continue
        # DART에서 환매청구권 여부 조회
        has_option = dart_client.fetch_putback_option(company.company_name)
        if has_option is not None:
            ipo.put_back_option = has_option
            updated_count += 1
            if updated_count % 10 == 0:
                session.commit()
            time.sleep(0.1) # Rate limit 방지
            
    session.commit()
    return {"status": "ok", "updated": updated_count}


def enrich_ipo_brokers_from_dart() -> dict[str, Any]:
    """
    ipo_broker 데이터가 없는 IPO를 대상으로 DART 증권신고서에서 인수인 정보를 가져와 저장한다.
    38com에서 과거 IPO의 주관사 데이터를 제공하지 않는 경우를 보완한다.
    """
    from sqlalchemy import not_, exists
    from app.services.dart_client import (
        get_corp_code_by_stock_code,
        fetch_estk_rs,
        parse_underwriters_from_estk_rs,
    )

    session = get_sync_session()
    try:
        brokers = session.execute(select(Broker)).scalars().all()
        broker_map = {b.broker_name: b.broker_id for b in brokers}

        broker_subq = select(IpoBroker.ipo_id).distinct()
        ipos = session.execute(
            select(Ipo, Company)
            .join(Company, Ipo.company_id == Company.company_id)
            .where(not_(Ipo.ipo_id.in_(broker_subq)))
        ).all()

        if not ipos:
            logger.info("[DART broker] 모든 IPO에 브로커 데이터 존재, 보강 불필요")
            pr_n = backfill_ipo_broker_predict_rates(session)
            session.commit()
            return {"status": "ok", "updated": 0, "predict_rate_rows": pr_n}

        logger.info("[DART broker] 브로커 미보유 IPO %d건 보강 시작", len(ipos))
        updated = 0
        for ipo, company in ipos:
            if is_spac_company_name(company.company_name):
                continue
            corp_code = get_corp_code_by_stock_code(
                company.stock_code, company_name=company.company_name
            )
            if not corp_code:
                continue

            data = fetch_estk_rs(corp_code, "20230101", "20270101")
            underwriters = parse_underwriters_from_estk_rs(data)
            if not underwriters:
                continue

            added = False
            for uw_name, qty in underwriters.items():
                clean = uw_name.replace("(주)", "").replace("㈜", "").strip()
                b_id = broker_map.get(clean)
                if not b_id:
                    for bn, bid in broker_map.items():
                        if bn in clean or clean in bn:
                            b_id = bid
                            break
                if b_id:
                    session.add(IpoBroker(ipo_id=ipo.ipo_id, broker_id=b_id, allocated_qty=qty))
                    added = True

            if added:
                updated += 1
                if updated % 10 == 0:
                    session.commit()

            time.sleep(0.15)

        pr_n = backfill_ipo_broker_predict_rates(session)
        session.commit()
        logger.info("[DART broker] 보강 완료: %d건, predict_rate 보강 %d행", updated, pr_n)
        return {"status": "ok", "updated": updated, "total": len(ipos), "predict_rate_rows": pr_n}
    except Exception as e:
        session.rollback()
        logger.exception("[DART broker] 보강 실패: %s", e)
        return {"status": "error", "message": str(e)}
    finally:
        session.close()


def crawl_and_save_ipos(start_date: date = None, end_date: date = None) -> dict[str, Any]:
    """
    38커뮤니케이션에서 IPO 목록을 크롤링하고 DB에 저장하는 동기 래퍼 함수.
    """
    import asyncio
    if start_date is None:
        start_date = date.today() - timedelta(days=365)
    if end_date is None:
        end_date = date.today()
        
    logger.info("Crawling IPOs from %s to %s", start_date, end_date)
    raw_ipos = crawler.crawl_38com(listing_start=start_date, listing_end=end_date)
    
    # 비동기 함수 실행
    from app.core.database import async_session_factory
    async def _run():
        async with async_session_factory() as db:
            await save_ipos_to_db(db, raw_ipos)
            
    asyncio.run(_run())
    return {"status": "ok", "count": len(raw_ipos)}
