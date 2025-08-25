from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken
from .models import BlacklistedAccessToken

class SafeJWTAuthentication(JWTAuthentication):
    def get_validated_token(self, raw_token):
        token = super().get_validated_token(raw_token)

        jti = token.get("jti")  # token unique ID
        if BlacklistedAccessToken.objects.filter(jti=jti).exists():
            raise InvalidToken("This access token has been blacklisted.")

        return token
