import logging
import traceback
from django.db import transaction
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from users.utils.logging_utils import log_user_activity
from users.utils.email import send_verification_email, send_password_reset_email
from .models import EmailVerificationToken, PasswordResetToken
from django.utils import timezone
from django.contrib.auth import get_user_model
from django.conf import settings

# Initialize logger
logger = logging.getLogger(__name__)

User = get_user_model()

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'full_name', 'phone_number', 'avatar', 'is_email_verified', 'created_at', 'updated_at']
        read_only_fields = fields


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=False, min_length=8
    )

    class Meta:
        model = User
        fields = ['email', 'full_name', 'phone_number', 'avatar', 'password']
        extra_kwargs = {
            'email': {'required': False},
            'full_name': {'required': False},
            'phone_number': {'required': False},
            'avatar': {'required': False},
        }

    def validate_email(self, value):
        """Ensure email is unique except for the current user."""
        user = self.context['request'].user
        if value and User.objects.exclude(pk=user.pk).filter(email=value).exists():
            raise serializers.ValidationError("This email is already taken.")
        return value

    def update(self, instance, validated_data):
        """Handle password hashing & normal field updates."""
        if 'password' in validated_data:
            instance.set_password(validated_data.pop('password'))
        return super().update(instance, validated_data)

class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError("No user found with this email.")
        return value

    def save(self, request):
        email = self.validated_data['email']
        user = User.objects.get(email=email)

        try:
            # Generate secure token
            token_obj = PasswordResetToken.generate_token(
                user=user,
                ip_address=request.META.get('REMOTE_ADDR', '0.0.0.0'),
                user_agent=request.META.get('HTTP_USER_AGENT', 'unknown')
            )

            # Send reset email
            send_password_reset_email(user, token_obj.token)
            return token_obj

        except Exception as e:
            # Log error for debugging
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"Password reset error: {e}", exc_info=True)
            raise serializers.ValidationError("Could not process password reset request.")



class PasswordResetConfirmSerializer(serializers.Serializer):
    
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)
    def validate(self, data):
        
            try:
                token_obj = PasswordResetToken.objects.get(token=data['token'])
            except PasswordResetToken.DoesNotExist:
                raise serializers.ValidationError("Invalid token.")

            if not token_obj.is_valid():
                raise serializers.ValidationError("This token is expired or has already been used.")

            data['user'] = token_obj.user
            data['token_obj'] = token_obj
            return data

    def save(self):
        user = self.validated_data['user']
        new_password = self.validated_data['new_password']
        token_obj = self.validated_data['token_obj']

        user.set_password(new_password)
        user.save()

        token_obj.mark_as_used()


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Handles user registration including:
    - Email uniqueness check
    - Password confirmation
    - Secure user creation
    - Verification token generation
    - Triggering verification email
    """

    password = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )
    password2 = serializers.CharField(
        write_only=True,
        required=True,
        label="Confirm Password",
        style={'input_type': 'password'}
    )

    full_name = serializers.CharField(required=True, max_length=225)

    class Meta:
        model = User
        fields = ['id', 'email', 'password', 'password2', 'full_name'] 
        extra_kwargs = {
            'password': {'write_only': True},
            'password2': {'write_only': True},
        }

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            logger.warning(f"Attempt to register with existing email: {value}")
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            logger.warning("Password mismatch during registration.")
            raise serializers.ValidationError({"password": "Passwords do not match."})

        try:
            validate_password(attrs['password'])
        except Exception as e:
            logger.warning(f"Password validation error: {e}")
            raise serializers.ValidationError({"password": str(e)})

        return attrs
    

    def create(self, validated_data):
        password = validated_data.pop('password') 
        validated_data.pop('password2', None)  # Remove password2 as it's not needed beyond validation
        request = self.context.get("request")
        
        ip_address = request.META.get('REMOTE_ADDR') if request else 'Unknown IP'
        user_agent = request.META.get('HTTP_USER_AGENT') if request else 'Unknown Agent'

        try:
            with transaction.atomic():
                # Create user
                user = User.objects.create_user(password=password, **validated_data)
                logger.info(f"User created: {user.email} from IP {ip_address}")

                # Invalidate previous unused tokens
                EmailVerificationToken.objects.filter(user=user, is_used=False).delete()
                logger.debug(f"Cleared previous unused tokens for {user.email}")

                # Log user activity
                log_user_activity(request=request, user=user, action="REGISTER")

                # Generate verification token
                token_obj = EmailVerificationToken.generate_token(
                    user=user,
                    ip_address=ip_address,
                    user_agent=user_agent
                )
                logger.debug(f"Generated verification token for {user.email}: {token_obj.token}")

                # Get ngrok public URL (set in settings or env var)
                backend_url = getattr(settings, "backend_URL", "http://localhost:3000")

                # Send verification email
                send_verification_email(user, token_obj.token, backend_url)
                logger.info(f"Sent verification email to {user.email}")

                return user

        except Exception as e:
            # Log full stack trace
            logger.error(
                f"Registration failed for {validated_data.get('email')} from IP {ip_address}: {e}\n{traceback.format_exc()}"
            )
            # Expose actual error message in response (instead of generic)
            raise serializers.ValidationError({
                "detail": f"Registration failed: {str(e)}"
            })


class EmailVerificationSerializer(serializers.Serializer):
    token = serializers.CharField()

    def validate_token(self, value):
        """
        Validate that the token exists, is not expired, and not already used.
        """
        try:
            token_obj = EmailVerificationToken.objects.select_related("user").get(token=value)
        except EmailVerificationToken.DoesNotExist:
            raise serializers.ValidationError("Invalid verification token.")

        if token_obj.is_used:
            raise serializers.ValidationError("This token has already been used.")

        if token_obj.expires_at < timezone.now():
            raise serializers.ValidationError("This token has expired.")

        # ✅ Instead of returning raw string, return the actual token object
        return token_obj

    def save(self, **kwargs):
        """
        Mark token as used and update the user's email verification status.
        """
        request = self.context.get("request")
        token_obj = self.validated_data["token"]  # This is now the object, not a string
        user = token_obj.user

        # Mark token as used
        token_obj.is_used = True
        token_obj.save(update_fields=["is_used"])

        # Update user
        user.is_active = True
        user.is_email_verified = True
        user.save(update_fields=["is_active", "is_email_verified"])

        # Log activity
        log_user_activity(request=request, user=user, action="EMAIL_VERIFIED")
        logger.info(f"✅ User {user.email} verified email successfully.")

        return user

class ResendVerificationSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        try:
            user = User.objects.get(email=value)
        except User.DoesNotExist:
            raise serializers.ValidationError("No account with this email.")

        if user.is_email_verified:
            raise serializers.ValidationError("This email is already verified.")
        return value

    def save(self, **kwargs):
        request = self.context.get("request")
        email = self.validated_data["email"]
        user = User.objects.get(email=email)

        # Delete previous unused tokens
        EmailVerificationToken.objects.filter(
            user=user,
            is_used=False,
            expires_at__gt=timezone.now()
        ).delete()

        # Generate new token
        token = EmailVerificationToken.generate_token(
            user=user,
            ip_address=request.META.get("REMOTE_ADDR"),
            user_agent=request.META.get("HTTP_USER_AGENT")
        )

        # Log activity
        log_user_activity(
            request=request,
            user=user,
            action="RESEND_VERIFICATION_EMAIL"
        )

        # Use backend URL from settings or env
        backend_url = getattr(settings, "backend_URL", "http://localhost:3000")

        # Send email with ngrok/Lovable link
        send_verification_email(user, token.token, backend_url)

        return user, token

# users/serializers/auth_serializers.py
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken,TokenError

class CustomLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    access = serializers.CharField(read_only=True)
    refresh = serializers.CharField(read_only=True)
    message = serializers.CharField(read_only=True)

    def validate(self, attrs):
        request = self.context.get("request")
        email = attrs.get("email")
        password = attrs.get("password")

        # Authenticate using custom backend
        user = authenticate(request=request, email=email, password=password)

        if not user:
            raise AuthenticationFailed("Invalid credentials.")

        if not user.is_active:
            raise AuthenticationFailed("Account is inactive.")

        if not user.is_email_verified:
            raise AuthenticationFailed("Please verify your email before logging in.")

        # Log login activity
        log_user_activity(
            request=request,
            user=user,
            action="LOGIN",
        )

        refresh = RefreshToken.for_user(user)

        return {
            "email": user.email,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "message": "Login successful.",
            "user_info": {"id": user.id, 
                          "full_name": user.full_name, 
                          "email": user.email,
                          "is_email_verified": user.is_email_verified,
                          "avatar": user.avatar,
                          "phone_number": user.phone_number,

                           },
        }

# users/serializers/logout_serializer.py
from .models import BlacklistedAccessToken
from rest_framework_simplejwt.tokens import AccessToken

class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()
    access = serializers.CharField(required=False)  # optional

    default_error_messages = {
        'bad_token': 'Token is invalid or expired'
    }

    def validate(self, attrs):
        self.refresh_token = attrs.get("refresh")
        self.access_token = attrs.get("access")
        return attrs

    def save(self, **kwargs):
        # Blacklist Refresh Token
        try:
            RefreshToken(self.refresh_token).blacklist()
        except TokenError:
            self.fail("bad_token")

        # Blacklist Access Token (custom table)
        if self.access_token:
            try:
                token = AccessToken(self.access_token)
                BlacklistedAccessToken.objects.get_or_create(jti=token["jti"])
            except Exception:
                self.fail("bad_token")


