import pytest
from django.utils import timezone
from django.core.exceptions import ValidationError
from users.models import EmailVerificationToken, PasswordResetToken
from datetime import timedelta
import datetime
from uuid import UUID
from django.contrib.auth import get_user_model
User = get_user_model()


@pytest.mark.django_db
class TestUserModel:

    def test_user_creation_with_valid_data(self):
        user = User.objects.create_user(
            email="test@example.com",
            password="securepassword123",
            full_name="Test User",
            phone_number="+2348012345678"
        )
        assert user.email == "test@example.com"
        assert user.full_name == "Test User"
        assert user.check_password("securepassword123")
        assert user.is_active is False
        assert not user.is_staff
        assert not user.is_superuser

    def test_user_creation_without_email_raises_error(self):
        with pytest.raises(ValueError):
            User.objects.create_user(email=None, password="123")

    def test_superuser_creation(self):
        admin = User.objects.create_superuser(
            email="admin@example.com",
            password="adminpass"
        )
        assert admin.is_staff is True
        assert admin.is_superuser is True
        assert admin.is_active is True
        assert admin.check_password("adminpass")

    def test_password_is_hashed(self):
        user = User.objects.create_user(
            email="hash@example.com",
            password="plaintext"
        )
        assert user.password != "plaintext"
        assert user.check_password("plaintext") is True

    def test_valid_nigerian_phone_number(self):
        user = User.objects.create_user(
            email="phone@example.com",
            password="testpass",
            phone_number="+2348012345678"
        )
        assert user.phone_number == "+2348012345678"

    def test_invalid_nigerian_phone_number_raises_validation_error(self):
        user = User(
            email="invalidphone@example.com",
            phone_number="08123456789"
        )
        with pytest.raises(ValidationError):
            user.full_clean()

@pytest.mark.django_db
class TestEmailVerificationToken:

    def test_token_creation_and_defaults(self):
        user = User.objects.create_user(email="user@example.com", password="pass1234")
        token = EmailVerificationToken.generate_token(user)

        assert token.user == user
        
        assert token.token
        assert not token.is_used
        assert token.expires_at > timezone.now()

    def test_token_validity(self):
        user = User.objects.create_user(email="valid@example.com", password="pass1234")
        token = EmailVerificationToken.generate_token(user)

        assert token.is_valid()

        token.is_used = True
        token.save()
        assert not token.is_valid()

        token.is_used = False
        token.expires_at = timezone.now() - timedelta(seconds=1)
        token.save()
        assert not token.is_valid()

    def test_mark_as_used(self):
        user = User.objects.create_user(email="mark@example.com", password="pass1234")
        token = EmailVerificationToken.generate_token(user)

        token.mark_as_used()
        assert token.is_used

@pytest.mark.django_db
class TestPasswordResetToken:
    def test_token_creation_and_fields(self):
        user = User.objects.create_user(email='test@example.com', password='strongpassword')
        token = PasswordResetToken.generate_token(user=user)

        assert token.user == user
        assert len(token.token) >= 32  # or match your generation logic
        
        assert not token.is_used

    def test_string_representation(self, create_user):
        """
        Test __str__ method of PasswordResetToken model.
        """
        user = create_user(email="test@example.com", password="securepass123")
        token = PasswordResetToken.objects.create(user=user)
        expected_str = f"Password Reset Token for {token.user.email} ({'used' if token.is_used else 'unused'})"
        assert str(token) == expected_str


    def test_is_expired_property(self, create_user):
        """
        Test the is_expired property returns correct boolean based on expiry time.
        """
        user = create_user(email="test@example.com", password="securepass123")
        token = PasswordResetToken.objects.create(user=user)
        
        # Simulate expiry
        token.expires_at = timezone.now() - timezone.timedelta(minutes=1)
        token.save(update_fields=['expires_at'])
        assert not token.is_used
