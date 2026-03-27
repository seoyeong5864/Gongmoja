"""RAG API 요청·응답 스키마."""

from pydantic import BaseModel, Field, field_validator

# ============================================
# Request Models
# ============================================


class RagSearchRequest(BaseModel):
    query: str = Field(..., min_length=1)
    ipo_id: int | None = None
    k: int = Field(default=5, ge=1, le=30)


class RagIngestRequest(BaseModel):
    force_download: bool = False


# ============================================
# Response Models
# ============================================


class RagSearchHit(BaseModel):
    content: str
    id: str | None = None
    rcept_no: str = ""
    ipo_id: int | None = None
    chunk_index: int | None = None
    report_nm: str | None = None
    distance: float | None = None

    @field_validator("ipo_id", "chunk_index", mode="before")
    @classmethod
    def _coerce_int(cls, v):
        if v is None:
            return None
        if isinstance(v, float):
            return int(v)
        return v


class RagSearchResponse(BaseModel):
    hits: list[RagSearchHit]


class RagIngestResponse(BaseModel):
    ipo_id: int
    rcept_no: str
    chunks: int
    collection: str
    chars: int


class RagSummaryResponse(BaseModel):
    ipo_id: int
    summary_text: str
    source: str | None = None


class RagStatusResponse(BaseModel):
    ok: bool
    heartbeat: int | None = None
    collection: str | None = None
    vectors: int | None = None
    error: str | None = None
