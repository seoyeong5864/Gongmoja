# 공모자 AI 서버 (FastAPI) — MVP

**MVP 범위**: 데이터 수집(한투·38 크롤링) · 흥행 등급(LLM) · RAG 요약.  
실시간 시세(quote)는 추가 구현에서 진행.

## 요구사항

- Python 3.11+
- MySQL 8 (Spring Boot와 공유 가능)
- Redis 7

## 로컬 실행

```bash
cp .env.example .env
# .env에 MYSQL_*, REDIS_*, KIS_*, DART_* 등 설정

python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- API: http://localhost:8000
- Health: http://localhost:8000/health
- Docs: http://localhost:8000/docs

## Docker Compose

```bash
cp .env.example .env
docker compose up -d
```

## Celery (배치)

```bash
celery -A app.scheduler.celery_app worker --loglevel=info
celery -A app.scheduler.celery_app beat --loglevel=info
```

## 테스트

```bash
pytest
```

## MVP 디렉터리 구조

```
ai-server/
├── app/
│   ├── main.py
│   ├── core/           config, database, redis_client
│   ├── api/v1/         ipo, ml, rag  (quote 제외)
│   ├── services/       kis_client, crawler, dart_client, grade_service, rag_service
│   ├── scheduler/      tasks, beat_schedule, celery_app
│   ├── models/         db_models
│   └── schemas/        ipo, grade, rag
├── data/raw/
├── tests/
├── .env.example, requirements.txt, Dockerfile, docker-compose.yml
└── README.md
```

| 역할        | API/서비스 |
|------------|------------|
| 데이터 수집 | ipo (schedule, detail, competition) · kis_client · crawler · dart_client |
| 흥행 등급   | ml/grade · grade_service |
| RAG 요약   | rag/summary · rag_service |

명세: `docs/AI_SERVER_구현명세서.md`
