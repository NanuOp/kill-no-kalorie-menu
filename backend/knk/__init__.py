try:
    from .celery import app as celery_app
except ImportError:  # ponytail: manage.py works before pip install celery
    celery_app = None

__all__ = ("celery_app",)
