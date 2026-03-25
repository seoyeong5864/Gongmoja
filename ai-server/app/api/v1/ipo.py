from fastapi import APIRouter, Depends, Query
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.db_models import Company, Ipo

router = APIRouter(prefix="/ipo", tags=["ipo"])


@router.get("/schedule")
async def get_schedule(
    db: AsyncSession = Depends(get_db),
    status: str | None = Query(None, description="SCHEDULED | IN_PROGRESS | COMPLETED"),
    year: int | None = None,
    month: int | None = None,
):
    stmt = select(Ipo, Company).join(Company, Ipo.company_id == Company.company_id)
    if status:
        stmt = stmt.where(Ipo.status == status)
    if year is not None:
        stmt = stmt.where(
            and_(
                Ipo.listing_dt >= f"{year}-01-01",
                Ipo.listing_dt < f"{year + 1}-01-01",
            )
        )
    if month is not None and year is not None:
        end_date = f"{year}-{month + 1:02d}-01" if month < 12 else f"{year + 1}-01-01"
        stmt = stmt.where(
            and_(
                Ipo.listing_dt >= f"{year}-{month:02d}-01",
                Ipo.listing_dt < end_date,
            )
        )
    stmt = stmt.order_by(Ipo.sub_start_dt.desc())
    result = await db.execute(stmt)
    rows = result.all()
    items = []
    for ipo, company in rows:
        status_val = ipo.status.value if hasattr(ipo.status, "value") else str(ipo.status)
        items.append({
            "ipo_id": ipo.ipo_id,
            "company_name": company.company_name,
            "stock_code": company.stock_code,
            "sector": company.sector,
            "sub_start_dt": ipo.sub_start_dt.isoformat() if ipo.sub_start_dt else None,
            "sub_end_dt": ipo.sub_end_dt.isoformat() if ipo.sub_end_dt else None,
            "listing_dt": ipo.listing_dt.isoformat() if ipo.listing_dt else None,
            "refund_dt": ipo.refund_dt.isoformat() if ipo.refund_dt else None,
            "final_price": ipo.final_price,
            "hope_price_min": ipo.hope_price_min,
            "hope_price_max": ipo.hope_price_max,
            "status": status_val,
        })
    return {"items": items}


@router.get("/detail/{ipo_id:int}")
async def get_detail(
    ipo_id: int,
    db: AsyncSession = Depends(get_db),
):
    return {"ipo_id": ipo_id, "message": "데이터 수집 파이프라인 연동 후 구현"}


@router.get("/competition/{ipo_id:int}")
async def get_competition(
    ipo_id: int,
    db: AsyncSession = Depends(get_db),
):
    return {"ipo_id": ipo_id, "items": [], "message": "38 크롤러 연동 후 구현"}
