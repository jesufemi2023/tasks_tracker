# config/settings/development.py
from .base import *

DEBUG = True
ALLOWED_HOSTS = ['*']

# settings.py

CORS_ALLOW_ALL_ORIGINS = False

CORS_ALLOWED_ORIGINS = [
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "https://9580b6e79ba9.ngrok-free.app",  # your ngrok domain
]

CSRF_TRUSTED_ORIGINS = [
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "https://9580b6e79ba9.ngrok-free.app",
]

# Email Backend for Development
# Email Backend for Development (Gmail SMTP)
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = "smtp.gmail.com"
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = os.getenv("EMAIL_HOST_USER")  # your Gmail
EMAIL_HOST_PASSWORD = os.getenv("EMAIL_HOST_PASSWORD")  # your App Password
DEFAULT_FROM_EMAIL = EMAIL_HOST_USER

#RESEND_API_KEY = os.getenv("RESEND_API_KEY")


# Public frontend URL for email verification links
# Update this whenever you restart ngrok
BACKEND_URL = "https://9580b6e79ba9.ngrok-free.app"
FRONTEND_URL = "http://localhost:8080"

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv("DB_NAME"),
        'USER': os.getenv("DB_USER"),
        'PASSWORD': os.getenv("DB_PASSWORD"),
        'HOST': os.getenv("DB_HOST"),
        'PORT': os.getenv("DB_PORT"),
    }
}


from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
    'AUTH_HEADER_TYPES': ('Bearer',),
}

