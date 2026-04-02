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
    "kis-collect-daily": {
        "task": "app.scheduler.tasks.collect_kis_ipo",
        "schedule": crontab(hour=4, minute=0),
    },
    "analysis-pipeline-daily": {
        "task": "app.scheduler.tasks.run_analysis_pipeline_task",
        "schedule": crontab(hour=4, minute=15),
    },
}
