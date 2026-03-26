"""회사명 기반 필터 유틸."""

import re


def is_spac_company_name(name: str | None) -> bool:
    if not name:
        return False
    normalized = re.sub(r"\s+", "", str(name)).upper()
    return ("스팩" in normalized) or ("SPAC" in normalized)
