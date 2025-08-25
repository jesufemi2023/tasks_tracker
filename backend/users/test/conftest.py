# users/test/conftest.py
import pytest
from django.contrib.auth import get_user_model

User = get_user_model()

@pytest.fixture
def create_user():
    """
    Fixture to create a test user.
    Usage: user = create_user(email='...', password='...')
    """
    def _create_user(**kwargs):
        defaults = {
            "email": "testuser@example.com",
            "password": "defaultsecurepassword123"
        }
        defaults.update(kwargs)
        return User.objects.create_user(**defaults)
    return _create_user
