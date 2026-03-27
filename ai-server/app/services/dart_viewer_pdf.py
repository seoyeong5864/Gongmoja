"""DART 웹 뷰어(dsaf001)에서 본문 증권신고서(지분증권) PDF 직접 다운로드."""

from __future__ import annotations

import re
from pathlib import Path
from urllib.parse import parse_qs

import httpx
from bs4 import BeautifulSoup
from loguru import logger

DART_WEB = "https://dart.fss.or.kr"

_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
}

_CORRECTION_TOKENS = ("[정정]", "[기재정정]", "[발행조건확정]", "[정정신고]")


def _normalize_label(raw: str) -> str:
    return " ".join((raw or "").replace("\xa0", " ").split())


def _family_option_rcps_labels(html: str) -> list[tuple[str, str]]:
    soup = BeautifulSoup(html, "lxml")
    sel = soup.find("select", id="family")
    if sel is None:
        return []
    out: list[tuple[str, str]] = []
    for op in sel.find_all("option"):
        v = (op.get("value") or "").strip()
        if not v or v == "null" or "rcpNo=" not in v:
            continue
        q = parse_qs(v.replace("&amp;", "&"))
        rcp = (q.get("rcpNo") or [""])[0].strip()
        if not rcp.isdigit():
            continue
        lab = _normalize_label(op.get_text(separator=" ", strip=True))
        out.append((rcp, lab))
    return out


def _is_preferred_equity_body_label(label: str) -> bool:
    n = _normalize_label(label)
    if "증권신고서" not in n or "지분증권" not in n:
        return False
    return not any(t in n for t in _CORRECTION_TOKENS)


def pick_body_rcp_for_equity_pdf(html: str, entry_rcp_no: str) -> str:
    opts = _family_option_rcps_labels(html)
    if not opts:
        return entry_rcp_no.strip()
    good = [(rcp, lab) for rcp, lab in opts if _is_preferred_equity_body_label(lab)]
    if not good:
        logger.warning(
            "family 본문에 [정정] 제외·지분증권 조건 일치 항목 없음 → 접수번호 유지 rcpNo={}",
            entry_rcp_no,
        )
        return entry_rcp_no.strip()

    def sort_key(item: tuple[str, str]) -> tuple[str, str, str]:
        m = re.search(r"(\d{4})\.(\d{2})\.(\d{2})", item[1])
        if m:
            return (m.group(1), m.group(2), m.group(3))
        return ("9999", "99", "99")

    good.sort(key=sort_key)
    chosen = good[0][0]
    if chosen != entry_rcp_no.strip():
        logger.info("본문 PDF용 접수번호 선택: {} → {} (최초 정본에 가까운 지분 증권신고서)", entry_rcp_no, chosen)
    return chosen


def _parse_pdf_download_pair(html: str) -> tuple[str, str]:
    m = re.search(r"openPdfDownload\(\s*['\"](\d+)['\"]\s*,\s*['\"](\d+)['\"]\s*\)", html)
    if not m:
        raise RuntimeError("뷰어 HTML에서 openPdfDownload(rcp,dcm)를 찾지 못함")
    return m.group(1), m.group(2)


def download_body_pdf_from_viewer(
    rcp_no: str,
    dest_path: Path,
    *,
    client: httpx.Client | None = None,
    prefer_non_correction_equity: bool = True,
) -> tuple[str, str, str]:
    """
    `main.do?rcpNo=` 페이지를 열고, 본문 PDF를 `pdf/download/pdf.do`로 저장한다.

    Returns:
        (실제 PDF에 사용된 rcp_no, dcm_no, 저장 경로 str)
    """
    rcp_no = rcp_no.strip()
    dest_path = Path(dest_path)
    close = False
    if client is None:
        client = httpx.Client(headers=_HEADERS, timeout=120.0, follow_redirects=True)
        close = True
    try:
        main_url = f"{DART_WEB}/dsaf001/main.do"
        r0 = client.get(main_url, params={"rcpNo": rcp_no})
        r0.raise_for_status()
        html0 = r0.text

        target_rcp = pick_body_rcp_for_equity_pdf(html0, rcp_no) if prefer_non_correction_equity else rcp_no
        if target_rcp != rcp_no:
            r1 = client.get(main_url, params={"rcpNo": target_rcp})
            r1.raise_for_status()
            html = r1.text
        else:
            html = html0

        rcp_pdf, dcm_pdf = _parse_pdf_download_pair(html)
        pdf_url = f"{DART_WEB}/pdf/download/pdf.do"
        ref = f"{DART_WEB}/dsaf001/main.do?rcpNo={target_rcp}"
        rp = client.get(
            pdf_url,
            params={"rcp_no": rcp_pdf, "dcm_no": dcm_pdf},
            headers={**_HEADERS, "Referer": ref, "Accept": "application/pdf,*/*"},
        )
        rp.raise_for_status()
        ct = (rp.headers.get("content-type") or "").lower()
        if "pdf" not in ct and not rp.content.startswith(b"%PDF"):
            raise RuntimeError(f"PDF가 아닌 응답: content-type={ct!r}, 앞 80바이트={rp.content[:80]!r}")

        dest_path.parent.mkdir(parents=True, exist_ok=True)
        dest_path.write_bytes(rp.content)
        return rcp_pdf, dcm_pdf, str(dest_path.resolve())
    finally:
        if close:
            client.close()
