from django.conf import settings  # type: ignore
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView


urlpatterns = [
    # Redirect the site root to the API entrypoint to avoid default 404.
    path("", RedirectView.as_view(url="/api/v1/", permanent=True)),
    path("admin/", admin.site.urls),
    path("api/v1/", include("api.v1.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
