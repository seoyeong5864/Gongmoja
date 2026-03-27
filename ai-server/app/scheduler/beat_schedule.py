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
    "putback-option-daily": {
        "task": "app.scheduler.tasks.enrich_putback_option_task",
        "schedule": crontab(hour=3, minute=45),
    },
    "ipo-brokers-daily": {
        "task": "app.scheduler.tasks.enrich_ipo_brokers_task",
        "schedule": crontab(hour=3, minute=50),
    },
    "ipo-analysis-daily": {
        "task": "app.scheduler.tasks.generate_ipo_analysis_task",
        "schedule": crontab(hour=4, minute=10),
    },
    "kis-collect-daily": {
        "task": "app.scheduler.tasks.collect_kis_ipo",
        "schedule": crontab(hour=4, minute=0),
    },
}
