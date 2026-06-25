from django.urls import path, include
from .views import UserViewSet, LanguageViewSet, TaskViewSet, SubmissionViewSet, RegisterView, TopicViewSet, AIHelpView, UserProfileView, LeaderboardView, LeaderboardView, RecommendationView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from .views import CommentViewSet
# Перевір, чи є тут TaskViewSet
router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'languages', LanguageViewSet)
router.register(r'topics', TopicViewSet)
router.register(r'tasks', TaskViewSet)
router.register(r'submissions', SubmissionViewSet)
router.register(r'comments', CommentViewSet, basename='comments')

urlpatterns = [
    path('', include(router.urls)),
    
    # Аутентифікація
    path('recommendations/', RecommendationView.as_view(), name='recommendations'),
    path('ai-help/', AIHelpView.as_view(), name='ai_help'),
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', UserProfileView.as_view(), name='user_profile'),
    path('leaderboard/', LeaderboardView.as_view(), name='leaderboard')
]