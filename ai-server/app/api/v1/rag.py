import asyncio

from fastapi import APIRouter, HTTPException

from app.schemas.rag import (
    RagIngestRequest,
    RagIngestResponse,
    RagSearchHit,
    RagSearchRequest,
    RagSearchResponse,
    RagStatusResponse,
)
from app.services import rag_service
from app.services.prospectus_summary_service import generate_and_save_prospectus_summary

router = APIRouter(prefix="/rag", tags=["rag"])


@router.get("/summary/{ipo_id}")
async def get_summary(ipo_id: int):
    try:
        out = await asyncio.to_thread(generate_and_save_prospectus_summary, ipo_id)
        return out
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e
    except RuntimeError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e)) from e


@router.get("/status", response_model=RagStatusResponse)
async def rag_status():
    raw = await asyncio.to_thread(rag_service.chroma_status)
    return RagStatusResponse(
        ok=raw.get("ok", False),
        heartbeat=raw.get("heartbeat"),
        collection=raw.get("collection"),
        vectors=raw.get("vectors"),
        error=raw.get("error"),
    )


@router.post("/ingest/{ipo_id}", response_model=RagIngestResponse)
async def rag_ingest(ipo_id: int, body: RagIngestRequest = RagIngestRequest()):
    try:
        out = await asyncio.to_thread(
            rag_service.ingest_dart_filing_for_ipo,
            ipo_id,
            body.force_download,
        )
        return RagIngestResponse(**out)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e
    except FileNotFoundError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except RuntimeError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e)) from e


@router.post("/search", response_model=RagSearchResponse)
async def rag_search(body: RagSearchRequest):
    try:
        hits = await asyncio.to_thread(
            rag_service.search_dart_documents,
            body.query,
            body.ipo_id,
            body.k,
        )
        return RagSearchResponse(hits=[RagSearchHit.model_validate(h) for h in hits])
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e)) from e
