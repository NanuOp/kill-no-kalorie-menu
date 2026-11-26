import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = BASE_DIR.parent

load_dotenv(BASE_DIR / ".env")
# ponytail: demo-tunnel.env only when KNK_USE_DEMO_TUNNEL=1 (see scripts/demo-tunnel.sh)
if os.environ.get("KNK_USE_DEMO_TUNNEL", "").strip() == "1":
    load_dotenv(REPO_ROOT / "demo-tunnel.env")

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-only-insecure-key")
DEBUG = os.environ.get("DJANGO_DEBUG", "true").lower() in {"1", "true", "yes"}
ALLOWED_HOSTS = [
    h.strip()
    for h in os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
    if h.strip()
]
_extra_hosts = os.environ.get("KNK_DEMO_ALLOWED_HOSTS", "").strip()
if _extra_hosts:
    ALLOWED_HOSTS.extend(h.strip() for h in _extra_hosts.split(",") if h.strip())
# ponytail: wildcard tunnel hosts when demo mode is on
if os.environ.get("KNK_USE_DEMO_TUNNEL", "").strip() == "1" and (REPO_ROOT / "demo-tunnel.env").exists():
    for _wild in (".trycloudflare.com", ".ngrok-free.app", ".ngrok.io", ".ngrok.app"):
        if _wild not in ALLOWED_HOSTS:
            ALLOWED_HOSTS.append(_wild)

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "channels",
    "corsheaders",
    "rest_framework",
    "rest_framework_simplejwt",
    "accounts",
    "api",
]

AUTH_USER_MODEL = "accounts.User"

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "knk.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "knk.wsgi.application"
ASGI_APPLICATION = "knk.asgi.application"

database_url = os.environ.get("DATABASE_URL", "").strip()
from knk.databases import build_databases, db_aliases  # noqa: E402

DATABASES = build_databases(BASE_DIR)
KNK_DB_ALIASES = db_aliases(DATABASES)
KNK_DB_MIRROR_WRITES = os.environ.get("KNK_DB_MIRROR_WRITES", "").lower() in {"1", "true", "yes"}
if len(KNK_DB_ALIASES) > 1:
    DATABASE_ROUTERS = ["knk.db_router.FailoverReplicaRouter"]

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True
APPEND_SLASH = False

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

# Next.js static export (npm run build:django → out/). Served at site root when set.
FRONTEND_DIR = os.environ.get("KNK_FRONTEND_DIR", "").strip() or str(REPO_ROOT / "out")

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

CORS_ALLOWED_ORIGINS = [
    o.strip()
    for o in os.environ.get(
        "CORS_ALLOWED_ORIGINS",
        "http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001,https://www.killnokalorie.com",
    ).split(",")
    if o.strip()
]
# ponytail: DEBUG dev — any localhost origin works (127.0.0.1 vs localhost mismatch)
if DEBUG:
    CORS_ALLOW_ALL_ORIGINS = True
_demo_cors = os.environ.get("KNK_DEMO_CORS_ORIGINS", "").strip()
if _demo_cors:
    CORS_ALLOWED_ORIGINS.extend(o.strip() for o in _demo_cors.split(",") if o.strip())

REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": [
        "rest_framework.parsers.JSONParser",
        "rest_framework.parsers.MultiPartParser",
        "rest_framework.parsers.FormParser",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 50,
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
}

from datetime import timedelta  # noqa: E402

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=12),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}

REDIS_URL = os.environ.get("REDIS_URL", "").strip()

CELERY_BROKER_URL = REDIS_URL or "memory://"
CELERY_RESULT_BACKEND = REDIS_URL or "cache+memory://"
CELERY_TASK_ALWAYS_EAGER = os.environ.get(
    "CELERY_TASK_ALWAYS_EAGER",
    "true" if not REDIS_URL else "false",
).lower() in {"1", "true", "yes"}
CELERY_TASK_ROUTES = {
    "api.tasks.enqueue_kitchen_order": {"queue": "kitchen"},
    "api.tasks.notify_staff_new_order": {"queue": "notifications"},
    "api.tasks.verify_payment_task": {"queue": "payments"},
    "api.tasks.process_refund_task": {"queue": "refunds"},
}

if REDIS_URL:
    CHANNEL_LAYERS = {
        "default": {
            "BACKEND": "channels_redis.core.RedisChannelLayer",
            "CONFIG": {"hosts": [REDIS_URL]},
        }
    }
else:
    CHANNEL_LAYERS = {"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}

GST_RATE = 0.05
MIN_PREP_MINUTES = 20
ORDER_GRACE_MINUTES = 2

RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "").strip()
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "").strip()

# ponytail: optional; pip install whitenoise for collectstatic in production
try:
    import whitenoise  # noqa: F401

    MIDDLEWARE.insert(1, "whitenoise.middleware.WhiteNoiseMiddleware")
except ImportError:
    pass
