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
from app.models.db_models import Company, Ipo, IpoStatus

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


def _parse_int(value: Any) -> int | None:
    if value is None:
        return None
    s = str(value).strip().replace(",", "")
    if not s or s in {"-", "--", "null"}:
        return None
    try:
        return int(float(s))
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


def _normalize_company_name(name: str) -> str:
    s = (name or "").strip()
    for prefix in ("주식회사 ", "(주)", "㈜"):
        if s.startswith(prefix):
            s = s[len(prefix) :].strip()
            break
    return s


def _name_variants_for_lookup(name: str) -> list[str]:
    """DB 회사명으로 DART 법인명 매칭 시도용 변형 목록 (중복 제거 순서)."""
    s = (name or "").strip()
    if not s:
        return []
    seen: set[str] = set()
    out: list[str] = []
    for candidate in (s, _normalize_company_name(s)):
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
                short = _normalize_company_name(cn)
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
    for g in groups:
        if not isinstance(g, dict):
            continue
        title = (g.get("title") or "").strip()
        lst = g.get("list")
        if not isinstance(lst, list) or not lst:
            continue
        item = lst[0] if isinstance(lst[0], dict) else None
        if not item:
            continue
        if "일반사항" in title:
            general_list.append(item)
        elif "증권의종류" in title:
            sec_list.append(item)
        elif "일반청약자환매청구권" in title:
            put_back_list.append(item)
        elif "매출인에관한사항" in title:
            seller_list.append(item)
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
        slprc = it.get("slprc") or it.get("모집가액") or it.get("모집(매출)가액")
        slta = it.get("slta") or it.get("모집총액") or it.get("모집(매출)총액")
        if _parse_int(stkcnt) is not None:
            out["total_shares"] = _parse_int(stkcnt)
        if _parse_int(slprc) is not None:
            out["final_price"] = _parse_int(slprc)
        if _parse_int(slta) is not None:
            out["total_amount"] = _parse_int(slta)
    if put_back_list:
        it = put_back_list[0]
        grtcnt = it.get("grtcnt") or it.get("부여수량")
        put_back_option = _parse_int(grtcnt) is not None and _parse_int(grtcnt) > 0
        out["put_back_option"] = put_back_option
    return out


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
    today = datetime.utcnow()
    if sub_start_dt and sub_end_dt:
        bgn = sub_start_dt.replace(year=sub_start_dt.year - 1).strftime("%Y%m%d")
        end = (sub_end_dt.replace(year=sub_end_dt.year + 1) if sub_end_dt else today).strftime("%Y%m%d")
    else:
        bgn = (today.replace(year=today.year - 1)).strftime("%Y%m%d")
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
        today = datetime.utcnow().date()
        stmt = (
            select(Ipo, Company)
            .join(Company, Ipo.company_id == Company.company_id)
            .where((Ipo.listing_dt >= today) | (Ipo.listing_dt == None))
        )
        if status_filter:
            stmt = stmt.where(Ipo.status.in_(status_filter))
        result = session.execute(stmt)
        rows = result.all()
        updated = 0
        skipped = 0
        for ipo, company in rows:
            stock_code = company.stock_code
            if not stock_code:
                skipped += 1
                continue
            data = enrich_ipo_from_dart(
                stock_code, ipo.sub_start_dt, ipo.sub_end_dt, company_name=company.company_name
            )
            if delay_sec > 0:
                time.sleep(delay_sec)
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
                if only_null and getattr(ipo, key) is not None:
                    continue
                setattr(ipo, key, new_val)
                changed = True
            if changed:
                updated += 1
        session.commit()
        return {"status": "ok", "updated": updated, "skipped": skipped, "total": len(rows)}
    except Exception as e:
        session.rollback()
        logger.exception("DART ipo enrich failed: {}", e)
        return {"status": "error", "message": str(e), "updated": 0, "skipped": 0, "total": 0}
    finally:
        session.close()
