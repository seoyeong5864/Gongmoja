"""DART 증권신고서 텍스트 → Chroma 적재·유사도 검색."""

from __future__ import annotations

import time
from functools import lru_cache
from pathlib import Path
from typing import Any

import chromadb
from chromadb.utils import embedding_functions
from langchain_text_splitters import RecursiveCharacterTextSplitter
from loguru import logger
from sqlalchemy import select

from app.core.config import settings
from app.core.database import get_sync_session
from app.models.db_models import Company, Ipo
from app.services.company_filters import is_spac_company_name
from app.services.dart_filing_collect import (
    collect_pdf_for_ipo,
    dart_raw_folder_name_for_ipo,
    resolve_ipo_dart_target,
)
from app.services.dart_text_extract import extract_text_from_pdf_bytes


@lru_cache(maxsize=1)
def _chroma_client():
    host = (settings.CHROMA_HOST or "").strip()
    if host:
        return chromadb.HttpClient(host=host, port=settings.CHROMA_PORT)
    
    persist = (settings.CHROMA_PERSIST_DIR or "").strip()
    if persist:
        return chromadb.PersistentClient(path=persist)
    
    raise RuntimeError("CHROMA_HOST 또는 CHROMA_PERSIST_DIR 설정 필요")


@lru_cache(maxsize=1)
def _embedding_function():
    backend = (settings.RAG_EMBEDDING_BACKEND or "sentence_transformers").strip().lower()
    if backend in ("openai", "open_ai"):
        key = (settings.OPENAI_API_KEY or "").strip()
        if not key:
            raise RuntimeError("RAG_EMBEDDING_BACKEND=openai 인 경우 OPENAI_API_KEY 필요")
        return embedding_functions.OpenAIEmbeddingFunction(
            api_key=key,
            model_name=settings.RAG_OPENAI_EMBEDDING_MODEL,
        )
    return embedding_functions.SentenceTransformerEmbeddingFunction(
        model_name=settings.RAG_SENTENCE_TRANSFORMER_MODEL,
    )


def _collection():
    return _chroma_client().get_or_create_collection(
        name=settings.RAG_CHROMA_COLLECTION,
    )


def _split_text(text: str) -> list[str]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.RAG_CHUNK_SIZE,
        chunk_overlap=settings.RAG_CHUNK_OVERLAP,
        length_function=len,
        separators=["\n\n", "\n", "。", ". ", " ", ""],
    )
    chunks = splitter.split_text(text)
    return [c for c in chunks if c.strip()]


def ingest_dart_body_text_for_rag(
    text: str,
    *,
    ipo_id: int,
    rcept_no: str,
    rcept_dt: str,
    report_nm: str,
    stock_code: str,
    company_name: str,
    corp_code: str,
) -> dict[str, Any]:
    if len(text.strip()) < 80:
        raise RuntimeError(f"추출 텍스트가 너무 짧음 ({len(text)} chars)")

    chunks = _split_text(text)
    if not chunks:
        raise RuntimeError("청크가 비어 있음")

    coll = _collection()
    rno = rcept_no.strip()
    coll.delete(where={"rcept_no": rno})

    rn = (report_nm or "")[:500]
    cn = (company_name or "")[:200]
    sc = stock_code or ""
    cc = corp_code or ""

    batch = 72
    for start in range(0, len(chunks), batch):
        part = chunks[start : start + batch]
        end = start + len(part)
        ids = [f"{rno}_{i}" for i in range(start, end)]
        embeddings = _embedding_function()(part)
        metadatas = [
            {
                "ipo_id": ipo_id,
                "rcept_no": rno,
                "rcept_dt": rcept_dt,
                "report_nm": rn,
                "stock_code": sc,
                "company_name": cn,
                "corp_code": cc,
                "chunk_index": i,
            }
            for i in range(start, end)
        ]
        coll.add(ids=ids, documents=part, metadatas=metadatas, embeddings=embeddings)

    logger.info(
        "RAG ingest done ipo_id={} rcept_no={} chunks={} collection={}",
        ipo_id,
        rno,
        len(chunks),
        settings.RAG_CHROMA_COLLECTION,
    )
    return {
        "ipo_id": ipo_id,
        "rcept_no": rno,
        "chunks": len(chunks),
        "collection": settings.RAG_CHROMA_COLLECTION,
        "chars": len(text),
    }


def ingest_dart_filing_for_ipo(
    ipo_id: int,
    force_download: bool = False,
) -> dict[str, Any]:
    target = resolve_ipo_dart_target(ipo_id)
    filing = collect_pdf_for_ipo(
        ipo_id,
        skip_if_exists=not force_download,
        use_company_folder=True,
    )
    pdf_path = Path(filing.saved_path)
    text = extract_text_from_pdf_bytes(pdf_path.read_bytes())
    txt_path = pdf_path.parent / "filing.txt"
    txt_path.write_text(text, encoding="utf-8")
    return ingest_dart_body_text_for_rag(
        text,
        ipo_id=ipo_id,
        rcept_no=filing.rcept_no,
        rcept_dt=filing.rcept_dt,
        report_nm=filing.report_nm,
        stock_code=target.stock_code,
        company_name=target.company_name,
        corp_code=target.corp_code,
    )


def batch_seed_dart_rag_for_all_ipos(
    *,
    delay_sec: float | None = None,
    force_refresh: bool = False,
) -> dict[str, Any]:
    """
    ipo 전 종목에 대해 DART 본문 PDF 수집 → 회사명 기준 폴더에 PDF/TXT 저장 → Chroma 적재.
    RAG_SEED_SKIP_EXISTING=True이면 PDF·TXT·Chroma가 이미 있으면 해당 종목은 건너뜀.
    """
    d = delay_sec if delay_sec is not None else settings.RAG_SEED_IPO_DELAY_SEC
    if not (settings.DART_API_KEY or "").strip():
        return {
            "status": "skip",
            "message": "DART_API_KEY not set",
            "ok": 0,
            "fail": 0,
            "skipped": 0,
            "total": 0,
        }

    session = get_sync_session()
    try:
        rows = list(
            session.execute(
                select(Ipo.ipo_id, Company.company_name)
                .join(Company, Company.company_id == Ipo.company_id)
                .order_by(Ipo.ipo_id.asc())
            ).all()
        )
    finally:
        session.close()

    ok = fail = skipped = 0
    for ipo_id, company_name in rows:
        if is_spac_company_name(company_name):
            skipped += 1
            continue
        if settings.RAG_SEED_SKIP_EXISTING and not force_refresh:
            if chroma_has_chunks_for_ipo(ipo_id):
                try:
                    t = resolve_ipo_dart_target(ipo_id)
                    folder = dart_raw_folder_name_for_ipo(t.company_name, ipo_id)
                    p = Path(settings.DART_RAW_BASE_DIR) / folder
                    if (p / "filing.pdf").is_file() and (p / "filing.txt").is_file():
                        skipped += 1
                        continue
                except Exception:
                    pass
        try:
            ingest_dart_filing_for_ipo(ipo_id, force_download=force_refresh)
            ok += 1
        except Exception as e:
            logger.warning("batch_seed_dart_rag ipo_id={} err={}", ipo_id, e)
            fail += 1
        if d > 0:
            time.sleep(d)

    return {
        "status": "ok",
        "total": len(rows),
        "ok": ok,
        "fail": fail,
        "skipped": skipped,
    }


def chroma_has_chunks_for_ipo(ipo_id: int) -> bool:
    try:
        coll = _collection()
        r = coll.get(where={"ipo_id": ipo_id}, limit=1)
        ids = r.get("ids") or []
        return len(ids) > 0
    except Exception:
        return False


def upsert_text_for_rag(
    *,
    doc_id: str,
    text: str,
    metadata: dict[str, Any],
) -> dict[str, Any]:
    if len((text or "").strip()) < 20:
        raise RuntimeError("적재할 텍스트가 너무 짧음")

    coll = _collection()
    coll.delete(ids=[doc_id])
    emb = _embedding_function()([text])
    coll.add(ids=[doc_id], documents=[text], metadatas=[metadata], embeddings=emb)
    return {"id": doc_id, "collection": settings.RAG_CHROMA_COLLECTION}


def search_dart_documents(
    query: str,
    ipo_id: int | None = None,
    k: int = 5,
) -> list[dict[str, Any]]:
    coll = _collection()
    where: dict[str, Any] | None = {"ipo_id": ipo_id} if ipo_id is not None else None
    emb = _embedding_function()([query])
    res = coll.query(query_embeddings=emb, n_results=k, where=where)
    ids = (res.get("ids") or [[]])[0]
    docs = (res.get("documents") or [[]])[0]
    metas = (res.get("metadatas") or [[]])[0]
    dists = (res.get("distances") or [[]])[0]
    out: list[dict[str, Any]] = []
    for i in range(len(docs)):
        meta = dict(metas[i]) if i < len(metas) and metas[i] else {}
        hit = {
            "content": docs[i],
            "rcept_no": meta.get("rcept_no", ""),
            "ipo_id": meta.get("ipo_id"),
            "chunk_index": meta.get("chunk_index"),
            "report_nm": meta.get("report_nm"),
            "distance": dists[i] if i < len(dists) else None,
        }
        if i < len(ids):
            hit["id"] = ids[i]
        out.append(hit)
    return out


def chroma_status() -> dict[str, Any]:
    try:
        c = _chroma_client()
        hb = c.heartbeat()
        try:
            n = _collection().count()
        except Exception:
            n = None
        return {"ok": True, "heartbeat": hb, "collection": settings.RAG_CHROMA_COLLECTION, "vectors": n}
    except Exception as e:
        return {"ok": False, "error": str(e)}
