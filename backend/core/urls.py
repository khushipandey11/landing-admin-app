from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    ProjectViewSet, HappyClientViewSet, NewsletterViewSet, ContactFormViewSet,
    admin_login, admin_logout, admin_signup, check_auth, get_csrf_token
)

router = DefaultRouter()
router.register('projects', ProjectViewSet, basename='project')
router.register('clients', HappyClientViewSet, basename='client')
router.register('newsletter', NewsletterViewSet, basename='newsletter')
router.register('contact', ContactFormViewSet, basename='contact')

urlpatterns = [
    path('auth/csrf/', get_csrf_token, name='csrf-token'),
    path('auth/signup/', admin_signup, name='admin-signup'),
    path('auth/login/', admin_login, name='admin-login'),
    path('auth/logout/', admin_logout, name='admin-logout'),
    path('auth/check/', check_auth, name='check-auth'),
] + router.urls

