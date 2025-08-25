import uuid
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.db import models
from django.utils import timezone
from datetime import timedelta
from django.conf import settings

# users/models.py (or logs/models.py if you separate logs)
from django.utils.timezone import now

class UserActivityLog(models.Model):
    ACTION_CHOICES = [
        ('REGISTER', 'User Registered'),
        ('LOGIN', 'User Logged In'),
        ('LOGOUT', 'User Logged Out'),
        ('VERIFY_EMAIL', 'Email Verified'),
        ('PASSWORD_RESET', 'Password Reset'),
        ('ACCOUNT_DEACTIVATED', 'Account Deactivated'),
        ('ACCOUNT_REACTIVATED', 'Account Reactivated'),
        ('ADMIN_UPDATE', 'Admin Updated User'),
        ('VERIFICATION_EMAIL_SENT', 'Verification Email Sent'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=30, choices=ACTION_CHOICES)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    metadata = models.JSONField(null=True, blank=True)
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        null=True, blank=True, 
        related_name='admin_actor',
        on_delete=models.SET_NULL
    )
    timestamp = models.DateTimeField(default=now)

    class Meta:
        ordering = ['-timestamp']
        verbose_name = 'User Activity Log'
        verbose_name_plural = 'User Activity Logs'

    def __str__(self):
        return f"{self.user} - {self.action} at {self.timestamp}"


# Custom manager for the User model
class CustomUserManager(BaseUserManager):
    # Method to create a regular user
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')  # Ensure email is provided
        email = self.normalize_email(email)  # Normalize the email address
        user = self.model(email=email, **extra_fields)  # Create user instance
        user.set_password(password)  # Hash and set the password
        user.save(using=self._db)  # Save user to the database
        return user

    # Method to create a superuser (admin)
    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)  # Superuser must be staff
        extra_fields.setdefault("is_superuser", True)  # Superuser privileges
        extra_fields.setdefault("is_active", True)  # Superuser is active
        return self.create_user(email, password, **extra_fields)  # Delegate to create_user

# Custom User model
class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)  # Unique user ID
    email = models.EmailField(unique=True)  # User's email (unique identifier)
    is_email_verified = models.BooleanField(default=False)  
    password = models.CharField(max_length=128)  # Password (hashed by Django)
    full_name = models.CharField(max_length=150, blank=True)  # Optional full name
    phone_number = models.CharField(max_length=20, blank=True, null=True)  # Optional phone number
    avatar = models.URLField(blank=True, null=True)  # Optional avatar URL
    is_active = models.BooleanField(default=False)  # User activation status
    is_staff = models.BooleanField(default=False)  # Staff status
    is_superuser = models.BooleanField(default=False)  # Superuser status
    created_at = models.DateTimeField(default=timezone.now)  # Account creation timestamp
    updated_at = models.DateTimeField(auto_now=True)  # Last update timestamp

    objects = CustomUserManager()  # Assign custom manager

    USERNAME_FIELD = 'email'  # Use email for authentication
    REQUIRED_FIELDS = []  # No additional required fields

    def __str__(self):
        return self.email  # String representation
    
class EmailVerificationToken(models.Model):
    """
    Stores email verification tokens to confirm a user's email address.
    Only one active token is allowed per user at a time.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='email_verification_tokens')
    token = models.CharField(max_length=128, unique=True)
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['token']),
            models.Index(fields=['user', 'is_used', 'expires_at']),
        ]

    def __str__(self):
        return f"Email Verification Token for {self.user.email} ({'used' if self.is_used else 'unused'})"

    def is_valid(self):
        """Returns True if the token is not used and has not expired."""
        return not self.is_used and timezone.now() < self.expires_at

    def mark_as_used(self):
        """Marks the token as used to prevent reuse."""
        self.is_used = True
        self.save(update_fields=['is_used'])

    @staticmethod
    def generate_token(user, ip_address=None, user_agent=None):
        """
        Deletes any previous active tokens and generates a new secure email verification token.
        """
        # Clear any valid and unused tokens
        EmailVerificationToken.objects.filter(
            user=user,
            is_used=False,
            expires_at__gt=timezone.now()
        ).delete()

        token = secrets.token_urlsafe(32)
        expires_at = timezone.now() + timedelta(hours=24)  # 24-hour validity

        return EmailVerificationToken.objects.create(
            user=user,
            token=token,
            expires_at=expires_at,
            ip_address=ip_address,
            user_agent=user_agent,
        )

import secrets
from django.contrib.auth import get_user_model
User = get_user_model()

def generate_token():
    """
    Generates a secure, URL-safe token for password reset.
    """
    return secrets.token_urlsafe(32)

def default_expiry():
    """
    Returns a datetime object set 1 hour from now.
    This defines the expiry duration of a reset token.
    """
    return timezone.now() + timedelta(hours=1)

class PasswordResetToken(models.Model):
    """
    Stores password reset tokens for secure password recovery.
    Only one active token is allowed per user at a time.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='password_reset_tokens')
    token = models.CharField(max_length=128, unique=True)
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField(default=default_expiry) 
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['token']),
            models.Index(fields=['user', 'is_used', 'expires_at']),
        ]

    def __str__(self):
        return f"Password Reset Token for {self.user.email} ({'used' if self.is_used else 'unused'})"

    def is_valid(self):
        """Returns True if the token has not expired and has not been used."""
        return not self.is_used and timezone.now() < self.expires_at

    def mark_as_used(self):
        """Marks the token as used and saves it."""
        self.is_used = True
        self.save(update_fields=['is_used'])

    @staticmethod
    def generate_token(user, ip_address=None, user_agent=None):
        """
        Deletes any previous active tokens and generates a new secure password reset token.
        """
        # Clear any previous valid, unused tokens
        PasswordResetToken.objects.filter(
            user=user,
            is_used=False,
            expires_at__gt=timezone.now()
        ).delete()

        # Generate secure token
        token = secrets.token_urlsafe(32)
        expires_at = timezone.now() + timedelta(hours=1)

        return PasswordResetToken.objects.create(
            user=user,
            token=token,
            expires_at=expires_at,
            ip_address=ip_address,
            user_agent=user_agent,
        )

class BlacklistedAccessToken(models.Model):
    jti = models.CharField(max_length=255, unique=True)  # unique ID inside the token
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.jti





    

    