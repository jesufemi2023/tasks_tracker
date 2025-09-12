from django.urls import path
from users.views import UserProfileView,UserProfileUpdateView, PasswordResetRequestView,PasswordResetConfirmView, RegisterUserAPIView, VerifyEmailAPIView, ResendVerificationView, LogoutView, LoginAPIView
from rest_framework_simplejwt.views import TokenRefreshView


app_name = "users"


urlpatterns = [
    path('register/', RegisterUserAPIView.as_view(), name='register'),
    path('verify-email/<str:token>/', VerifyEmailAPIView.as_view(), name='verify-email'),
    path("resend-verification/", ResendVerificationView.as_view(), name="resend-verification"),
    path('login/', LoginAPIView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
   
    path('password-reset/', PasswordResetRequestView.as_view(), name='password_reset_request'),
    path('password-reset/confirm/', PasswordResetConfirmView.as_view(), name='password_reset_confirm'),
   
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('profile-update/', UserProfileUpdateView.as_view(), name='profile-update'),
]
    
   



