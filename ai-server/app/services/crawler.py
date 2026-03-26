"""38커뮤니케이션 크롤러 - 기관 경쟁률·의무보유 확약·일정·재무 수집."""

from __future__ import annotations

import re
import ssl
import time
import urllib.request
from dataclasses import dataclass, field
from datetime import datetime, date
from typing import Optional

from bs4 import BeautifulSoup
from loguru import logger
from app.services.company_filters import is_spac_company_name


# ────────────────────────────────────────────────────────────────
# 상수
# ────────────────────────────────────────────────────────────────
BASE_URL = "https://www.38.co.kr"

# 목록 페이지별 URL (수요예측 일정, 결과, 청약일정, 신규상장)
LIST_PAGES = {
    "df_schedule":  "/html/fund/index.htm?o=r",   # 수요예측 일정
    "df_result":    "/html/fund/index.htm?o=r1",  # 수요예측 결과
    "sub_schedule": "/html/fund/index.htm?o=k",   # 공모주 청약 일정
    "new_listing":  "/html/fund/index.htm?o=nw",  # 신규상장 (히스토리)
}

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    ),
    "Referer": BASE_URL,
}


# ────────────────────────────────────────────────────────────────
# SSL 레거시 우회: urllib.request + SECLEVEL=1
# ────────────────────────────────────────────────────────────────
def _make_ssl_ctx() -> ssl.SSLContext:
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    ctx.set_ciphers("DEFAULT:@SECLEVEL=1")
    return ctx


_SSL_CTX = _make_ssl_ctx()


# ────────────────────────────────────────────────────────────────
# 데이터 클래스
# ────────────────────────────────────────────────────────────────
@dataclass
class RawIpoData:
    """38커뮤니케이션에서 수집한 원시 IPO 데이터."""

    # 식별
    no: str
    company_name: str

    # company 테이블
    sector: str = ""
    stock_code: str = "TBD"

    # 일정
    df_start_dt:  Optional[datetime] = None
    df_end_dt:    Optional[datetime] = None
    sub_start_dt: Optional[datetime] = None
    sub_end_dt:   Optional[datetime] = None
    refund_dt:    Optional[datetime] = None
    listing_dt:   Optional[datetime] = None

    # 가격
    hope_price_min: Optional[int] = None
    hope_price_max: Optional[int] = None
    final_price:    Optional[int] = None

    # 공모 규모
    min_sub_qty: Optional[int] = None
    min_margin_amt: Optional[int] = None
    put_back_option: Optional[str] = None
    inst_part_cnt: Optional[int] = None
    inst_comp_rate: Optional[float] = None
    pledge_rate: Optional[float] = None
    circulating_rate: Optional[float] = None
    old_share_ratio: Optional[float] = None
    status: Optional[str] = None

    # {증권사명: 배정주식수}
    underwriters: dict[str, int] = field(default_factory=dict)
    # {연도: {revenue, op_profit, net_income}}
    finances: dict[int, dict[str, int]] = field(default_factory=dict)


# ────────────────────────────────────────────────────────────────
# 유틸
# ────────────────────────────────────────────────────────────────
def _get(url: str, retries: int = 3, delay: float = 1.0) -> BeautifulSoup | None:
    """EUC-KR 인코딩을 처리하며 HTML을 가져온다. (urllib.request + SSL 우회)"""
    req = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, context=_SSL_CTX, timeout=15) as resp:
                raw = resp.read()
                html = raw.decode("euc-kr", errors="replace")
                return BeautifulSoup(html, "lxml")
        except Exception as e:
            logger.warning(f"[38com] GET 실패 ({attempt + 1}/{retries}) {url}: {e}")
            time.sleep(delay * (attempt + 1))
    return None


def _parse_int(text: str) -> Optional[int]:
    """문자열에서 첫 번째로 등장하는 연속된 숫자(콤마 포함)를 추출하여 int로 반환. 음수 기호(-, △)도 반영함."""
    m = re.search(r"([-△]?)\s*([\d,]+)", text)
    if m:
        sign = m.group(1)
        cleaned = m.group(2).replace(",", "")
        if cleaned and len(cleaned) <= 15:  # 빈 문자열 및 너무 긴 숫자 제외
            val = int(cleaned)
            return -val if sign in ("-", "△") else val
    return None


def _parse_float(text: str) -> Optional[float]:
    m = re.search(r"[\d.]+", text.replace(",", ""))
    return float(m.group()) if m else None


def _parse_date(text: str) -> Optional[datetime]:
    m = re.search(r"(\d{4})[.\-/](\d{2})[.\-/](\d{2})", text.strip())
    if m:
        try:
            return datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)))
        except ValueError:
            return None
    return None


def _parse_date_range(text: str) -> tuple[Optional[datetime], Optional[datetime]]:
    parts = re.split(r"\s*~\s*|–|-", text, maxsplit=1)
    start = _parse_date(parts[0]) if len(parts) > 0 else None
    end   = _parse_date(parts[1]) if len(parts) > 1 else None
    return start, end


def _is_in_range(listing_dt: Optional[datetime], start: date, end: date) -> bool:
    if listing_dt is None:
        return False
    return start <= listing_dt.date() <= end


# ────────────────────────────────────────────────────────────────
# 목록 수집: no 값 + 기업명 추출
# ────────────────────────────────────────────────────────────────
def _collect_nos_from_list_page(
    page_key: str,
    url: str,
    start_dt: date,
    end_dt: date,
    max_pages: int = 5,
) -> dict[str, str]:
    """
    목록 페이지를 순회하여 범위 내 종목의 {no: 기업명} 딕셔너리를 수집한다.
    테이블에서 날짜를 확인하여 범위를 벗어나면 즉시 중단한다.
    """
    result: dict[str, str] = {}
    stop_fetching = False

    for page_num in range(1, max_pages + 1):
        if stop_fetching:
            break
            
        paged_url = f"{BASE_URL}{url}&page={page_num}"
        soup = _get(paged_url)
        if soup is None:
            break

        found_in_page = 0
        # 테이블 행(tr) 단위로 접근하여 날짜 정보를 확인
        for tr in soup.find_all("tr"):
            tds = tr.find_all("td")
            if len(tds) < 2:
                continue
                
            # 날짜 컬럼 탐색 (보통 2번째 td)
            row_date = None
            for td in tds[:3]: # 앞쪽 3개 셀 중 날짜 형식 탐색
                txt = td.get_text(strip=True)
                dt = _parse_date(txt)
                if dt:
                    row_date = dt.date()
                    break
            
            # 날짜가 있고 시작일보다 이전이면 중단
            if row_date and row_date < start_dt:
                # 결과나 상장일 리스트는 내림차순이므로 중단이 타당함
                if page_key in ("df_result", "new_listing", "sub_schedule"):
                    stop_fetching = True
                    break
                else:
                    continue # 일정 페이지 등에서는 개별 스킵

            # 링크 찾기
            a = tr.find("a", href=True)
            if not a:
                continue
                
            href = a["href"]
            if "o=v" not in href:
                continue
            if any(bad in href for bad in ["/html/board/", "/html/ipo/", "/html/news/", "code="]):
                continue

            no_match = re.search(r"no=(\d+)", href)
            if not no_match:
                continue
            no = no_match.group(1)
            if int(no) > 9999 or no in result:
                continue

            company_name = a.get_text(strip=True)
            # 날짜 접두사 제거 ("03/31 리센스메디컬" → "리센스메디컬")
            company_name = re.sub(r"^\d{2}/\d{2}\s+", "", company_name).strip()
            if not company_name:
                continue
            if is_spac_company_name(company_name):
                continue

            result[no] = company_name
            found_in_page += 1

        logger.info(f"[38com][{page_key}] page {page_num}: {found_in_page}건 추출 (누적 {len(result)}건)")
        if found_in_page == 0:
            break
        time.sleep(0.3)

    return result


# ────────────────────────────────────────────────────────────────
# 상세 페이지 파싱
# ────────────────────────────────────────────────────────────────
def _parse_detail_page(no: str, company_name_hint: str = "") -> Optional[RawIpoData]:
    """
    https://www.38.co.kr/html/fund/index.htm?o=v&no=[no]
    에서 IPO 상세 데이터를 파싱한다.
    """
    url = f"{BASE_URL}/html/fund/index.htm?o=v&no={no}"
    soup = _get(url)
    if soup is None:
        logger.error(f"[38com] 상세 페이지 로드 실패: no={no}")
        return None

    # ── 기업명 추출 ────────────────────────────────────────────
    company_name = company_name_hint
    title_tag = soup.find("title")
    if title_tag:
        title_text = title_tag.get_text()
        # "IPO공모 > 리센스메디컬 공모주청약 일정" 형태
        m = re.search(r"IPO공모\s*>\s*(.+?)\s+(?:공모주청약|공모주|청약)", title_text)
        if m:
            company_name = m.group(1).strip()

    data = RawIpoData(no=no, company_name=company_name or "Unknown")

    # ── 전체 텍스트에서 업종/종목코드 추출 ─────────────────────
    page_text = soup.get_text(separator="\n")

    # 업종: "업종" 레이블 다음에 나오는 텍스트
    for m in re.finditer(r"업종\s*\n([^\n]+)", page_text):
        val = m.group(1).strip()
        if val and "코드" not in val and len(val) < 60:
            data.sector = val
            break

    # 종목코드
    code_m = re.search(r"종목코드\s*\n?([A-Z0-9]{6})", page_text)
    if code_m:
        data.stock_code = code_m.group(1)

    # ── TABLE 23 형태(td-only)에서 공모 정보 파싱 ────────────────
    # 구조: 행0=["주요일정", "수요예측일", "2026.03.09 ~ 2026.03.13"]
    #       행6=["공모사항", "확정공모가", "11,000원", ...]
    #       행18=["수요예측결과", "기관경쟁률", "1352.63:1", "의무보유확약", "63.92%"]
    LABEL_MAP = {
        "수요예측일": ("df_range", None),
        "공모청약일": ("sub_range", None),
        "환불일": ("refund_dt", None),
        "상장일": ("listing_dt", None),
        "확정공모가": ("final_price", None),
        "희망공모가액": ("hope_range", None),
        "총공모주식수": ("total_shares", None),
        "공모금액": ("total_amount", None),
        "기관경쟁률": ("inst_comp_rate", None),
        "의무보유확약": ("pledge_rate", None),
        "기관참여건수": ("inst_part_cnt", None),
    }

    for table in soup.find_all("table"):
        tbl_text = table.get_text()
        # 모든 테이블을 순회하여 확실한 레이블-값 쌍만 채취 (필터링 완화)
        rows = table.find_all("tr")
        if len(rows) > 50 or len(rows) < 1:
            continue

        # 셀 텍스트에서 레이블-값 쌍 탐색
        for row in rows:
            tds = [td.get_text(strip=True) for td in row.find_all("td")]
            if not tds:
                continue

            # td가 충분히 있으면 순서대로 레이블-값 쌍으로 처리
            i = 0
            while i < len(tds):
                label = tds[i].replace("\xa0", "").strip()
                val = tds[i + 1].replace("\xa0", "").strip() if i + 1 < len(tds) else ""

                if "수요예측일" in label or ("수요예측" in label and ":" not in label and "결과" not in label):
                    s, e = _parse_date_range(val)
                    if s:
                        data.df_start_dt = s
                        data.df_end_dt = e or s
                    i += 2

                elif "공모청약일" in label or ("공모청약" in label and ":" not in label):
                    s, e = _parse_date_range(val)
                    if s:
                        data.sub_start_dt = s
                        data.sub_end_dt = e or s
                    i += 2

                elif "환불일" in label:
                    dt = _parse_date(val)
                    if dt:
                        data.refund_dt = dt
                    i += 2

                elif "상장일" in label and "예정" not in label:
                    dt = _parse_date(val)
                    if dt:
                        data.listing_dt = dt
                    i += 2

                elif label == "확정공모가":
                    if data.final_price is None:
                        price_val = re.sub(r"[^\d]", "", val)
                        if not price_val and i + 2 < len(tds):
                            price_val = re.sub(r"[^\d]", "", tds[i + 2])
                        if price_val and len(price_val) <= 10:
                            data.final_price = int(price_val)
                    i += 2

                elif "희망" in label and "공모" in label:
                    if data.hope_price_min is None:
                        if label in ["희망공모가액", "공모희망가", "희망공모가격", "희망공모가"]:
                            nums = re.findall(r"[\d,]+", val)
                            if len(nums) >= 2:
                                data.hope_price_min = _parse_int(nums[0])
                                data.hope_price_max = _parse_int(nums[1])
                            elif len(nums) == 1:
                                v = _parse_int(nums[0])
                                data.hope_price_min = data.hope_price_max = v
                    i += 2
                    
                elif "상장공모" in label:
                    m = re.search(r"구주매출.*?\(\s*([\d.]+)\s*%\s*\)", val)
                    if m:
                        data.old_share_ratio = float(m.group(1))
                    elif "신주모집" in val:
                        data.old_share_ratio = 0.0
                    i += 2

                elif "총공모주식수" in label:
                    data.total_shares = _parse_int(val.replace("주", ""))
                    i += 2

                elif "공모금액" in label and "원" not in label:
                    data.total_amount = _parse_int(val.replace("(백만원)", "").replace("백만원", ""))
                    i += 2

                elif "기관경쟁률" in label:
                    data.inst_comp_rate = _parse_float(val)
                    if data.inst_comp_rate == 0.0:
                        data.inst_comp_rate = None
                        
                    if i + 2 < len(tds) and "의무보유확약" in tds[i + 2]:
                        data.pledge_rate = _parse_float(tds[i + 3]) if i + 3 < len(tds) else None
                        if data.pledge_rate == 0.0:
                            data.pledge_rate = None
                        i += 4
                    else:
                        i += 2

                elif "의무보유확약" in label:
                    if data.pledge_rate is None:
                        data.pledge_rate = _parse_float(val)
                        if data.pledge_rate == 0.0:
                            data.pledge_rate = None
                    i += 2

                elif "기관참여건수" in label:
                    data.inst_part_cnt = _parse_int(val)
                    i += 2

                elif "환매청구권" in label or "환매청구" in label:
                    text = val.replace(" ", "")
                    # '있음', '부여', 'Y' 등이 포함되어 있으면 True
                    if any(k in text for k in ["있음", "부여", "Y", "적용"]):
                        data.put_back_option = "Y" # RawIpoData에서는 str로 저장하고 나중에 bool로 변환
                    elif any(k in text for k in ["없음", "미부여", "N", "미적용"]):
                        data.put_back_option = "N"
                    i += 2

                else:
                    i += 1
        
        # 수요예측 참여내역 테이블 별도 처리 (기관참여건수)
        # 테이블의 summary 속성을 확인하거나 내부 텍스트 확인
        if table.get("summary") == "수요예측 참여내역" or "참여건수" in tbl_text:
            for row in rows:
                cells = row.find_all("td")
                if len(cells) >= 3:
                     text = cells[0].get_text(strip=True)
                     val = _parse_int(text)
                     if val and val > 0 and data.inst_part_cnt is None:
                         data.inst_part_cnt = val
                         break

    # ── 상장일 보완: 텍스트 패턴 탐색 ────────────────────────────
    if data.listing_dt is None:
        m = re.search(r"상장\s*일\s*\n?\s*(\d{4}[./]\d{2}[./]\d{2})", page_text)
        if m:
            data.listing_dt = _parse_date(m.group(1))

    # ── 구주매출 비율 파싱 ────────────────────────────────────────
    old_m = re.search(r"구주매출\s*:\s*([\d.]+)\s*%", page_text)
    if not old_m:
        old_m = re.search(r"구주매출\s+([\d.]+)\s*%", page_text)
    if old_m:
        data.old_share_ratio = float(old_m.group(1))

    # ── 유통가능물량 비율 파싱 ─────────────────────────────────────
    data.circulating_rate = _parse_circulating_rate(soup)

    # ── 주간사 파싱 (주간사/공동주관사 섹션에서만) ─────────────────
    data.underwriters = _parse_underwriters(soup)

    # ── 재무 데이터 파싱 ───────────────────────────────────────────
    data.finances = _parse_finance_section(soup)

    # ── 상장 철회 여부 상태 확인 ──────────────────────────────────
    if "(철회)" in data.company_name or "상장철회" in page_text:
        data.status = "CANCELED"
    else:
        today = datetime.today()
        if data.listing_dt and today >= data.listing_dt:
            data.status = "COMPLETED"
        elif data.sub_start_dt and today >= data.sub_start_dt:
            data.status = "IN_PROGRESS"
        else:
            data.status = "SCHEDULED"

    # ── 파생 변수 및 기본값 세팅 ───────────────────────────────────
    # 총공모금액 계산
    if data.total_shares:
        if data.final_price:
            data.total_amount = data.final_price * data.total_shares
        elif data.hope_price_min and data.hope_price_max:
            data.total_amount = int((data.hope_price_min + data.hope_price_max) / 2 * data.total_shares)
    
    # 최소청약 디폴트값 보장
    if not data.min_sub_qty:
        data.min_sub_qty = 10
    if not data.min_margin_amt:
        base_price = None
        if data.final_price:
            base_price = data.final_price
        elif data.hope_price_min and data.hope_price_max:
            base_price = (data.hope_price_min + data.hope_price_max) // 2
            
        if base_price:
            data.min_margin_amt = int(data.min_sub_qty * base_price * 0.5)

    logger.info(
        f"[38com] 파싱 완료: {data.company_name} "
        f"(no={no}, 상장일={data.listing_dt})"
    )
    return data


def _parse_circulating_rate(soup: BeautifulSoup) -> Optional[float]:
    """
    유통가능물량 비율:
    '합계' 행의 지분율을 찾거나, 불가피한 경우 가장 타당한 % 값을 반환한다.
    """
    for table in soup.find_all("table"):
        headers = table.get_text()
        if "유통가능" not in headers:
            continue
            
        found_rates = []
        for row in table.find_all("tr"):
            cells = row.find_all("td")
            if not cells:
                continue
            
            row_text = row.get_text(strip=True)
            row_rates = []
            for cell in cells:
                # 띄어쓰기/줄바꿈 제거 후 소수점 포함 % 검출
                text = re.sub(r"[\s\r\n]", "", cell.get_text())
                m = re.search(r"(\d+\.\d+)%", text)
                if m:
                    val = float(m.group(1))
                    if 0 < val <= 100:
                        row_rates.append(val)
            
            if row_rates:
                if "합계" in row_text or "소계" in row_text:
                    # 합계 행에서는 마지막에 위치한 퍼센트가 유통물량 지분율
                    return round(row_rates[-1], 2)
                found_rates.append(row_rates[-1])
        
        if found_rates:
            # 합계 행을 명확히 못 찾았지만 퍼센트들이 있다면 가장 큰 값(전체 합계일 확률이 높음)
            return round(max(found_rates), 2)
            
    return None


def _parse_underwriters(soup: BeautifulSoup) -> dict[str, int]:
    """주간사 및 인수주식수 파싱."""
    result: dict[str, int] = {}
    for table in soup.find_all("table"):
        text = table.get_text()
        if "주간사" not in text and "인수회사" not in text and "증권" not in text:
            continue
        for row in table.find_all("tr"):
            cols = [td.get_text(strip=True) for td in row.find_all("td")]
            if len(cols) >= 2:
                name = cols[0].replace(" ", "").replace("(주)", "").replace("㈜", "")
                if name.endswith("증권"):
                    qty = _parse_int(cols[1])
                    if name and qty and qty > 0:
                        result[name] = qty
    return result


def _parse_finance_section(soup: BeautifulSoup) -> dict[int, dict[str, int]]:
    """38커뮤니케이션 상세 페이지의 재무현황 섹션을 파싱한다."""
    FIELD_MAP = {"매출액": "revenue", "영업이익": "op_profit", "당기순이익": "net_income"}
    finances = {}

    for table in soup.find_all("table"):
        tbl_text = table.get_text()
        if "매출액" not in tbl_text or "영업이익" not in tbl_text:
            continue

        rows = table.find_all("tr")
        if not rows:
            continue

        # 연도와 해당 컬럼 인덱스 매핑 (가장 첫 번째로 연도들이 여러 개 등장하는 헤더 행 탐색)
        year_headers: list[tuple[int, int]] = []
        for row in rows[:3]:
            cells = row.find_all(["th", "td"])
            found = []
            for c_idx, cell in enumerate(cells):
                cell_text = cell.get_text()
                # '분기'나 '반기' 데이터는 1년 전체 실적이 아니므로 수집 제외 (매출액 왜곡 방지)
                if "분기" in cell_text or "반기" in cell_text:
                    continue
                m = re.search(r"(20\d{2})", cell_text)
                if m:
                    found.append((c_idx, int(m.group(1))))
            if len(found) >= 2:
                year_headers = found
                break
                
        if not year_headers:
            continue
            
        # 최신 연도 기준으로 내림차순 정렬 후 최대 3개년만 추림
        year_headers = sorted(year_headers, key=lambda x: x[1], reverse=True)[:3]

        for row in rows:
            cells = row.find_all(["th", "td"])
            if not cells:
                continue
            label = cells[0].get_text(strip=True)
            field_name = next((v for k, v in FIELD_MAP.items() if k in label), None)
            if not field_name:
                continue

            for col_idx, yr in year_headers:
                if col_idx < len(cells):
                    val_text = cells[col_idx].get_text(strip=True)
                    num = 0
                    if "적자" not in val_text and val_text not in ("", "-"):
                        num = _parse_int(val_text) or 0
                    if yr not in finances:
                        finances[yr] = {"revenue": 0, "op_profit": 0, "net_income": 0}
                    finances[yr][field_name] = num

    # 연도값이 매출액으로 파싱되는 38com 테이블 구조 버그 방어
    # (예: base_year=2024인데 revenue=2024로 저장되는 케이스)
    for yr in finances:
        if finances[yr].get("revenue") == yr:
            finances[yr]["revenue"] = 0

    return finances


# ────────────────────────────────────────────────────────────────
# 메인 수집 함수
# ────────────────────────────────────────────────────────────────
def crawl_38com(
    listing_start: date | None = None,
    listing_end: date | None = None,
    delay_sec: float = 0.8,
    max_pages: int = 20,
) -> list[RawIpoData]:
    """
    38커뮤니케이션에서 IPO 데이터를 수집한다.

    Args:
        listing_start: 상장일 범위 시작 (기본: 오늘 - 2개월)
        listing_end:   상장일 범위 종료 (기본: 오늘 + 1개월)
        delay_sec:     요청 간 딜레이(초)
        max_pages:     최대 수집 페이지 수

    Returns:
        RawIpoData 목록
    """
    from dateutil.relativedelta import relativedelta  # type: ignore

    today = date.today()
    
    # 입력이 문자열일 경우 date 객체로 변환
    if isinstance(listing_start, str):
        dt = _parse_date(listing_start)
        listing_start = dt.date() if dt else None
    if isinstance(listing_end, str):
        dt = _parse_date(listing_end)
        listing_end = dt.date() if dt else None

    if listing_start is None:
        listing_start = today - relativedelta(months=2)
    if listing_end is None:
        listing_end = today + relativedelta(months=1)

    logger.info(f"[38com] 수집 범위: {listing_start} ~ {listing_end}")

    # 1단계: 목록 페이지에서 {no: 기업명} 수집
    all_nos: dict[str, str] = {}
    for key, path in LIST_PAGES.items():
        page_url = f"{BASE_URL}{path}"
        nos_map = _collect_nos_from_list_page(key, path, listing_start, listing_end, max_pages=max_pages)
        logger.info(f"[38com][{key}] {len(nos_map)}건 수집")
        all_nos.update(nos_map)
        time.sleep(delay_sec)

    logger.info(f"[38com] 총 {len(all_nos)}개 고유 종목 → 상세 수집 시작")

    # 2단계: 상세 페이지 수집 + 상장일 범위 필터링
    results: list[RawIpoData] = []
    # no 기준 내림차순 정렬 (최신 종목부터 먼저 수집)
    for no in sorted(all_nos, key=lambda x: int(x) if x.isdigit() else 0, reverse=True):
        raw = _parse_detail_page(no, company_name_hint=all_nos[no])
        if raw is None:
            continue
        if is_spac_company_name(raw.company_name):
            continue

        # 상장일 기준 필터 (과거 데이터 도달 시 조기 종료)
        if raw.listing_dt:
            if raw.listing_dt.date() < listing_start:
                logger.info(f"[38com] 수집 범위(과거) 도달로 중단: {raw.listing_dt.date()}")
                break
            if not _is_in_range(raw.listing_dt, listing_start, listing_end):
                logger.debug(f"[38com] 범위 외 제외: {raw.company_name} ({raw.listing_dt.date()})")
                continue

        results.append(raw)
        time.sleep(delay_sec)

    logger.info(f"[38com] 최종 수집 완료: {len(results)}건")
    return results


def crawl_new_listings_prices(
    start_dt: date,
    end_dt: date,
    max_pages: int = 10,
) -> list[dict[str, Any]]:
    """
    38커뮤니케이션 '신규상장' 페이지 (?o=nw)에서 시초가와 첫날종가를 수집한다.
    
    Args:
        start_dt: 수집 시작 상장일
        end_dt: 수집 종료 상장일
        max_pages: 최대 스캔 페이지
    
    Returns:
        [{company_name, listing_dt, initial_open, initial_close}, ...]
    """
    results = []
    url_path = LIST_PAGES["new_listing"]
    
    for page_num in range(1, max_pages + 1):
        paged_url = f"{BASE_URL}{url_path}&page={page_num}"
        soup = _get(paged_url)
        if soup is None:
            break
            
        found_in_page = 0
        table = soup.find("table", summary="신규상장")
        if not table:
            # summary가 없을 경우 텍스트로 탐색
            for t in soup.find_all("table"):
                if "신규상장일" in t.get_text():
                    table = t
                    break
        
        if not table:
            break
            
        rows = table.find_all("tr")
        for tr in rows:
            tds = tr.find_all("td")
            if len(tds) < 8: # 기업명, 신규상장일, 현재가, 전일비, 시초가, 첫날종가 등
                continue
            
            # 0: 기업명, 1: 신규상장일, 4: 공모가, 6: 시초가, 8: 첫날종가
            name_text = tds[0].get_text(strip=True)
            # 날짜 접두사 제거
            company_name = re.sub(r"^\d{2}/\d{2}\s+", "", name_text).strip()
            if not company_name or company_name == "기업명":
                continue
                
            listing_dt = _parse_date(tds[1].get_text(strip=True))
            if not listing_dt:
                continue
                
            l_date = listing_dt.date()
            if l_date < start_dt:
                # 상장일 내림차순이므로 더 이상 과거는 보지 않음
                return results
            
            if l_date > end_dt:
                continue
                
            initial_open = _parse_int(tds[6].get_text(strip=True))
            initial_close = _parse_int(tds[8].get_text(strip=True)) 
            
            results.append({
                "company_name": company_name,
                "listing_dt": listing_dt,
                "initial_open": initial_open,
                "initial_close": initial_close
            })
            found_in_page += 1
            
        logger.info(f"[38com][prices] page {page_num}: {found_in_page}건 추출 (누적 {len(results)}건)")
        if found_in_page == 0:
            break
        time.sleep(0.3)
        
    return results
