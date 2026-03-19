from celery import Celery

from app.core.config import settings

celery_app = Celery(
    "ai_server",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=["app.scheduler.tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Seoul",
    enable_utc=True,
)

try:
    from app.scheduler.beat_schedule import beat_schedule

    celery_app.conf.beat_schedule = beat_schedule
except ImportError:
    pass
