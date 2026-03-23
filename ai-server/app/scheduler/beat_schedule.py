from celery.schedules import crontab

beat_schedule = {
    "crawler-38-daily": {
        "task": "app.scheduler.tasks.crawl_38_communication",
        "schedule": crontab(hour=3, minute=0),
    },
    "dart-enrich-daily": {
        "task": "app.scheduler.tasks.enrich_ipo_from_dart_task",
        "schedule": crontab(hour=3, minute=30),
    },
    "kis-collect-daily": {
        "task": "app.scheduler.tasks.collect_kis_ipo",
        "schedule": crontab(hour=4, minute=0),
    },
}
