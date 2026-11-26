from django.contrib import admin
from django.urls import include, path, re_path

from knk.frontend import serve_frontend

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/", include("api.urls")),
]

# Static Next.js site (excludes api, admin, django static, media)
urlpatterns += [
    re_path(r"^(?!api/|admin/|static/|media/)(?P<path>.*)$", serve_frontend),
]
