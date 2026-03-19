from app.scheduler.celery_app import celery_app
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
def crawl_38_communication(self):
    return {"status": "stub", "message": "38 크롤러 연동 후 구현"}
