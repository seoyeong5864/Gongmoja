"""DART 공시 목록(list.json) 조회·증권신고서 후보 선정·웹 뷰어 본문 PDF 저장."""

from __future__ import annotations

import re
import time
from datetime import datetime
from pathlib import Path
from typing import Any

import httpx
from loguru import logger
from sqlalchemy import select

from app.core.config import settings
from app.core.database import get_sync_session
from app.models.db_models import Company, Ipo
from app.schemas.dart_filing import (
    DartDisclosureRow,
    DartFilingCollectResult,
    IpoDartTarget,
)
from app.services.dart_client import DART_BASE, get_corp_code_by_stock_code
from app.services.dart_viewer_pdf import _HEADERS, download_body_pdf_from_viewer

LIST_PATH = "/list.json"
PAGE_COUNT = 100
SECURITIES_REPORT_KEYWORD = "증권신고서"

_EQUITY_SEC_TAIL = re.compile(r"증권신고서\s*\(\s*지분증권\s*\)\s*$")


def is_clean_equity_securities_registration_report_nm(report_nm: str) -> bool:
    s = (report_nm or "").strip()
    if not s.startswith("["):
        return False
    try:
        first_close = s.index("]")
    except ValueError:
        return False
    tail = s[first_close + 1 :].lstrip()
    if tail.startswith("["):
        return False
    if not tail.startswith("증권신고서"):
        return False
    return bool(_EQUITY_SEC_TAIL.search(s))


def pick_clean_equity_securities_candidates(rows: list[DartDisclosureRow], limit: int = 10) -> list[DartDisclosureRow]:
    candidates = [r for r in rows if is_clean_equity_securities_registration_report_nm(r.report_nm or "")]
    if not candidates:
        return []
    candidates.sort(key=lambda r: (r.rcept_dt, r.rcept_no), reverse=True)
    if limit > 0:
        return candidates[:limit]
    return candidates


def normalize_corp_code(corp_code: str) -> str:
    s = (corp_code or "").strip()
    if s.isdigit():
        return s.zfill(8)
    return s


def _parse_list_payload(data: dict[str, Any]) -> list[DartDisclosureRow]:
    rows: list[DartDisclosureRow] = []
    raw_list = data.get("list")
    if not isinstance(raw_list, list):
        return rows
    for item in raw_list:
        if not isinstance(item, dict):
            continue
        rno = (item.get("rcept_no") or "").strip()
        rdt = (item.get("rcept_dt") or "").strip()
        if len(rdt) == 10 and rdt[4] == "-" and rdt[7] == "-":
            rdt = rdt.replace("-", "")[:8]
        elif len(rdt) > 8:
            rdt = rdt.replace(".", "").replace("/", "")[:8]
        if not rno or len(rdt) != 8 or not rdt.isdigit():
            continue
        try:
            rows.append(
                DartDisclosureRow(
                    rcept_no=rno,
                    rcept_dt=rdt,
                    report_nm=str(item.get("report_nm") or ""),
                    corp_name=str(item.get("corp_name") or ""),
                    stock_code=str(item.get("stock_code") or "").strip(),
                )
            )
        except Exception:
            continue
    return rows


def fetch_disclosure_list_page(
    corp_code: str,
    bgn_de: str,
    end_de: str,
    page_no: int,
    client: httpx.Client | None = None,
) -> dict[str, Any]:
    key = (settings.DART_API_KEY or "").strip()
    if not key:
        return {"status": "010", "message": "DART_API_KEY not set"}
    cc = normalize_corp_code(corp_code)
    params = {
        "crtfc_key": key,
        "corp_code": cc,
        "bgn_de": bgn_de,
        "end_de": end_de,
        "page_no": str(page_no),
        "page_count": str(PAGE_COUNT),
    }
    url = f"{DART_BASE}{LIST_PATH}"
    close = False
    if client is None:
        client = httpx.Client(timeout=60.0)
        close = True
    try:
        resp = client.get(url, params=params)
        resp.raise_for_status()
        return resp.json()
    finally:
        if close:
            client.close()


def fetch_all_disclosure_rows(
    corp_code: str,
    bgn_de: str,
    end_de: str,
    delay_sec: float = 0.15,
) -> list[DartDisclosureRow]:
    out: list[DartDisclosureRow] = []
    with httpx.Client(timeout=60.0) as client:
        page = 1
        while True:
            data = fetch_disclosure_list_page(corp_code, bgn_de, end_de, page, client=client)
            st = data.get("status")
            if st == "013":
                break
            if st != "000":
                logger.warning("DART list.json status={} message={}", st, data.get("message"))
                break
            batch = _parse_list_payload(data)
            if not batch:
                break
            out.extend(batch)
            if len(batch) < PAGE_COUNT:
                break
            page += 1
            if delay_sec > 0:
                time.sleep(delay_sec)
    return out


def pick_latest_securities_registration(rows: list[DartDisclosureRow]) -> DartDisclosureRow | None:
    candidates = [r for r in rows if SECURITIES_REPORT_KEYWORD in (r.report_nm or "")]
    if not candidates:
        return None
    candidates.sort(key=lambda r: (r.rcept_dt, r.rcept_no), reverse=True)
    return candidates[0]


def pick_securities_registration_candidates(rows: list[DartDisclosureRow], limit: int = 5) -> list[DartDisclosureRow]:
    candidates = [r for r in rows if SECURITIES_REPORT_KEYWORD in (r.report_nm or "")]
    if not candidates:
        return []
    candidates.sort(key=lambda r: (r.rcept_dt, r.rcept_no), reverse=True)
    if limit > 0:
        return candidates[:limit]
    return candidates


def rcept_candidates_for_rows(rows: list[DartDisclosureRow]) -> list[DartDisclosureRow]:
    clean = pick_clean_equity_securities_candidates(rows, limit=20)
    if clean:
        return clean
    loose = [r for r in rows if "증권신고서" in (r.report_nm or "") and "지분증권" in (r.report_nm or "")]
    if loose:
        loose.sort(key=lambda r: (r.rcept_dt, r.rcept_no), reverse=True)
        return loose[:15]
    return pick_securities_registration_candidates(rows, limit=15)


def safe_company_dir_name(company_name: str, max_len: int = 180) -> str:
    s = (company_name or "").strip()
    for ch in '\\/:*?"<>|':
        s = s.replace(ch, "_")
    s = s.strip(". ")
    return (s or "unknown")[:max_len]


def dart_raw_folder_name_for_ipo(company_name: str, ipo_id: int) -> str:
    """data/dart_raw 하위 디렉터리명: 회사명과 ipo_id 조합(동명 충돌 방지)."""
    return safe_company_dir_name(f"{(company_name or '').strip()}_{ipo_id}")


def collect_pdf_for_corp_code(
    corp_code: str,
    bgn_de: str,
    end_de: str,
    *,
    skip_if_exists: bool = True,
    base_dir: Path | None = None,
    ipo_id: int | None = None,
    log_label: str | None = None,
    storage_subdir: str | None = None,
) -> DartFilingCollectResult:
    cc = normalize_corp_code(corp_code)
    rows = fetch_all_disclosure_rows(cc, bgn_de, end_de)
    candidates = rcept_candidates_for_rows(rows)
    if not candidates:
        raise RuntimeError("no disclosure with report_nm like 증권신고서 in range")

    base = Path(base_dir or settings.DART_RAW_BASE_DIR)
    last_err: Exception | None = None
    with httpx.Client(
        headers=_HEADERS,
        timeout=httpx.Timeout(600.0, connect=30.0),
        follow_redirects=True,
    ) as client:
        for cand in candidates:
            if storage_subdir:
                dest_dir = base / safe_company_dir_name(storage_subdir)
            else:
                dest_dir = base / cand.rcept_no
            dest = dest_dir / "filing.pdf"
            try:
                skipped = False
                rcp_used = cand.rcept_no
                if skip_if_exists and dest.is_file() and dest.stat().st_size > 1000:
                    skipped = True
                else:
                    rcp_used, _dcm, _ = download_body_pdf_from_viewer(
                        cand.rcept_no,
                        dest,
                        client=client,
                        prefer_non_correction_equity=True,
                    )
                meta = next((r for r in rows if r.rcept_no == rcp_used), cand)
                return DartFilingCollectResult(
                    ipo_id=ipo_id,
                    corp_code=cc,
                    rcept_no=rcp_used,
                    rcept_dt=meta.rcept_dt,
                    report_nm=meta.report_nm,
                    saved_path=str(dest.resolve()),
                    skipped_existing=skipped,
                )
            except Exception as e:
                last_err = e
                logger.warning("DART PDF retry rcept_no={} ctx={} err={}", cand.rcept_no, log_label or "-", e)
                continue

    raise last_err or RuntimeError("failed to download any securities registration PDF")


def collect_pdf_for_ipo(
    ipo_id: int,
    bgn_de: str | None = None,
    end_de: str | None = None,
    skip_if_exists: bool = True,
    base_dir: Path | None = None,
    use_company_folder: bool = True,
) -> DartFilingCollectResult:
    target = resolve_ipo_dart_target(ipo_id)
    if bgn_de is None or end_de is None:
        bgn_de, end_de = default_date_window_for_ipo(ipo_id)
    subdir = dart_raw_folder_name_for_ipo(target.company_name, ipo_id) if use_company_folder else None
    return collect_pdf_for_corp_code(
        target.corp_code,
        bgn_de,
        end_de,
        skip_if_exists=skip_if_exists,
        base_dir=base_dir,
        ipo_id=ipo_id,
        log_label=f"ipo_id={ipo_id}",
        storage_subdir=subdir,
    )


def resolve_ipo_dart_target(ipo_id: int) -> IpoDartTarget:
    session = get_sync_session()
    try:
        row = session.execute(
            select(Ipo, Company).join(Company, Ipo.company_id == Company.company_id).where(Ipo.ipo_id == ipo_id)
        ).first()
        if not row:
            raise ValueError(f"ipo_id={ipo_id} not found")
        ipo, company = row
        corp = get_corp_code_by_stock_code(company.stock_code, company_name=company.company_name)
        if not corp:
            raise ValueError(f"no DART corp_code for ipo_id={ipo_id} stock_code={company.stock_code}")
        return IpoDartTarget(
            ipo_id=ipo.ipo_id,
            company_id=company.company_id,
            company_name=company.company_name,
            stock_code=company.stock_code,
            corp_code=normalize_corp_code(corp),
        )
    finally:
        session.close()


def default_date_window_for_ipo(ipo_id: int) -> tuple[str, str]:
    session = get_sync_session()
    try:
        ipo = session.execute(select(Ipo).where(Ipo.ipo_id == ipo_id)).scalars().first()
        if not ipo:
            return "20230101", datetime.utcnow().strftime("%Y%m%d")
        end = ipo.listing_dt or ipo.sub_end_dt or ipo.df_end_dt
        if end is None:
            end_d = datetime.utcnow().date()
        else:
            end_d = end.date() if hasattr(end, "date") else end
        from datetime import timedelta

        start_d = end_d - timedelta(days=365 * 3)
        return start_d.strftime("%Y%m%d"), end_d.strftime("%Y%m%d")
    finally:
        session.close()
