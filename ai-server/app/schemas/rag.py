from pydantic import BaseModel


class RagSummaryResponse(BaseModel):
    ipo_id: int
    summary_text: str
    source: str | None
