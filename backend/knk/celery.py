import os

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "knk.settings")

app = Celery("knk")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()
