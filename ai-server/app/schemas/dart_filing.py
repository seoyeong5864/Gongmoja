"""DART 증권신고서 수집용 요청·응답 모델."""

from pydantic import BaseModel, Field

# ============================================
# Response / records
# ============================================


class DartDisclosureRow(BaseModel):
    rcept_no: str = Field(..., min_length=1)
    rcept_dt: str = Field(..., pattern=r"^\d{8}$")
    report_nm: str = ""
    corp_name: str = ""
    stock_code: str = ""


class DartFilingCollectResult(BaseModel):
    ipo_id: int | None = None
    corp_code: str
    rcept_no: str
    rcept_dt: str
    report_nm: str
    saved_path: str
    skipped_existing: bool = False


class IpoDartTarget(BaseModel):
    """DB IPO 1건에 대한 DART 조회 키."""

    ipo_id: int
    company_id: int
    company_name: str
    stock_code: str
    corp_code: str


