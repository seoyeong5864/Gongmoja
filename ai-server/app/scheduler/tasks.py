from app.scheduler.celery_app import celery_app
from app.services.dart_client import enrich_and_save_ipo_from_dart as _enrich_and_save_ipo_from_dart
from app.services.kis_client import collect_and_save_kis_ipo as _collect_and_save_kis_ipo


@celery_app.task(bind=True)
def health_check(self):
    return {"status": "ok", "broker": "connected"}


@celery_app.task(bind=True)
def collect_kis_ipo(self):
    try:
        return _collect_and_save_kis_ipo()
    except Exception as e:
        return {"status": "error", "message": str(e)}


@celery_app.task(bind=True)
def enrich_ipo_from_dart_task(self, only_null: bool = True, delay_sec: float = 0.2):
    try:
        return _enrich_and_save_ipo_from_dart(only_null=only_null, delay_sec=delay_sec)
    except Exception as e:
        return {"status": "error", "message": str(e)}


@celery_app.task(bind=True)
def crawl_38_communication(self):
    return {"status": "stub", "message": "38 크롤러 연동 후 구현"}
