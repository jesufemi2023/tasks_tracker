# users/utils.py or utils/logging_utils.py
from users.models import UserActivityLog  # Adjust if models are in another app
from django.utils.timezone import now



def get_client_ip(request):
    """Safely extract the real client IP address from request headers."""
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        ip = x_forwarded_for.split(",")[0].strip()
    else:
        ip = request.META.get("REMOTE_ADDR")
    return ip


def log_user_activity(request, user, action, metadata=None, performed_by=None):
    """
    Logs a user-related activity to the UserActivityLog model.

    Args:
        request (HttpRequest): The current HTTP request object.
        user (User): The user the activity concerns.
        action (str): One of the defined ACTION_CHOICES.
        metadata (dict, optional): Any extra info to store (e.g., email).
        performed_by (User, optional): Admin or system user if different from `user`.
    """
    ip = get_client_ip(request)
    user_agent = request.META.get("HTTP_USER_AGENT", "")

    UserActivityLog.objects.create(
        user=user,
        action=action,
        ip_address=ip,
        user_agent=user_agent,
        metadata=metadata or {},
        performed_by=performed_by,
        timestamp=now(),
    )
