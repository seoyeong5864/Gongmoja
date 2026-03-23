import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete

from app.models.db_models import Company, Ipo, IpoBroker, Broker, CompanyFinance, IpoStatus
from app.services.crawler import RawIpoData

logger = logging.getLogger(__name__)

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

        # 재무 정보 (CompanyFinance)
        if raw.finances:
            res_fin = await db.execute(select(CompanyFinance).where(CompanyFinance.company_id == company.company_id))
            existing_fin = {f.base_year: f for f in res_fin.scalars().all()}
            for year, fs in raw.finances.items():
                if year < 1000 or year > 3000:
                    continue
                revenue = fs.get("revenue", 0)
                op_profit = fs.get("op_profit", 0)
                net_income = fs.get("net_income", 0)
                if year in existing_fin:
                    existing_fin[year].revenue = revenue
                    existing_fin[year].op_profit = op_profit
                    existing_fin[year].net_income = net_income
                else:
                    new_fin = CompanyFinance(
                        company_id=company.company_id,
                        base_year=year,
                        revenue=revenue,
                        op_profit=op_profit,
                        net_income=net_income
                    )
                    db.add(new_fin)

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
        if should_update(ipo.total_shares, raw.total_shares): ipo.total_shares = raw.total_shares
        if should_update(ipo.total_amount, raw.total_amount): ipo.total_amount = raw.total_amount
        if should_update(ipo.min_sub_qty, raw.min_sub_qty): ipo.min_sub_qty = raw.min_sub_qty
        if should_update(ipo.min_margin_amt, raw.min_margin_amt): ipo.min_margin_amt = raw.min_margin_amt
        if should_update(ipo.put_back_option, raw.put_back_option): ipo.put_back_option = raw.put_back_option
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
            for uw_name, qty in raw.underwriters.items():
                # "유안타증권(주)" 같이 들어올 수 있으므로 정리
                clean_name = uw_name.replace("(주)", "").replace("㈜", "").strip()
                b_id = broker_map.get(clean_name)
                if not b_id:
                    # 이름 일부 매칭 시도
                    for bn, bid in broker_map.items():
                        if bn in clean_name or clean_name in bn:
                            b_id = bid
                            break
                            
                if b_id:
                    new_ub = IpoBroker(
                        ipo_id=ipo.ipo_id,
                        broker_id=b_id,
                        allocated_qty=qty
                    )
                    db.add(new_ub)

    await db.commit()
    logger.info(f"[DB] 저장 완료: 총 {len(raw_ipos)}건 처리")
