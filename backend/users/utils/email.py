# users/utils/email_utils.py

from django.conf import settings
from django.core.mail import send_mail

def send_verification_email(user, token):
    """
    Sends a verification email to the user with a unique token link.
    """
    base_url = getattr(settings, "FRONTEND_BASE_URL", "http://localhost:3000")
    verification_link = f"{base_url}/verify-email/?token={token}"

    subject = "Verify Your Email - Task Tracker Pro"
    message = f"""
Hi {user.email},

Thank you for registering on Task Tracker Pro.

To activate your account, please verify your email by clicking the link below:

{verification_link}

If you did not request this, please ignore this email.

Best regards,  
Task Tracker Pro Team
    """

    send_mail(
        subject=subject.strip(),
        message=message.strip(),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )

# users/utils/email_utils.py

from django.core.mail import send_mail
from django.conf import settings

def send_password_reset_email(user, token):
    base_url = getattr(settings, "FRONTEND_BASE_URL", "http://localhost:3000")
    reset_link = f"{base_url}/reset-password/?token={token}&email={user.email}"

    subject = "Reset Your Password - Task Tracker Pro"
    message = f"""
Hi {user.email},

We received a request to reset your password.

Click the link below to set a new password:
{reset_link}

If you didn’t request this, just ignore this message.

Thanks,
Task Tracker Pro
"""

    send_mail(
        subject.strip(),
        message.strip(),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )

