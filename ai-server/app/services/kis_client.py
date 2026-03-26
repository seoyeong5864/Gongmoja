"""한국투자증권 API 클라이언트. OAuth 토큰 발급, 공모주 일정 조회, DB 적재."""

from datetime import datetime, timedelta
from typing import Any

import httpx
from loguru import logger
from sqlalchemy import select
from sqlalchemy.orm import Session
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.config import settings
from app.core.database import get_sync_session
from app.models.db_models import Broker, Company, Ipo, IpoBroker, IpoStatus
from app.services.company_filters import is_spac_company_name

CHUNK_SIZE = 100
KIS_TOKEN_CACHE_KEY = "kis:token"
KIS_TOKEN_CACHE_TTL = 82800

# 공모주 일정 조회 tr_id. 예탁원정보(공모주청약일정) [국내주식-151]. .env KIS_TR_ID_PUB_OFFER로 덮어쓰기 가능.
DEFAULT_TR_ID_PUB_OFFER = "HHKDB669108C0"


def _parse_dt(value: Any) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value
    s = str(value).strip()
    if not s:
        return None
    for fmt in ("%Y%m%d", "%Y-%m-%d", "%Y-%m-%d %H:%M:%S", "%Y/%m/%d"):
        try:
            return datetime.strptime(s[:10].replace("-", "").replace("/", ""), "%Y%m%d")
        except ValueError:
            continue
    try:
        return datetime.strptime(s[:8], "%Y%m%d")
    except (ValueError, IndexError):
        return None


def _parse_int(value: Any) -> int | None:
    if value is None:
        return None
    s = str(value).strip()
    if not s or s in {"-", "--", "null", "none"}:
        return None
    s = s.replace(",", "")
    try:
        return int(float(s))
    except (TypeError, ValueError):
        return None


def _parse_float(value: Any) -> float | None:
    if value is None:
        return None
    s = str(value).strip()
    if not s or s in {"-", "--", "null", "none"}:
        return None
    s = s.replace(",", "")
    try:
        return float(s)
    except (TypeError, ValueError):
        return None


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def get_access_token() -> str:
    url = f"{settings.KIS_BASE_URL.rstrip('/')}/oauth2/tokenP"
    body = {
        "grant_type": "client_credentials",
        "appkey": settings.KIS_APP_KEY,
        "appsecret": settings.KIS_APP_SECRET,
    }
    with httpx.Client(timeout=30.0) as client:
        resp = client.post(url, json=body)
        resp.raise_for_status()
        data = resp.json()
    token = data.get("access_token")
    if not token:
        raise ValueError("KIS token response missing access_token")
    logger.info("KIS access token issued")
    return token


def _map_item_to_ipo_row(item: dict[str, Any]) -> dict[str, Any]:
    """
    TR151(예탁원정보 공모주청약일정) output1 필드 → ipo/company ERD 매핑.
    스펙: record_date, sht_cd, isin_name, fix_subscr_pri, face_value, subscr_dt,
    pay_dt, refund_dt, list_dt, lead_mgr, pub_bf_cap, pub_af_cap, assign_stk_qty.
    """
    def g(*keys: str, default=None):
        for k in keys:
            if k not in item:
                continue
            v = item[k]
            if v is None:
                continue
            if isinstance(v, str) and not v.strip():
                continue
            return v
        return default

    stock_code = str(g("sht_cd", "ISIN_CD", "SHT_CD", "shtn_iscd", "iscd", "stock_code")).strip() or None
    if not stock_code or len(stock_code) < 4:
        stock_code = g("stck_issu_iscd") or stock_code
    company_name = str(g("isin_name", "ISIN_NAME", "stck_issu_nm", "kor_name", "company_name")).strip() or "(미상)"
    _sector = g("inds", "sector", "induty_nm", "INDY_CD")
    sector = (str(_sector).strip() if _sector is not None else "") or "기타"

    sub_start = sub_end = None
    subscr_dt_raw = g("subscr_dt")
    if subscr_dt_raw:
        parts = str(subscr_dt_raw).strip().split(" ~ ")
        if len(parts) >= 1:
            sub_start = _parse_dt(parts[0].strip())
        if len(parts) >= 2:
            sub_end = _parse_dt(parts[1].strip())
    if sub_start is None:
        sub_start = _parse_dt(g("PBOF_STRT_DT", "sub_sta_dt", "sub_start_dt"))
    if sub_end is None:
        sub_end = _parse_dt(g("PBOF_END_DT", "sub_end_dt", "sub_end_dt"))
    listing_dt = _parse_dt(g("list_dt", "LIST_DT", "stck_issu_dt", "listing_dt", "PBOF_PRST_DT"))
    refund_dt = _parse_dt(g("refund_dt", "rfd_dt", "RFD_DT"))
    df_start = _parse_dt(g("df_sta_dt", "df_start_dt"))
    df_end = _parse_dt(g("df_end_dt", "df_end_dt"))

    final_price = _parse_int(g("fix_subscr_pri", "PBOF_PRC", "fnl_stck_prpr", "stck_prpr", "final_price"))
    hope_min = _parse_int(g("hope_stck_prpr_min", "hope_price_min", "fix_subscr_pri", "PBOF_PRC"))
    hope_max = _parse_int(g("hope_stck_prpr_max", "hope_price_max", "fix_subscr_pri", "PBOF_PRC"))
    total_shares = _parse_int(g("assign_stk_qty", "tot_issu_stck_cnt", "total_shares"))
    total_amount = _parse_int(g("tot_issu_amt", "total_amount"))
    if total_amount is None and final_price is not None and total_shares is not None:
        total_amount = final_price * total_shares
    min_sub_qty = _parse_int(g("min_sbsc_cnt", "min_sub_qty"))
    min_margin_amt = _parse_int(g("sbsc_limit_amt", "min_margin_amt"))

    lead_mgr_raw = g("lead_mgr")
    lead_mgrs = (
        [n.strip() for n in str(lead_mgr_raw).split(",") if n.strip()]
        if lead_mgr_raw
        else []
    )

    return {
        "stock_code": stock_code,
        "company_name": company_name,
        "sector": sector,
        "df_start_dt": df_start,
        "df_end_dt": df_end,
        "sub_start_dt": sub_start,
        "sub_end_dt": sub_end,
        "refund_dt": refund_dt,
        "listing_dt": listing_dt,
        "hope_price_min": hope_min,
        "hope_price_max": hope_max,
        "final_price": final_price,
        "total_shares": total_shares,
        "total_amount": total_amount,
        "min_sub_qty": min_sub_qty,
        "min_margin_amt": min_margin_amt,
        "put_back_option": None,
        "inst_part_cnt": _parse_int(g("inst_part_cnt")),
        "inst_comp_rate": _parse_float(g("inst_comp_rate", "inst_comp_rt")),
        "pledge_rate": _parse_float(g("pledge_rate", "pledge_rt")),
        "circulating_rate": _parse_float(g("circulating_rate", "circulating_rt")),
        "old_share_ratio": _parse_float(g("old_share_ratio", "old_share_rt")),
        "lead_mgrs": lead_mgrs,
    }


def _get_tr_id_pub_offer() -> str:
    tr_id = (settings.KIS_TR_ID_PUB_OFFER or "").strip() or DEFAULT_TR_ID_PUB_OFFER
    return tr_id


def fetch_pub_offer(token: str) -> list[dict[str, Any]]:
    tr_id = _get_tr_id_pub_offer()
    logger.info("KIS pub-offer tr_id: {}", tr_id)
    url = f"{settings.KIS_BASE_URL.rstrip('/')}/uapi/domestic-stock/v1/ksdinfo/pub-offer"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json; charset=utf-8",
        "appkey": settings.KIS_APP_KEY,
        "appsecret": settings.KIS_APP_SECRET,
        "tr_id": tr_id,
        "custtype": "P",
    }
    today = datetime.utcnow()
    start_dt = today.strftime("%Y%m%d")
    end_dt = (today + timedelta(days=30)).strftime("%Y%m%d")
    params = {
        "SHT_CD": "",
        "CTS": "",
        "F_DT": start_dt,
        "T_DT": end_dt,
    }
    with httpx.Client(timeout=30.0) as client:
        resp = client.get(url, headers=headers, params=params)
        resp.raise_for_status()
        data = resp.json()

    rt_cd = data.get("rt_cd")
    if rt_cd != "0":
        msg = data.get("msg1", data.get("msg_cd", "Unknown error"))
        raise RuntimeError(f"KIS API error: {msg}")

    def _describe(v: Any) -> str:
        if v is None:
            return "None"
        if isinstance(v, list):
            return f"list(len={len(v)})"
        if isinstance(v, dict):
            return f"dict(keys={list(v.keys())[:8]})"
        return f"{type(v).__name__}({repr(v)[:80]})"

    logger.info(
        "KIS pub-offer response: rt_cd={} msg_cd={} msg1={} | output={} output1={} output2={} | all_keys={}",
        data.get("rt_cd"),
        data.get("msg_cd"),
        (data.get("msg1") or "")[:60],
        _describe(data.get("output")),
        _describe(data.get("output1")),
        _describe(data.get("output2")),
        list(data.keys()),
    )

    raw_output = data.get("output") or data.get("output1") or data.get("output2")
    if raw_output is None or (isinstance(raw_output, str) and not raw_output.strip()):
        logger.info("KIS pub-offer: API returned no data (output null/empty)")
        return []
    output = raw_output
    if isinstance(output, list) and len(output) == 0:
        logger.info(
            "KIS pub-offer: API 정상 응답, 조회 기간 내 공모주 0건 (기간: {} ~ {}).",
            params.get("F_DT"),
            params.get("T_DT"),
        )
        return []
    if isinstance(output, dict):
        if not output:
            output = []
        elif any(isinstance(v, list) for v in output.values()):
            for v in output.values():
                if isinstance(v, list):
                    output = v
                    break
            else:
                output = [output]
        else:
            output = [output]
    if not isinstance(output, list):
        logger.warning(
            "KIS pub-offer: output1 type={}, repr={}",
            type(raw_output).__name__,
            repr(raw_output)[:300],
        )
        return []

    if output and isinstance(output[0], list):
        output = output[0]

    if not output:
        logger.info("KIS pub-offer: API returned 0 items (조회 기간 내 공모주 없음 가능)")
        return []

    first = output[0] if output and isinstance(output[0], dict) else {}
    logger.info("KIS pub-offer: raw count={}, first_item_keys={}", len(output), list(first.keys()))

    rows = []
    for item in output:
        if not isinstance(item, dict):
            continue
        mapped = _map_item_to_ipo_row(item)
        code = mapped.get("stock_code")
        if code:
            rows.append(mapped)
        else:
            name = mapped.get("company_name", "(미상)")
            logger.debug("KIS pub-offer: item skipped (no stock_code), company_name={}", name)
    logger.info("KIS pub-offer fetched: {} items (mapped)", len(rows))
    return rows


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def fetch_daily_price(token: str, stock_code: str, target_date: datetime) -> dict[str, int] | None:
    """
    TR FHKST01010400(국내주식 일별 시세 조회)를 사용하여 특정 날짜의 시가, 고가, 종가 조회.
    코스피(J), 코스닥(Q) 둘 다 시도.
    """
    url = f"{settings.KIS_BASE_URL.rstrip('/')}/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice"
    date_str = target_date.strftime("%Y%m%d")
    
    # FHKST01010400는 'J' 코드로 대부분의 국내 주식(코스피/코스닥) 조회 가능
    mrkt_div = "J"
    # KIS API (Domestic Stock Daily Historical) - FHKST03010100
    headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Authorization": f"Bearer {token}",
        "appkey": settings.KIS_APP_KEY,
        "appsecret": settings.KIS_APP_SECRET,
        "tr_id": "FHKST03010100", # Historical TR
        "custtype": "P",
    }
    
    # 상장일 당일 조회를 위해 시작/종료일을 상장일로 설정
    # FHKST03010100은 특정 기간의 데이터를 묶어서 반환하므로 범위를 좁히는 것이 유리
    params = {
        "FID_COND_MRKT_DIV_CODE": mrkt_div,
        "FID_INPUT_ISCD": stock_code,
        "FID_INPUT_DATE_1": date_str,
        "FID_INPUT_DATE_2": date_str,
        "FID_PERIOD_DIV_CODE": "D",
        "FID_ORG_ADJ_PRC": "0",
    }
    
    try:
        url = f"{settings.KIS_BASE_URL.rstrip('/')}/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice"
        logger.debug("Requesting KIS daily price for %s on %s (TR: FHKST03010100)", stock_code, date_str)
        with httpx.Client(timeout=30.0) as client:
            resp = client.get(url, headers=headers, params=params)
            if resp.status_code != 200:
                logger.warning("KIS daily price: HTTP %s error (TR: FHKST03010100)", resp.status_code)
                return None
                
            data = resp.json()
            if data.get("rt_cd") != "0":
                logger.debug("KIS daily price error for %s: %s", stock_code, data.get("msg1"))
                return None
                
            output2 = data.get("output2")
            if not output2 or not isinstance(output2, list):
                return None
                
            # 리스트를 순회하며 정확한 날짜 매칭
            for item in output2:
                if item.get("stck_bsop_date") == date_str:
                    return {
                        "open": _parse_int(item.get("stck_oprc")),
                        "high": _parse_int(item.get("stck_hgpr")),
                        "low": _parse_int(item.get("stck_lwpr")),
                        "close": _parse_int(item.get("stck_clpr")),
                    }
    except Exception as e:
        logger.debug("KIS daily price exception for %s: %s", stock_code, str(e))
        return None
    except Exception as e:
        logger.debug("KIS daily price exception for %s: %s", stock_code, str(e))
        
    return None


def _compute_status(row: dict[str, Any]) -> IpoStatus:
    """
    status: 수요예측 전 → SCHEDULED, 수요예측~상장일 사이 → IN_PROGRESS,
    상장일 이후 → COMPLETED, 상장철회 → CANCELED.
    TR151에 수요예측일(df_start_dt/df_end_dt)이 없으면 청약 시작일(sub_start_dt) 전을 시작전으로 본다.
    """
    now = datetime.utcnow()
    df_start = row.get("df_start_dt")
    sub_start = row.get("sub_start_dt")
    sub_end = row.get("sub_end_dt")
    refund_dt = row.get("refund_dt")
    listing_dt = row.get("listing_dt")

    if refund_dt and now.date() > refund_dt.date() and not listing_dt:
        return IpoStatus.CANCELED
    if df_start and now < df_start:
        return IpoStatus.SCHEDULED
    if not df_start and sub_start and now < sub_start:
        return IpoStatus.SCHEDULED
    if listing_dt and now >= listing_dt:
        return IpoStatus.COMPLETED
    return IpoStatus.IN_PROGRESS


def _save_ipo_brokers(
    session: Any,
    ipo_id: int,
    lead_mgrs: list[str],
    broker_map: dict[str, Any],
) -> None:
    for mgr_name in lead_mgrs:
        broker = _match_broker(mgr_name, broker_map)
        if broker:
            session.add(IpoBroker(ipo_id=ipo_id, broker_id=broker.broker_id))
        else:
            logger.debug("KIS lead_mgr '{}' not found in broker table, skipping", mgr_name)


def _match_broker(broker_name: str, broker_map: dict[str, "Broker"]) -> "Broker | None":
    """broker_name으로 broker 테이블 매칭. 정확일치 → 포함 관계 순으로 시도."""
    if broker_name in broker_map:
        return broker_map[broker_name]
    for name, broker in broker_map.items():
        if broker_name in name or name in broker_name:
            return broker
    return None


def save_pub_offer_to_db(rows: list[dict[str, Any]]) -> tuple[int, int]:
    session = get_sync_session()
    try:
        brokers = session.execute(select(Broker)).scalars().all()
        broker_map: dict[str, Broker] = {b.broker_name: b for b in brokers}

        company_upserted = 0
        ipo_upserted = 0
        for i in range(0, len(rows), CHUNK_SIZE):
            chunk = rows[i : i + CHUNK_SIZE]
            for row in chunk:
                stock_code = row.get("stock_code")
                if not stock_code:
                    continue
                if is_spac_company_name(row.get("company_name")):
                    continue
                company = session.execute(
                    select(Company).where(Company.stock_code == stock_code)
                ).scalar_one_or_none()
                if not company:
                    company = Company(
                        company_name=row.get("company_name", ""),
                        stock_code=stock_code,
                        sector=row.get("sector", "기타"),
                    )
                    session.add(company)
                    session.flush()
                    company_upserted += 1
                else:
                    if row.get("company_name") is not None:
                        company.company_name = row["company_name"]
                    if row.get("sector") is not None:
                        company.sector = row["sector"]

                status = _compute_status(row)
                ipo = (
                    session.execute(
                        select(Ipo).where(
                            Ipo.company_id == company.company_id,
                            Ipo.sub_start_dt == row.get("sub_start_dt"),
                            Ipo.sub_end_dt == row.get("sub_end_dt"),
                        )
                    )
                ).scalar_one_or_none()
                if not ipo:
                    ipo = Ipo(
                        company_id=company.company_id,
                        df_start_dt=row.get("df_start_dt"),
                        df_end_dt=row.get("df_end_dt"),
                        sub_start_dt=row.get("sub_start_dt"),
                        sub_end_dt=row.get("sub_end_dt"),
                        refund_dt=row.get("refund_dt"),
                        listing_dt=row.get("listing_dt"),
                        hope_price_min=row.get("hope_price_min"),
                        hope_price_max=row.get("hope_price_max"),
                        final_price=row.get("final_price"),
                        total_shares=row.get("total_shares"),
                        total_amount=row.get("total_amount"),
                        min_sub_qty=row.get("min_sub_qty"),
                        min_margin_amt=row.get("min_margin_amt"),
                        put_back_option=row.get("put_back_option"),
                        inst_part_cnt=row.get("inst_part_cnt"),
                        inst_comp_rate=row.get("inst_comp_rate"),
                        pledge_rate=row.get("pledge_rate"),
                        circulating_rate=row.get("circulating_rate"),
                        old_share_ratio=row.get("old_share_ratio"),
                        status=status,
                    )
                    session.add(ipo)
                    session.flush()
                    ipo_upserted += 1
                    _save_ipo_brokers(session, ipo.ipo_id, row.get("lead_mgrs", []), broker_map)
                else:
                    # 기존 데이터가 없는(None) 경우에만 보충 (사용자 요청: 덮어씌우지 말 것)
                    if ipo.df_start_dt is None:
                        ipo.df_start_dt = row.get("df_start_dt")
                    if ipo.df_end_dt is None:
                        ipo.df_end_dt = row.get("df_end_dt")
                    if ipo.sub_start_dt is None:
                        ipo.sub_start_dt = row.get("sub_start_dt")
                    if ipo.sub_end_dt is None:
                        ipo.sub_end_dt = row.get("sub_end_dt")
                    if ipo.refund_dt is None:
                        ipo.refund_dt = row.get("refund_dt")
                    if ipo.listing_dt is None:
                        ipo.listing_dt = row.get("listing_dt")
                    if ipo.hope_price_min is None:
                        ipo.hope_price_min = row.get("hope_price_min")
                    if ipo.hope_price_max is None:
                        ipo.hope_price_max = row.get("hope_price_max")
                    if ipo.final_price is None:
                        ipo.final_price = row.get("final_price")
                    if ipo.total_shares is None:
                        ipo.total_shares = row.get("total_shares")
                    if ipo.total_amount is None:
                        ipo.total_amount = row.get("total_amount")
                    if ipo.min_sub_qty is None:
                        ipo.min_sub_qty = row.get("min_sub_qty")
                    if ipo.min_margin_amt is None:
                        ipo.min_margin_amt = row.get("min_margin_amt")
                    if ipo.inst_part_cnt is None:
                        ipo.inst_part_cnt = row.get("inst_part_cnt")
                    if ipo.inst_comp_rate is None:
                        ipo.inst_comp_rate = row.get("inst_comp_rate")
                    if ipo.pledge_rate is None:
                        ipo.pledge_rate = row.get("pledge_rate")
                    if ipo.circulating_rate is None:
                        ipo.circulating_rate = row.get("circulating_rate")
                    if ipo.old_share_ratio is None:
                        ipo.old_share_ratio = row.get("old_share_ratio")
                    
                    # status는 현재 날짜 기준 상태값이므로 계산된 값으로 최신화
                    ipo.status = status

                    existing = session.execute(
                        select(IpoBroker).where(IpoBroker.ipo_id == ipo.ipo_id)
                    ).scalars().all()
                    if not existing:
                        _save_ipo_brokers(session, ipo.ipo_id, row.get("lead_mgrs", []), broker_map)

            session.commit()
        return company_upserted, ipo_upserted
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def collect_and_save_kis_ipo() -> dict[str, Any]:
    if not settings.KIS_APP_KEY or not settings.KIS_APP_SECRET:
        logger.warning("KIS_APP_KEY or KIS_APP_SECRET not set, skip collect")
        return {"status": "skipped", "message": "KIS credentials not configured"}

    token = get_access_token()
    rows = fetch_pub_offer(token)
    if not rows:
        return {"status": "ok", "message": "No pub-offer data", "company": 0, "ipo": 0}

    max_dt = datetime.max
    rows = sorted(rows, key=lambda r: (r.get("sub_start_dt") or max_dt, r.get("listing_dt") or max_dt))
    company_count, ipo_count = save_pub_offer_to_db(rows)
    logger.info("KIS collect done: company={}, ipo={}", company_count, ipo_count)
    return {
        "status": "ok",
        "message": "KIS pub-offer collected",
        "company": company_count,
        "ipo": ipo_count,
        "fetched": len(rows),
    }
