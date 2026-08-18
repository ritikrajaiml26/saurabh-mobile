from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import HttpResponse

def sw_view(request):
    return HttpResponse("// sw.js", content_type="application/javascript")

urlpatterns = [
    path('admin/', admin.site.urls),
    path('sw.js', sw_view, name='sw'),
    path('', include('shop.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
