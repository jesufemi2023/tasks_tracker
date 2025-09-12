# users/utils/email_utils.py

from django.conf import settings
from django.core.mail import send_mail
#import resend
import logging

logger = logging.getLogger(__name__)

#resend.api_key = settings.RESEND_API_KEY


def send_verification_email(user, token, frontend_url=None):
    frontend_url = frontend_url or settings.frontend_URL
    verification_link = f"{frontend_url}/users/verify-email/{token}/"

    subject = "Verify Your Email Address"
    message = f"Hi {user.email},\n\nPlease verify your email by clicking this link: {verification_link}"
    html_message = f"""
    <p>Hi {user.email},</p>
    <p>Please verify your email by clicking the link below:</p>
    <p><a href="{verification_link}">{verification_link}</a></p>
    """

    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        html_message=html_message,
    )


def send_password_reset_email(user, token, frontend_url=None):
    frontend_url =  frontend_url or settings.FRONTEND_URL
    reset_link = f"{frontend_url}/password-reset/confirm/{token}"

    subject = "Reset Your Password"
    message = f"Hi {user.email},\n\nClick the link below to reset your password:\n{reset_link}"
    html_message = f"""
    <p>Hi {user.email},</p>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <p><a href="{reset_link}">{reset_link}</a></p>
    <p>If you didn’t request this, you can ignore this email.</p>
    """

    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        html_message=html_message,
    )

