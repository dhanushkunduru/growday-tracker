from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AuthViewSet,
    CategoryViewSet,
    WorklogEntryViewSet,
    LearningTrackViewSet,
    LearningTopicViewSet,
    EmployeeListView,
    DashboardStatsView,
    DailySummaryReportView,
    WeeklySummaryReportView,
    HealthCheckView,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'worklogs', WorklogEntryViewSet, basename='worklog')
router.register(r'learning-tracks', LearningTrackViewSet, basename='learning-track')
router.register(r'learning-topics', LearningTopicViewSet, basename='learning-topic')

urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='health-check'),

    # Auth endpoints
    path('auth/login/', AuthViewSet.as_view({'post': 'login'}), name='auth-login'),
    path('auth/register/', AuthViewSet.as_view({'post': 'register'}), name='auth-register'),
    path('auth/email-verification/', AuthViewSet.as_view({'post': 'email_verification'}), name='auth-email-verification'),
    path('auth/email-verification-confirm/', AuthViewSet.as_view({'post': 'email_verification_confirm'}), name='auth-email-verification-confirm'),
    path('auth/password-reset/', AuthViewSet.as_view({'post': 'password_reset'}), name='auth-password-reset'),
    path('auth/password-reset-confirm/', AuthViewSet.as_view({'post': 'password_reset_confirm'}), name='auth-password-reset-confirm'),
    path('auth/logout/', AuthViewSet.as_view({'post': 'logout'}), name='auth-logout'),
    path('auth/me/', AuthViewSet.as_view({'get': 'me'}), name='auth-me'),
    path('auth/setup-status/', AuthViewSet.as_view({'get': 'setup_status', 'post': 'setup_status'}), name='auth-setup-status'),

    # Manager employee directory & Dashboard / Reports
    path('employees/', EmployeeListView.as_view(), name='employee-list'),
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('reports/daily-summary/', DailySummaryReportView.as_view(), name='daily-summary-report'),
    path('reports/weekly-summary/', WeeklySummaryReportView.as_view(), name='weekly-summary-report'),

    # Viewset routes
    path('', include(router.urls)),
]
