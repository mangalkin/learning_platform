from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView # Add this import

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
    # This will redirect http://127.0.0.1:8000/ to http://127.0.0.1:8000/api/
    path('', RedirectView.as_view(url='api/')), 
]