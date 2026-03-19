from pydantic import BaseModel
from datetime import datetime


class GradeResponse(BaseModel):
    ipo_id: int
    ai_rating: str | None
    confidence: float | None
    band_low: int | None
    band_mid: int | None
    band_high: int | None
    strategy_text: str | None
    disclaimer: str | None
    created_at: datetime | None
