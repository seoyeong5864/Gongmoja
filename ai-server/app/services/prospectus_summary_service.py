"""DART RAG 기반 증권신고서 핵심 정보 요약 생성·저장."""

from __future__ import annotations

import json
from datetime import datetime
from loguru import logger
from sqlalchemy import select
import httpx

from app.core.database import get_sync_session
from app.models.db_models import CompanyFinance, Ipo, IpoAnalysis
from app.services.gms_llm_client import gms_chat_completion
from app.services.gemini_llm_client import gemini_chat_completion
from app.services.rag_service import (
    search_dart_documents,
    chroma_has_chunks_for_ipo,
    ingest_dart_filing_for_ipo,
)


def _build_context(ipo_id: int, queries: list[str], k: int = 4, limit_blocks: int = 15) -> str:
    """여러 쿼리를 실행하여 중복 없는 컨텍스트 블록을 생성합니다."""
    blocks: list[str] = []
    seen: set[str] = set()
    for q in queries:
        hits = search_dart_documents(query=q, ipo_id=ipo_id, k=k)
        for h in hits:
            c = (h.get("content") or "").strip()
            if not c or c in seen:
                continue
            seen.add(c)
            blocks.append(c)
    return "\n\n".join(blocks[:limit_blocks]).strip()


def _strip_code_fence(s: str) -> str:
    """LLM이 응답한 마크다운 코드블록(```json ... ```)을 안전하게 제거합니다."""
    t = (s or "").strip()
    if t.startswith("```"):
        lines = t.split("\n")
        if len(lines) > 1 and lines[0].strip().startswith("```"):
            t = "\n".join(lines[1:])
    if t.endswith("```"):
        t = t[:-3].strip()
    return t


def _parse_json_or_raise(raw: str) -> dict:
    s = _strip_code_fence(raw)
    try:
        obj = json.loads(s)
    except Exception as e:
        raise RuntimeError(f"LLM JSON 파싱 실패: {e}\nraw={raw[:400]!r}") from e
    if not isinstance(obj, dict):
        raise RuntimeError("LLM 응답이 JSON 객체(dict)가 아님")
    return obj


def _validate_and_normalize_analysis(obj: dict) -> dict:
    required_keys = ["prospectus_sum", "finance_summary", "ai_rating", "predict_revenue", "risk_factors"]
    missing = [k for k in required_keys if k not in obj]
    if missing:
        raise RuntimeError(f"LLM 응답 JSON 키 누락: {missing}")

    if not isinstance(obj.get("prospectus_sum"), dict):
        raise RuntimeError("LLM 응답 prospectus_sum 타입 오류 (dict 필요)")
    if not isinstance(obj.get("finance_summary"), dict):
        raise RuntimeError("LLM 응답 finance_summary 타입 오류 (dict 필요)")
    if not isinstance(obj.get("risk_factors"), dict):
        raise RuntimeError("LLM 응답 risk_factors 타입 오류 (dict 필요)")

    rating = obj.get("ai_rating")
    if not isinstance(rating, str) or rating not in ("위험", "보통", "안전"):
        raise RuntimeError("LLM 응답 ai_rating 값 오류 (위험|보통|안전)")

    pr = obj.get("predict_revenue")
    if isinstance(pr, bool) or pr is None:
        raise RuntimeError("LLM 응답 predict_revenue 타입 오류 (int 필요)")
    try:
        if isinstance(pr, str):
            pr_norm = pr.replace(",", "").strip()
            pr_int = int(float(pr_norm))
        else:
            pr_int = int(float(pr))
    except Exception as e:
        raise RuntimeError(f"LLM 응답 predict_revenue 변환 실패: {pr!r}") from e

    obj["predict_revenue"] = pr_int
    return obj


def _validate_and_normalize_analysis_partial(obj: dict) -> dict:
    required_keys = ["prospectus_sum", "finance_summary"]
    missing = [k for k in required_keys if k not in obj]
    if missing:
        raise RuntimeError(f"LLM 응답 JSON 키 누락: {missing}")
    if not isinstance(obj.get("prospectus_sum"), dict):
        raise RuntimeError("LLM 응답 prospectus_sum 타입 오류 (dict 필요)")
    if not isinstance(obj.get("finance_summary"), dict):
        raise RuntimeError("LLM 응답 finance_summary 타입 오류 (dict 필요)")
    return obj


def _should_fallback_to_gemini(exc: Exception) -> bool:
    msg = str(exc)
    if "GMS_API_KEY 설정 필요" in msg:
        return True
    if isinstance(exc, httpx.HTTPStatusError):
        code = exc.response.status_code
        return code in (401, 402, 403, 429)
    return False


def _llm_with_fallback(*, user_content: str, developer_content: str, temperature: float) -> str:
    try:
        return gms_chat_completion(
            user_content=user_content,
            developer_content=developer_content,
            temperature=temperature,
        )
    except Exception as e:
        if not _should_fallback_to_gemini(e):
            raise
        logger.warning("GMS 호출 실패, Gemini로 폴백합니다. err={}", str(e))
        return gemini_chat_completion(
            user_content=user_content,
            developer_content=developer_content,
            temperature=temperature,
        )


def _load_finances_for_ipo(ipo_id: int) -> list[dict]:
    s = get_sync_session()
    try:
        ipo = s.query(Ipo).get(ipo_id)  # type: ignore[attr-defined]
        if not ipo:
            raise RuntimeError(f"IPO 없음: ipo_id={ipo_id}")
        rows = list(
            s.execute(
                select(CompanyFinance).where(CompanyFinance.company_id == ipo.company_id).order_by(CompanyFinance.base_year)
            )
            .scalars()
            .all()
        )
        return [
            {
                "base_year": r.base_year,
                "revenue": int(r.revenue),
                "op_profit": int(r.op_profit),
                "net_income": int(r.net_income),
            }
            for r in rows
        ]
    finally:
        s.close()


def generate_and_save_prospectus_summary(ipo_id: int) -> dict[str, object]:
    """RAG와 IPO 메타데이터를 결합하여 초보자 맞춤형 친절한 분석을 생성하고 저장합니다."""
    
    # 1. ChromaDB 적재 확인 및 자동 적재 (사용자 추가 로직)
    if not chroma_has_chunks_for_ipo(ipo_id):
        logger.info(f"ChromaDB에 IPO {ipo_id}의 데이터가 없습니다. 적재를 시작합니다.")
        ingest_dart_filing_for_ipo(ipo_id)

    s = get_sync_session()
    try:
        # 1. IPO 메타데이터 로드
        ipo = s.query(Ipo).get(ipo_id)
        if not ipo:
            raise RuntimeError(f"IPO를 찾을 수 없음: ipo_id={ipo_id}")
        partial_mode = ipo.listing_dt is None
        
        # 2. RAG 통합 컨텍스트 확보 (최적화된 다중 쿼리 방식)
        biz_ctx = _build_context(ipo_id, queries=[
            "회사의 주요 사업, 제품, 서비스, 수익 모델, 시장 점유율, 경쟁력",
            "회사가 속한 산업의 특성과 전망"
        ], k=6)
        
        finance_ctx = _build_context(ipo_id, queries=[
            "요약재무정보 연결재무제표 수치",
            "매출액 영업이익 당기순이익",
            "재무제표 주석"
        ], k=6)
        
        risk_ctx = _build_context(ipo_id, queries=[
            "투자 위험 요소, 소송, 규제, 재무적 리스크, 고객사 편중, 사업상 약점",
            "상장 후 주가에 영향을 줄 수 있는 핵심 리스크 요인"
        ], k=6)
        
        logger.info(f"IPO {ipo_id} RAG 컨텍스트 확보 완료 (Biz: {len(biz_ctx)}, Fin: {len(finance_ctx)}, Risk: {len(risk_ctx)} chars)")

        # 3. 통합 분석 프롬프트 구성
        ipo_meta = {
            "희망공모가": f"{ipo.hope_price_min:,} ~ {ipo.hope_price_max:,}원" if ipo.hope_price_min else "정보없음",
            "확정공모가": f"{ipo.final_price:,}원" if ipo.final_price else "미확정",
            "총공모금액_원": f"{ipo.total_amount:,}원" if ipo.total_amount else "정보없음",
            "환매청구권여부": "있음" if ipo.put_back_option else "없음",
            "기관참여수": f"{ipo.inst_part_cnt:,}개" if ipo.inst_part_cnt else "정보없음",
            "기관경쟁률": f"{ipo.inst_comp_rate}:1" if ipo.inst_comp_rate else "정보없음",
            "유통가능물량_비율": f"{ipo.circulating_rate}%" if ipo.circulating_rate else "정보없음",
            "의무보유확약_비율": f"{ipo.pledge_rate}%" if ipo.pledge_rate else "정보없음",
            "구주매출비율": f"{ipo.old_share_ratio}%" if ipo.old_share_ratio else "정보없음",
        }

        if partial_mode:
            unified_prompt = (
                "당신은 주식 투자를 처음 시작하는 초보자들에게 어려운 공모주를 아주 쉽고 친절하게 설명해주는 '공모주 멘토'입니다.\n"
                "아래 제공된 [IPO 메타데이터]와 [증권신고서 본문(RAG)]을 바탕으로 기업/재무 중심의 요약만 작성하세요.\n"
                "모든 문법적인 종결 어미는 반드시 '하십시오체(~합니다, ~입니다)'를 사용하세요.\n"
                "반드시 JSON 객체 하나만 출력해라(설명/코드블록 금지).\n\n"
                "JSON 스키마:\n"
                "{\n"
                '  "prospectus_sum": {\n'
                '    "수익모델": "수익 구조를 초보자 눈높이로 설명",\n'
                '    "핵심제품": "주력 제품/서비스 설명",\n'
                '    "시장현황": "시장과 회사의 위치 설명",\n'
                '    "종합의견": "기업 분석 관점의 종합 의견"\n'
                '  },\n'
                '  "finance_summary": {\n'
                '    "핵심요약": ["재무 상태 핵심 3가지 요약"]\n'
                '  }\n'
                "}\n\n"
                "지침:\n"
                "1. 수급/리스크 항목은 작성하지 마세요.\n"
                "2. [prospectus_sum] 각 세부 항목은 공백 제외 500자 이내로 작성하세요.\n"
                "3. [finance_summary]는 숫자 나열보다 의미 중심으로 3가지 문장으로 요약하세요.\n\n"
                f"[IPO 메타데이터]\n{json.dumps(ipo_meta, ensure_ascii=False)}\n\n"
                f"[증권신고서 본문 - 사업]\n{biz_ctx}\n\n"
                f"[증권신고서 본문 - 재무]\n{finance_ctx}\n\n"
                f"[증권신고서 본문 - 위험]\n{risk_ctx}"
            )
        else:
            unified_prompt = (
                "당신은 주식 투자를 처음 시작하는 초보자들에게 어려운 공모주를 아주 쉽고 친절하게 설명해주는 '공모주 멘토'입니다.\n"
                "아래 제공된 [IPO 메타데이터]와 [증권신고서 본문(RAG)]을 분석하여 따뜻하고 전문적인 분석 보고서를 작성해 주세요.\n"
                "모든 문법적인 종결 어미는 반드시 '하십시오체(~합니다, ~입니다)'를 사용해야 하며, 어색하게 '해요체'와 섞어 쓰지 마세요.\n"
                "반드시 JSON 객체 하나만 출력해라(설명/코드블록 금지).\n\n"
                "JSON 스키마 (키값은 반드시 아래와 일치해야 함):\n"
                "{\n"
                '  "prospectus_sum": {\n'
                '    "수익모델": "수익 구조를 초보자 눈높이에서 쉽게 설명한 글",\n'
                '    "핵심제품": "회사의 주력 제품/서비스에 대한 쉬운 설명",\n'
                '    "시장현황": "현재 시장 분위기와 회사의 위치 설명",\n'
                '    "종합의견": "투자자를 위한 따뜻한 조언"\n'
                '  },\n'
                '  "finance_summary": {\n'
                '    "핵심요약": ["재무 상태 중 가장 중요한 특징 3가지를 초보자가 이해하기 쉽게 요약"]\n'
                '  },\n'
                '  "ai_rating": "위험|보통|안전",\n'
                '  "predict_revenue": 0,\n'
                '  "risk_factors": {\n'
                '    "핵심위험": [\n'
                '      {"제목": "20자 이내의 명확한 제목", "내용": "위험의 이유를 아주 쉽게 설명"}\n'
                '    ],\n'
                '    "종합의견": "위험 요소를 고려한 최종 투자 주의사항"\n'
                '  }\n'
                "}\n\n"
                "지침:\n"
                "1. 말투: 반드시 부드럽고 친절한 어조(~합니다, ~입니다)를 사용하여 설명하세요.\n"
                "2. 전문 용어: 어려운 용어는 사용하지 않거나, 사용하더라도 반드시 쉽게 풀어서 설명하세요.\n"
                "3. [prospectus_sum]: 회사가 무엇으로 돈을 버는지, 어떤 제품이 핵심인지, 시장에서 잘 나가가고 있는지 초보자가 한눈에 알 수 있게 작성하세요.\n"
                "   - 각 세부 항목(수익모델, 핵심제품, 시장현황)은 반드시 공백 제외 500자 이내로 핵심만 친절하게 설명하세요.\n"
                "4. [finance_summary]: 재무 제표 숫자를 단순히 나열하지 말고, 자금 여력이나 수익성 등 실질적인 상태를 3가지 문장으로 요약하세요.\n"
                "5. [핵심 - 공모주 수급 분석 로직 적용]: 공모주 수급을 최신 트렌드에 맞춰 4가지 요소별 등급으로 해석하여 종합의견에 자연스럽게 녹여내세요.\n"
                "  - 총공모금액(무게감) 등급: [최상] 300억 미만(초가벼움), [우수] 300~500억, [보통] 500~1,000억, [위험] 1,000억 이상(매우 무거움).\n"
                "  - 의무보유확약 등급: [최상] 60% 이상(상장일 매물 완화), [우수] 40% 이상, [보통] 15% 이상, [위험] 15% 미만(매도 물량 우려).\n"
                "  - 유통가능물량 등급: [우수] 20% 이하, [보통] 20~30% 대, [위험] 40% 이상.\n"
                "  - 기관경쟁률 등급: [최상] 1,500:1 이상, [우수] 1,000:1 이상, [보통] 500:1 이상, [위험] 500:1 미만.\n"
                "6. [ai_rating 평가 기준]: 위 네 가지 지표 중 2개 이상이 [우수] 또는 [최상]에 해당한다면 단기 트레이딩 관점에서 '안전'이나 '보통'을 부여하세요. 무거운 대형주이면서 확약/경쟁률이 [위험] 구간이라면 가차 없이 '위험'으로 평가하세요.\n"
                "   - 단, 메타데이터가 '정보없음'인 항목은 그 지표를 평가에서 제외하고(중립), 남은 정보로만 판단하세요.\n"
                f"7. [predict_revenue]: {ipo.final_price or 0}원의 확정공모가를 기준으로, 4단계 수급 등급을 종합적으로 분석하여 상장일 기대 가능한 적정 주가(공모가의 90%~400% 사이)를 숫자로만 산정하세요.\n"
                "8. [risk_factors]: 위험 요인 제목은 20자 이내로 명확하게 작성하세요. 수급상 리스크([위험] 등급을 받은 지표)가 존재한다면 3가지 핵심 위험 중 하나로 반드시 짚어주세요.\n"
                "9. [종합의견]: 펀더멘털(재무/사업)과 수급 조건(금액/확약/경쟁률/물량의 등급)을 종합하여 초보 투자자가 청약에 참여할지 말지에 대한 명확한 행동 지침을 제공하세요. 무책임한 말은 피하세요.\n\n"
                f"[IPO 메타데이터]\n{json.dumps(ipo_meta, ensure_ascii=False)}\n\n"
                f"[증권신고서 본문 - 사업]\n{biz_ctx}\n\n"
                f"[증권신고서 본문 - 재무]\n{finance_ctx}\n\n"
                f"[증권신고서 본문 - 위험]\n{risk_ctx}"
            )

        response_text = _llm_with_fallback(
            user_content=unified_prompt,
            developer_content="주식 초보자를 위한 친절한 공모주 멘토로서 답변하세요. 반드시 JSON 객체만 출력하세요.",
            temperature=0.2,
        )
        full_analysis = _parse_json_or_raise(response_text)
        if partial_mode:
            full_analysis = _validate_and_normalize_analysis_partial(full_analysis)
        else:
            full_analysis = _validate_and_normalize_analysis(full_analysis)

        # 4. DB 저장
        analysis = s.query(IpoAnalysis).get(ipo_id)
        if not analysis:
            analysis = IpoAnalysis(ipo_id=ipo_id)
            s.add(analysis)

        analysis.prospectus_sum = full_analysis.get("prospectus_sum")
        analysis.finance_summary = full_analysis.get("finance_summary")
        if partial_mode:
            analysis.ai_rating = None
            analysis.predict_revenue = None
            analysis.risk_factors = None
        else:
            analysis.ai_rating = full_analysis.get("ai_rating")
            analysis.predict_revenue = full_analysis.get("predict_revenue")
            analysis.risk_factors = full_analysis.get("risk_factors")
        analysis.created_at = datetime.utcnow()

        s.commit()
        logger.info(f"IPO {ipo_id} 친절한 통합 분석 완료 및 저장 성공")
        return {"ok": True, "ipo_id": ipo_id}

    except Exception as e:
        s.rollback()
        logger.error(f"통합 분석 생성 실패 ipo_id={ipo_id}: {str(e)}")
        raise
    finally:
        s.close()