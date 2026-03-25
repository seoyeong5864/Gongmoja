from fastapi import APIRouter

router = APIRouter(prefix="/rag", tags=["rag"])


@router.get("/summary/{ipo_id:int}")
async def get_summary(ipo_id: int):
    return {"ipo_id": ipo_id, "message": "RAG 파이프라인 연동 후 구현"}
