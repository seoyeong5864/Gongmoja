"""DART API 클라이언트. corp_code 매핑·증권신고서(지분증권) 조회·ipo 필드 보강."""

import io
import time
import zipfile
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import Any

import httpx
from loguru import logger
from sqlalchemy import select

from app.core.config import settings
from app.core.database import get_sync_session
from app.models.db_models import Company, Ipo, IpoStatus, CompanyFinance
from app.services.company_filters import is_spac_company_name

DART_BASE = "https://opendart.fss.or.kr/api"
_corp_code_map: dict[str, str] | None = None
_corp_name_to_code: dict[str, str] | None = None


def _parse_dt(value: Any) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value
    s = str(value).strip()
    if not s or s in {"-", "--", "null"}:
        return None
    s = s[:10].replace("-", "").replace("/", "").replace(".", "")
    try:
        return datetime.strptime(s[:8], "%Y%m%d")
    except ValueError:
        return None


def _parse_int(value: Any, max_val: int | None = None) -> int | None:
    if value is None:
        return None
    s = str(value).strip().replace(",", "")
    if not s or s in {"-", "--", "null", "none"}:
        return None
    try:
        val = int(float(s))
        if max_val is not None and val > max_val:
            return None
        return val
    except (TypeError, ValueError):
        return None


def _parse_float(value: Any) -> float | None:
    if value is None:
        return None
    s = str(value).strip().replace(",", "")
    if not s or s in {"-", "--", "null"}:
        return None
    try:
        return float(s)
    except (TypeError, ValueError):
        return None


def normalize_company_name(name: str) -> str:
    s = (name or "").strip()
    # 접두어 제거
    for prefix in ("주식회사 ", "(주)", "㈜"):
        if s.startswith(prefix):
            s = s[len(prefix) :].strip()
            break
    # (구.xxx) 또는 (유가) 등 괄호 내용 제거 (DART 명칭과 일치시키기 위해)
    import re
    s = re.sub(r"\(구\..*?\)", "", s)
    s = re.sub(r"\(.*?\)$", "", s)
    return s.strip()


def _name_variants_for_lookup(name: str) -> list[str]:
    """DB 회사명으로 DART 법인명 매칭 시도용 변형 목록 (중복 제거 순서)."""
    s = (name or "").strip()
    if not s:
        return []
    seen: set[str] = set()
    out: list[str] = []
    for candidate in (s, normalize_company_name(s)):
        if candidate and candidate not in seen:
            seen.add(candidate)
            out.append(candidate)
    no_spaces = "".join(s.split())
    if no_spaces and no_spaces not in seen:
        seen.add(no_spaces)
        out.append(no_spaces)
    return out


def get_corp_code_map() -> dict[str, str]:
    """corpCode.xml 다운로드·파싱 후 stock_code → corp_code 매핑 반환. 프로세스 내 캐시 사용."""
    global _corp_code_map, _corp_name_to_code
    if _corp_code_map is not None:
        return _corp_code_map
    key = (settings.DART_API_KEY or "").strip()
    if not key:
        logger.warning("DART_API_KEY not set, corp_code map empty")
        _corp_code_map = {}
        _corp_name_to_code = {}
        return _corp_code_map
    url = f"{DART_BASE}/corpCode.xml"
    with httpx.Client(timeout=30.0) as client:
        resp = client.get(url, params={"crtfc_key": key})
        resp.raise_for_status()
        raw = resp.content
    if not raw.startswith(b"PK"):
        logger.warning("DART corpCode response is not ZIP")
        _corp_code_map = {}
        _corp_name_to_code = {}
        return _corp_code_map
    with zipfile.ZipFile(io.BytesIO(raw), "r") as z:
        with z.open("CORPCODE.xml") as f:
            root = ET.parse(f).getroot()
    out: dict[str, str] = {}
    name_to_code: dict[str, str] = {}
    for list_ in root.findall(".//list"):
        corp_code_el = list_.find("corp_code")
        corp_name_el = list_.find("corp_name")
        stock_el = list_.find("stock_code")
        cc = (corp_code_el.text or "").strip() if corp_code_el is not None else ""
        if not cc:
            continue
        if stock_el is not None:
            sc = (stock_el.text or "").strip()
            if sc:
                out[sc] = cc
        if corp_name_el is not None:
            cn = (corp_name_el.text or "").strip()
            if cn:
                name_to_code[cn] = cc
                short = normalize_company_name(cn)
                if short and short != cn:
                    name_to_code[short] = cc
    _corp_code_map = out
    _corp_name_to_code = name_to_code
    logger.info("DART corp_code map loaded: {} by stock_code, {} by corp_name", len(out), len(name_to_code))
    return out


def get_corp_code_by_stock_code(stock_code: str, company_name: str | None = None) -> str | None:
    """종목코드로 DART 고유번호 조회. 없으면 회사명(법인명)으로 보조 매칭. 상장 예정 기업은 종목코드가 DART에 없을 수 있음."""
    get_corp_code_map()
    if stock_code and str(stock_code).strip():
        sc = str(stock_code).strip()
        if len(sc) >= 4:
            if len(sc) == 5:
                sc = sc.zfill(6)
            elif len(sc) == 4:
                sc = sc.zfill(6)
            found = _corp_code_map.get(sc) if _corp_code_map else None
            if found:
                return found
    if company_name and _corp_name_to_code:
        for variant in _name_variants_for_lookup(company_name):
            found = _corp_name_to_code.get(variant)
            if found:
                return found
    return None


def fetch_estk_rs(corp_code: str, bgn_de: str, end_de: str) -> dict[str, Any]:
    """증권신고서(지분증권) 주요정보 조회. bgn_de/end_de는 YYYYMMDD (2015년 이후)."""
    key = (settings.DART_API_KEY or "").strip()
    if not key:
        return {"status": "010", "message": "DART_API_KEY not set"}
    url = f"{DART_BASE}/estkRs.json"
    params = {"crtfc_key": key, "corp_code": corp_code, "bgn_de": bgn_de, "end_de": end_de}
    with httpx.Client(timeout=30.0) as client:
        resp = client.get(url, params=params)
        resp.raise_for_status()
        return resp.json()


def parse_estk_rs_to_ipo_update(data: dict[str, Any]) -> dict[str, Any]:
    """
    estkRs 응답에서 ipo 테이블 업데이트용 필드만 추출.
    일반사항(sbd, pymd), 증권의종류(stkcnt, slprc, slta), 일반청약자환매청구권(put_back_option) 등.
    """
    out: dict[str, Any] = {}
    groups = data.get("group") or []
    if not isinstance(groups, list):
        return out
    
    general_list: list[dict] = []
    sec_list: list[dict] = []
    put_back_list: list[dict] = []
    seller_list: list[dict] = []
    all_items: list[dict] = [] # 전체 아이템 백업

    for g in groups:
        if not isinstance(g, dict):
            continue
        title = (g.get("title") or "").strip()
        lst = g.get("list")
        if not isinstance(lst, list) or not lst:
            continue
        
        all_items.extend(lst)

        if "일반사항" in title:
            general_list.extend(lst)
        elif "증권의종류" in title:
            sec_list.extend(lst)
        elif "일반청약자환매청구권" in title or "환매청구권" in title:
            put_back_list.extend(lst)
        elif "매출인에관한사항" in title:
            seller_list.extend(lst)
    if general_list:
        it = general_list[0]
        sbd = it.get("sbd") or it.get("청약기일")
        if sbd:
            s = str(sbd).strip()
            if " ~ " in s:
                parts = s.split(" ~ ", 1)
                out["sub_start_dt"] = _parse_dt(parts[0].strip())
                out["sub_end_dt"] = _parse_dt(parts[1].strip()) if len(parts) > 1 else None
            else:
                out["sub_start_dt"] = _parse_dt(s)
    if sec_list:
        it = sec_list[0]
        stkcnt = it.get("stkcnt") or it.get("증권수량")
        slprc = it.get("slprc") or it.get("모집가액") or it.get("모집(매출)가액") or it.get("주당매도가액")
        slta = it.get("slta") or it.get("모집총액") or it.get("모집(매출)총액")
        if _parse_int(stkcnt) is not None:
            out["total_shares"] = _parse_int(stkcnt)
        
        # final_price에 100만 원 가드 적용 (비정상 수치 방지)
        if _parse_int(slprc, max_val=1000000) is not None:
            out["final_price"] = _parse_int(slprc, max_val=1000000)
        if _parse_int(slta) is not None:
            out["total_amount"] = _parse_int(slta)
    # 환매청구권 판별 (우선순위: put_back_list 섹션 -> 전체 아이템 텍스트)
    target_items = put_back_list if put_back_list else all_items
    
    put_back_val = False
    for it in target_items:
        grtcnt = it.get("grtcnt") or it.get("부여수량")
        has_qty = _parse_int(grtcnt) is not None and _parse_int(grtcnt) > 0
        if has_qty:
            put_back_val = True
            break
            
        # 텍스트 판별
        contents = str(it.get("contents") or "").replace(" ", "")
        if not contents:
            continue
            
        # 긍정 키워드
        granted = any(k in contents for k in ["부여함", "부여됨", "부여될예정", "부여하며", "부여받게됩니다"])
        # 부정 키워드
        denied = any(k in contents for k in ["부여하지않", "부여되지않", "미부여", "해당사항없", "부여하지않습니다"])
        
        if granted and not denied:
            put_back_val = True
            break
        elif "부여" in contents and not denied:
            # 보수적 접근: "부여"가 있고 부정이 없으면 True
            put_back_val = True
            break

    out["put_back_option"] = put_back_val
    return out



def fetch_company_financials(corp_code: str, bsns_year: int) -> dict[int, dict[str, int]]:
    """
    DART '단일회사 주요계정 조회' API를 사용하여 최근 3개년 재무 데이터를 가져온다.
    매출액, 영업이익, 당기순이익을 추출하여 {연도: {계정명: 금액}} 형식을 반환.
    """
    key = (settings.DART_API_KEY or "").strip()
    if not key:
        return {}

    url = f"{DART_BASE}/fnlttSinglAcnt.json"
    # 11011: 사업보고서 (최근 3개년 데이터 포함)
    params = {"crtfc_key": key, "corp_code": corp_code, "bsns_year": str(bsns_year), "reprt_code": "11011"}
    
    try:
        with httpx.Client(timeout=30.0) as client:
            resp = client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
    except Exception as e:
        logger.warning("DART fnlttSinglAcnt request failed: {}", e)
        return {}

    if data.get("status") != "000":
        logger.debug("DART fnlttSinglAcnt status={} message={}", data.get("status"), data.get("message"))
        return {}

    # 계정명 매핑 (DART에서 사용하는 다양한 명칭 대응)
    # 더 정확한 매칭을 위해 완전 일치 또는 필수 접두어 위주로 구성
    MAP = {
        "매출액": "revenue", "영업수익": "revenue", "수익(매출액)": "revenue",
        "영업이익": "op_profit", "영업손익": "op_profit",
        "당기순이익": "net_income", "당기순손익": "net_income",
        "신규상장": "SKIP", "결산년도": "SKIP" # 노이즈 방지
    }
    
    finances: dict[int, dict[str, int]] = {}
    items = data.get("list") or []
    
    for item in items:
        acc_nm = (item.get("account_nm") or "").replace(" ", "").strip()
        field = MAP.get(acc_nm)
        
        # 완전 일치하지 않을 경우에만 부분 일치 시도 (단, 아주 신중하게)
        if not field:
            if "매출액" in acc_nm or "영업수익" in acc_nm:
                field = "revenue"
            elif "영업이익" in acc_nm:
                field = "op_profit"
            elif "당기순이익" in acc_nm:
                field = "net_income"
        
        if field and field != "SKIP":
            # 당기(thstrm), 전기(frmtrm), 전전기(bfefrmtrm)
            for suffix, year_offset in [("thstrm", 0), ("frmtrm", 1), ("bfefrmtrm", 2)]:
                year = bsns_year - year_offset
                raw_val = item.get(f"{suffix}_amount")
                val = _parse_int(raw_val)
                
                # 가드 로직: 수치가 연도와 동일하거나(노이즈) 스킵
                if val is not None:
                    if val == year or val == bsns_year:
                        continue

                    if year not in finances:
                        finances[year] = {"revenue": 0, "op_profit": 0, "net_income": 0}
                    finances[year][field] = val
                    
    return finances


def enrich_ipo_from_dart(
    stock_code: str,
    sub_start_dt: datetime | None = None,
    sub_end_dt: datetime | None = None,
    company_name: str | None = None,
) -> dict[str, Any] | None:
    """
    종목코드(및 필요 시 회사명)로 DART 증권신고서(지분증권) 조회 후 ipo 업데이트용 필드만 반환.
    상장 예정 기업은 DART에 종목코드가 없을 수 있어 company_name으로 corp_code 보조 매칭.
    """
    corp_code = get_corp_code_by_stock_code(stock_code, company_name=company_name)
    if not corp_code:
        logger.debug("DART: no corp_code for stock_code={}", stock_code)
        return None
    # 필터 고정: 2023년 1월 1일 이후 전체 (안전한 조회를 위해)
    today = datetime.utcnow()
    bgn = "20230101"
    end = today.strftime("%Y%m%d")
    try:
        data = fetch_estk_rs(corp_code, bgn, end)
    except Exception as e:
        logger.warning("DART estkRs request failed: {}", e)
        return None
    if data.get("status") != "000":
        logger.debug("DART estkRs status={} message={}", data.get("status"), data.get("message"))
        return None
    update = parse_estk_rs_to_ipo_update(data)
    if not update:
        return None
    update["_rcept_no"] = None
    for g in data.get("group") or []:
        lst = g.get("list") or []
        if lst and isinstance(lst[0], dict) and lst[0].get("rcept_no"):
            update["_rcept_no"] = lst[0].get("rcept_no")
            break
    return update


def parse_underwriters_from_estk_rs(data: dict[str, Any]) -> dict[str, int]:
    """estkRs 응답의 '인수인정보' 그룹에서 {증권사명: 인수주식수} 추출."""
    result: dict[str, int] = {}
    for g in (data.get("group") or []):
        if "인수" not in (g.get("title") or ""):
            continue
        for item in (g.get("list") or []):
            name = (item.get("actnmn") or "").strip()
            qty = _parse_int(item.get("udtcnt") or "")
            if name and qty and qty > 0:
                result[name] = result.get(name, 0) + qty
    return result


DART_IPO_UPDATE_FIELDS: tuple[str, ...] = (
    "sub_start_dt",
    "sub_end_dt",
    "final_price",
    "total_shares",
    "total_amount",
    "put_back_option",
)


def enrich_and_save_ipo_from_dart(
    only_null: bool = True,
    status_filter: tuple[IpoStatus, ...] | None = None,
    delay_sec: float = 0.2,
) -> dict[str, Any]:
    """
    DB의 ipo에 대해 DART estkRs로 보강 후 UPDATE.
    status_filter가 None이면 전체 ipo 조회, 지정 시 해당 status만. only_null=True면 NULL인 컬럼만 채움.
    """
    if not (settings.DART_API_KEY or "").strip():
        return {"status": "skip", "message": "DART_API_KEY not set", "updated": 0, "skipped": 0, "total": 0}
    session = get_sync_session()
    try:
        from datetime import date as _date
        # 필터 완화: 2024년 1월 1일 이후 상장 또는 상장 예정인 모든 종목 대상
        filter_date = _date(2024, 1, 1)
        stmt = (
            select(Ipo, Company)
            .join(Company, Ipo.company_id == Company.company_id)
            .where((Ipo.listing_dt >= filter_date) | (Ipo.listing_dt == None))
        )
        if status_filter:
            stmt = stmt.where(Ipo.status.in_(status_filter))
        result = session.execute(stmt)
        rows = result.all()
        updated = 0
        skipped = 0
        total_processed = 0
        for ipo, company in rows:
            total_processed += 1
            stock_code = company.stock_code
            company_name = company.company_name
            if is_spac_company_name(company_name):
                skipped += 1
                continue
            if not stock_code:
                skipped += 1
                continue
            
            data = enrich_ipo_from_dart(
                stock_code, ipo.sub_start_dt, ipo.sub_end_dt, company_name=company_name
            )
            if not data:
                skipped += 1
                continue
            
            changed = False
            for key in DART_IPO_UPDATE_FIELDS:
                if key not in data:
                    continue
                new_val = data[key]
                if new_val is None:
                    continue
                
                # only_null 필터링
                if only_null and getattr(ipo, key) is not None:
                    continue
                    
                old_val = getattr(ipo, key)
                if old_val != new_val:
                    setattr(ipo, key, new_val)
                    changed = True
            
            if changed:
                updated += 1
                logger.info(f"[DART] Updated data for {company_name}")
                # 매 10건마다 commit
                if updated % 10 == 0:
                    session.commit()
            
            if delay_sec > 0:
                time.sleep(delay_sec)

        session.commit() # 마지막 남은 데이터 commit
        return {"status": "ok", "updated": updated, "skipped": skipped, "total": len(rows)}
    except Exception as e:
        session.rollback()
        logger.exception("DART ipo enrich failed: {}", e)
        return {"status": "error", "message": str(e), "updated": 0, "skipped": 0, "total": 0}
    finally:
        session.close()


def enrich_and_save_financials_from_dart(
    only_missing: bool = True,
    delay_sec: float = 0.5,
) -> dict[str, Any]:
    """
    DB의 모든 기업(Company)에 대해 DART API에서 최근 3개년 재무 데이터를 수집하여 저장한다.
    """
    if not (settings.DART_API_KEY or "").strip():
        return {"status": "skip", "message": "DART_API_KEY not set", "updated": 0}

    session = get_sync_session()
    try:
        # 1. 모든 기업 조회
        companies = session.execute(select(Company)).scalars().all()
        updated_count = 0
        
        from datetime import date as _date
        cur_year = _date.today().year
        # 공시 시점을 고려하여 전년도 데이터를 기준으로 조회
        bsns_year = cur_year - 1 
        
        for comp in companies:
            if is_spac_company_name(comp.company_name):
                continue
            # 이미 재무 데이터가 있고 only_missing=True이면 스킵
            if only_missing:
                existing = session.execute(
                    select(CompanyFinance).where(CompanyFinance.company_id == comp.company_id)
                ).first()
                if existing:
                    continue

            # 기존 재무 데이터가 있다면 무조건 삭제 (38com 등의 구버전/중복 데이터 제거)
            from sqlalchemy import delete
            session.execute(delete(CompanyFinance).where(CompanyFinance.company_id == comp.company_id))

            corp_code = get_corp_code_by_stock_code(comp.stock_code, company_name=comp.company_name)
            if not corp_code:
                continue
                
            fin_data = fetch_company_financials(corp_code, bsns_year)
            if not fin_data:
                # 사업보고서(11011) 결과가 없으면 전전년도 기준 시도 (신규 상장사 등)
                fin_data = fetch_company_financials(corp_code, bsns_year - 1)
                
            if fin_data:
                for year, vals in fin_data.items():
                    new_fin = CompanyFinance(
                        company_id=comp.company_id,
                        base_year=year,
                        revenue=vals.get("revenue", 0),
                        op_profit=vals.get("op_profit", 0),
                        net_income=vals.get("net_income", 0)
                    )
                    session.add(new_fin)
                updated_count += 1
                logger.info(f"DART: Updated financials for {comp.company_name} ({len(fin_data)} years)")
                
            if delay_sec > 0:
                time.sleep(delay_sec)
                
        session.commit()
        return {"status": "ok", "updated": updated_count, "total": len(companies)}
    except Exception as e:
        session.rollback()
        logger.exception("DART finance enrich failed: {}", e)
        return {"status": "error", "message": str(e), "updated": 0}
    finally:
        session.close()


def fetch_putback_option(company_name: str) -> bool | None:
    """회사명으로 DART에서 환매청구권 여부만 조회하는 편의용 래퍼."""
    if is_spac_company_name(company_name):
        return None
    # 상장 예정일 수도 있으므로 stock_code 없이 이름으로만 조회 시도
    data = enrich_ipo_from_dart("", company_name=company_name)
    if data and "put_back_option" in data:
        return data["put_back_option"]
    return None
