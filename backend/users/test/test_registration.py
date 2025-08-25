import pytest
from django.urls import reverse
from django.core import mail
from users.models import User, EmailVerificationToken, UserActivityLog
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient
from unittest.mock import patch

@pytest.mark.django_db
class TestUserRegistration:
    endpoint = reverse('users:register')  # update if your URL name is different

    def test_successful_registration(self, client):
        data = {
            "email": "testuser@example.com",
            "password": "StrongPassword123!",
            "password2": "StrongPassword123!",
            "first_name": "Test",
            "last_name": "User"
        }

        response = client.post(self.endpoint, data, format='json')
        assert response.status_code == 201
        assert User.objects.filter(email="testuser@example.com").exists()

        user = User.objects.get(email="testuser@example.com")

        # Check email verification token
        token_exists = EmailVerificationToken.objects.filter(user=user).exists()
        assert token_exists, "Verification token was not created."

        # Check email was sent
        assert len(mail.outbox) == 1
        assert "Verify Your Email" in mail.outbox[0].subject
        assert user.email in mail.outbox[0].to

        # Check activity log
        assert UserActivityLog.objects.filter(user=user, action='REGISTER').exists()

    def test_registration_with_existing_email(self, client):
        User.objects.create_user(email="dupe@example.com", password="Test123456!")

        data = {
            "email": "dupe@example.com",
            "password": "AnotherStrongPassword123!",
            "first_name": "Test",
            "last_name": "Dupe"
        }

        response = client.post(self.endpoint, data, format='json')
        assert response.status_code == 400
        assert "email" in response.data

    def test_weak_password_registration_fails(self, client):
        data = {
            "email": "weakpass@example.com",
            "password": "123", 
            "password2": "123", # obviously weak
            "first_name": "Weak",
            "last_name": "Pass"
        }

        response = client.post(self.endpoint, data, format='json')
        assert response.status_code == 400
        assert "password" in response.data


    def test_expired_email_verification_token(self, client, create_user):
        user = create_user(is_active=False)
        token = EmailVerificationToken.objects.create(
        user=user,
        expires_at=timezone.now() - timezone.timedelta(minutes=1)
        )

        token.expires_at = timezone.now() - timezone.timedelta(minutes=1)
        token.save()

        url = reverse("users:verify-email", kwargs={"token": token.token})
        response = client.get(url)

        assert response.status_code == 400
        assert b"expired" in response.content.lower()


    def test_concurrent_registration_same_email(self, client):
        data = {
            "email": "concurrent@example.com",
            "password": "strongpassword123",
            "full_name": "Concurrent User"
        }

        response1 = client.post(reverse("users:register"), data)
        response2 = client.post(reverse("users:register"), data)

        assert User.objects.filter(email=data["email"]).count() == 1
        assert (response1.status_code == 201 or response2.status_code == 201)
        assert (response1.status_code == 400 or response2.status_code == 400)

    
    def test_user_is_not_authenticated_after_registration(self, client):
        data = {
            "email": "authcheck@example.com",
            "password": "securePass123",
            "full_name": "Auth Check"
        }

        response = client.post(reverse("users:register"), data)
        assert response.status_code == 201
        assert not response.wsgi_request.user.is_authenticated

    
    def test_ip_address_logging(self, client):
        data = {
            "email": "iplog@example.com",
            "password": "securePass123",
            "full_name": "IP Logger"
        }
        client.defaults['REMOTE_ADDR'] = '192.168.1.1'
        client.post(reverse("users:register"), data)

        activity = UserActivityLog.objects.filter(user__email=data['email']).first()
        assert activity is not None
        assert activity.ip_address == '192.168.1.1'

    
    def test_user_agent_logging(self, client):
        client.defaults['HTTP_USER_AGENT'] = 'TestBrowser/1.0'
        data = {
            "email": "agentlog@example.com",
            "password": "securePass123",
            "full_name": "Agent Logger"
        }
        client.post(reverse("users:register"), data)

        activity = UserActivityLog.objects.filter(user__email=data['email']).first()
        assert activity is not None
        assert 'TestBrowser' in activity.user_agent

   
    def test_logger_called_on_registration(self, client, mocker):
        mock_log_info = mocker.patch("users.views.logger.info")
        mock_log_warn = mocker.patch("users.views.logger.warning")

        data = {
            "email": "logcheck@example.com",
            "password": "securePass123",
            "full_name": "Logger Tester"
        }
        client.post(reverse("users:register"), data)

        mock_log_info.assert_called()
        mock_log_warn.assert_not_called()

   
    def test_email_verification_token_uniqueness(self, client):
        data = {
            "email": "unique@example.com",
            "password": "securePass123",
            "full_name": "Token Unique"
        }
        client.post(reverse("users:register"), data)
        client.post(reverse("users:register"), data)  # try again

        tokens = EmailVerificationToken.objects.filter(user__email=data['email'])
        assert tokens.count() == 1

   
    def test_email_verification_token_auto_deleted(self, client):
        data = {
            "email": "autodelete@example.com",
            "password": "securePass123",
            "full_name": "Auto Delete"
        }
        response = client.post(reverse("users:register"), data)
        assert response.status_code == 201

        token_count = EmailVerificationToken.objects.filter(user__email=data['email']).count()
        assert token_count == 1
