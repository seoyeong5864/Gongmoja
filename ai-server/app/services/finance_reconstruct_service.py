"""DART TXT 기반 company_finance 재구성 서비스."""

from __future__ import annotations

import logging
import re
from pathlib import Path
from typing import Any

from sqlalchemy import delete, select

from app.core.database import get_sync_session
from app.core.config import settings
from app.models.db_models import Company, CompanyFinance, Ipo
from app.services.company_filters import is_spac_company_name
from app.services.dart_filing_collect import dart_raw_folder_name_for_ipo

logger = logging.getLogger(__name__)


def clean_num(s: str, current_scale: int = 1) -> int:
    if not s or s.strip() in {"-", ""}:
        return 0
    is_negative = "(" in s and ")" in s
    s_clean = re.sub(r"[^0-9]", "", s)
    if not s_clean:
        return 0
    val = int(s_clean)
    if val > 1000000000 and current_scale > 1:
        return -val if is_negative else val
    val = val * current_scale
    return -val if is_negative else val


def extract_finances_from_text(text_content: str) -> dict[int, dict[str, int]]:
    anchors = [
        r"가\.\s*연\s*결\s*요\s*약\s*재\s*무\s*정\s*보",
        r"나\.\s*별\s*도\s*요\s*약\s*재\s*무\s*정\s*보",
        r"^\s*1\.\s*요\s*약\s*재\s*무\s*정\s*보",
        r"\[\s*당\s*사\s*요\s*약\s*연\s*결\s*손\s*익\s*계\s*산\s*서\s*\]",
        r"I\s*I\s*I\.\s*재\s*무\s*에\s*관\s*한\s*사\s*항",
        r"요\s*약\s*재\s*무\s*정\s*보",
    ]

    candidates: list[dict[str, Any]] = []
    for anchor in anchors:
        matches = list(re.finditer(anchor, text_content, re.MULTILINE | re.IGNORECASE))
        for m in matches:
            start_raw = m.start()
            context_around = text_content[max(0, start_raw - 50) : start_raw + 150]
            if re.search(r"\.{5,}", context_around):
                continue

            area = text_content[start_raw : start_raw + 20000]
            score = 0
            if re.search(r"매.*출.*액|영.*업.*수.*익", area):
                score += 50
            if re.search(r"영.*업.*이.*익|영.*업.*손.*실", area):
                score += 50
            if re.search(r"당.*기.*순.*이.*익|당.*기.*순.*손.*실", area):
                score += 30
            nums = re.findall(r"[\d,]{5,}", area[:5000])
            score += len(nums)
            if re.search(r"비교|대상|경쟁|기타", text_content[max(0, start_raw - 30) : start_raw]):
                score -= 40
            candidates.append({"area": area, "score": score})

    if not candidates:
        return {}
    best_cand = max(candidates, key=lambda x: x["score"])
    if best_cand["score"] < 30:
        return {}
    best_area = best_cand["area"]

    rev_labels = r"매.*출.*액|영.*업.*수.*익|이.*자.*수.*익"
    op_labels = r"영.*업.*이.*익|영.*업.*손.*익|영.*업.*손.*실"
    ni_labels = r"당.*기.*순.*이.*익|당.*기.*순.*손.*익|당.*기.*순.*손.*실"

    header_area = best_area[:5000]
    year_ptrn = r"(\d{4})\s*(?:년|년\s*3분기|년\s*반기|\(제\d+기\)|\s*[\.\/]\s*\d{1,2}\s*[\.\/]\s*\d{1,2})"
    year_candidates = re.findall(year_ptrn, header_area)
    seen: set[int] = set()
    years: list[int] = []
    for y in year_candidates:
        y_int = int(y)
        if 2021 <= y_int <= 2026 and y_int not in seen:
            years.append(y_int)
            seen.add(y_int)
    years = sorted(years, reverse=True)[:3]
    if not years:
        return {}

    scale = 1
    unit_match = re.search(r"\(단위\s*:\s*[^\)]*(백만|천)?원[^)]*\)", best_area[:5000])
    if unit_match:
        scale_raw = unit_match.group(0)
        if "백만" in scale_raw:
            scale = 1000000
        elif "천" in scale_raw:
            scale = 1000
    else:
        scale_text = best_area[:2000]
        if "백만원" in scale_text:
            scale = 1000000
        elif "천원" in scale_text:
            scale = 1000

    lines = best_area.split("\n")
    extracted = {y: {"revenue": 0, "op_profit": 0, "net_income": 0} for y in years}

    def extract_row_values(label_regex: str, count: int, metric_name: str = "Unknown") -> list[int]:
        target_idx = -1
        for i, line in enumerate(lines):
            line_clean = line.strip()
            if len(line_clean) > 80:
                continue
            if re.search(label_regex, line_clean):
                target_idx = i
                break
        if target_idx == -1:
            return []

        vals: list[int] = []
        stop_pattern = r"자\s*산\s*총\s*계|부\s*채\s*총\s*계|자\s*본\s*총\s*계|매\s*출\s*원\s*가|판매비와\s*관리비"
        for i in range(target_idx, min(target_idx + 15, len(lines))):
            curr_line = lines[i].strip()
            if not curr_line:
                continue
            if i > target_idx:
                if re.search(stop_pattern, curr_line):
                    break
                if re.search(r"^[가-힣]\s*\.", curr_line) and not re.search(label_regex, curr_line):
                    break
            parts = re.findall(r"\(?[\d,]{2,}\)?|(?<=\s)-(?=\s|$)", curr_line)
            for p in parts:
                p = p.strip().replace(" ", "")
                if p == "-":
                    vals.append(0)
                else:
                    cleaned = re.sub(r"[^0-9]", "", p)
                    if len(cleaned) == 4 and 2021 <= int(cleaned) <= 2026 and scale > 1:
                        continue
                    v = clean_num(p, scale)
                    if metric_name == "Revenue" and v < 0:
                        v = 0
                    vals.append(v)
                if len(vals) >= count:
                    return vals
        return vals

    rev_vals = extract_row_values(rev_labels, len(years), "Revenue")
    op_vals = extract_row_values(r"^\s*영\s*업\s*이\s*익\s*$", len(years), "OP_Exact")
    if not op_vals:
        op_vals = extract_row_values(op_labels, len(years), "OP_Regex")
    ni_vals = extract_row_values(ni_labels, len(years), "NI")

    for i, y in enumerate(years):
        if i < len(rev_vals):
            extracted[y]["revenue"] = rev_vals[i]
        if i < len(op_vals):
            extracted[y]["op_profit"] = op_vals[i]
        if i < len(ni_vals):
            extracted[y]["net_income"] = ni_vals[i]

    return {y: d for y, d in extracted.items() if any(v != 0 for v in d.values())}


def reconstruct_company_finance_for_ipo(
    ipo_id: int,
    txt_path: Path | None = None,
    only_missing: bool = True,
) -> bool:
    s = get_sync_session()
    try:
        row = s.execute(
            select(Ipo.ipo_id, Ipo.company_id, Company.company_name)
            .join(Company, Company.company_id == Ipo.company_id)
            .where(Ipo.ipo_id == ipo_id)
        ).first()
        if not row:
            return False
        _ipo_id, company_id, company_name = row
        if is_spac_company_name(company_name):
            return False
        if only_missing:
            existing = s.execute(
                select(CompanyFinance.finance_id).where(CompanyFinance.company_id == company_id).limit(1)
            ).first()
            if existing:
                return False

        if txt_path is None:
            folder = dart_raw_folder_name_for_ipo(company_name, ipo_id)
            txt_path = Path(settings.DART_RAW_BASE_DIR) / folder / "filing.txt"
        if not txt_path.is_file():
            return False

        content = txt_path.read_text(encoding="utf-8")
        fin_data = extract_finances_from_text(content)

        if not only_missing:
            s.execute(delete(CompanyFinance).where(CompanyFinance.company_id == company_id))
        if not fin_data:
            s.commit()
            return False

        for year, vals in fin_data.items():
            s.add(
                CompanyFinance(
                    company_id=company_id,
                    base_year=year,
                    revenue=vals["revenue"],
                    op_profit=vals["op_profit"],
                    net_income=vals["net_income"],
                )
            )
        s.commit()
        return True
    except Exception:
        s.rollback()
        raise
    finally:
        s.close()


def reconstruct_company_finance_all_from_txt(*, only_missing: bool = True) -> dict[str, int]:
    s = get_sync_session()
    try:
        rows = list(
            s.execute(
                select(Ipo.ipo_id, Company.company_name)
                .join(Company, Company.company_id == Ipo.company_id)
                .order_by(Ipo.ipo_id.asc())
            ).all()
        )
    finally:
        s.close()

    total = len(rows)
    ok = 0
    skipped = 0
    fail = 0
    for ipo_id, company_name in rows:
        if is_spac_company_name(company_name):
            skipped += 1
            continue
        try:
            updated = reconstruct_company_finance_for_ipo(ipo_id, only_missing=only_missing)
            if updated:
                ok += 1
            else:
                skipped += 1
        except Exception as e:
            logger.warning("finance reconstruct fail ipo_id={} err={}", ipo_id, e)
            fail += 1
    return {"total": total, "ok": ok, "skipped": skipped, "fail": fail}

