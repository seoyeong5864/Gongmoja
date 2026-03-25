from fastapi import APIRouter

router = APIRouter(prefix="/ml", tags=["ml"])


@router.get("/grade/{ipo_id:int}")
async def get_grade(ipo_id: int):
    return {"ipo_id": ipo_id, "message": "LLM 흥행 등급·매도 전략 연동 후 구현"}
