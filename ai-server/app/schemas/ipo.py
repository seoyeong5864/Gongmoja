from pydantic import BaseModel
from datetime import datetime


class IpoScheduleItem(BaseModel):
    ipo_id: int
    company_name: str
    stock_code: str
    sector: str
    sub_start_dt: datetime | None
    sub_end_dt: datetime | None
    listing_dt: datetime | None
    refund_dt: datetime | None
    final_price: int | None
    hope_price_min: int | None
    hope_price_max: int | None
    status: str
