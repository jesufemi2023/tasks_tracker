import logging
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from users.serializers import UserProfileSerializer,UserProfileUpdateSerializer, PasswordResetRequestSerializer,PasswordResetConfirmSerializer, LogoutSerializer, CustomLoginSerializer, UserRegistrationSerializer, EmailVerificationSerializer, ResendVerificationSerializer
from users.utils.logging_utils import log_user_activity
from rest_framework import status,generics,permissions
from rest_framework.permissions import AllowAny
from users.utils.email import send_verification_email  # ✅ Import the missing function

logger = logging.getLogger(__name__)


from users.models import User
from django.conf import settings
from django.shortcuts import redirect

class UserProfileView(generics.RetrieveAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

class UserProfileUpdateView(generics.UpdateAPIView):
    serializer_class = UserProfileUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]  # ✅ Add JSON support

    def get_object(self):
        """Return the current authenticated user."""
        return self.request.user

class PasswordResetRequestView(generics.GenericAPIView):
    serializer_class = PasswordResetRequestSerializer
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        token_obj = serializer.save(request)

        log_user_activity(
            request=request,
            user=token_obj.user,
            action="PASSWORD_RESET_REQUEST",
            metadata={"email": token_obj.user.email},
        )

        return Response(
            {"message": "Password reset email sent."},
            status=status.HTTP_200_OK
        )

class PasswordResetConfirmView(generics.GenericAPIView):
    serializer_class = PasswordResetConfirmSerializer
    permission_classes = [AllowAny]  # Allow anyone to reset password

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']   # ✅ grab the user from serializer
            serializer.save()

            log_user_activity(
                request=request,
                user=user,
                action="PASSWORD_RESET_COMPLETE",
                metadata={"token": request.data.get("token")},  # ✅ log token instead of email
            )

            return Response(
                {"message": "Password has been reset successfully."},
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class RegisterUserAPIView(APIView):
    """
    Handles user registration.
    """
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        serializer = UserRegistrationSerializer(data=request.data, context={"request": request})

        if serializer.is_valid():
            user = serializer.save()
            logger.info(f"User registered successfully: {user.email}")
            return Response({
                "user": UserRegistrationSerializer(user).data,
                "message": "User registered successfully. Please check your email to verify your account."
            }, status=status.HTTP_201_CREATED)

        logger.warning(f"User registration failed. Errors: {serializer.errors}")
        log_user_activity(
            request=request,
            user=None,
            action='REGISTER',
            metadata={"errors": serializer.errors},
        )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class VerifyEmailAPIView(APIView):
    """
    Endpoint to verify user's email using token sent to them.
    """
    permission_classes = [AllowAny]

    def get(self, request, token, *args, **kwargs):
        serializer = EmailVerificationSerializer(data={"token": token}, context={"request": request})
        if serializer.is_valid():
            serializer.save()
            # Redirect to frontend success page
            frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:3000")
            success_url = f"{frontend_url}/verify-email-success"
            return redirect(success_url)
        
        # If invalid token, redirect to frontend error page
        logger.warning(f"❌ Email verification failed: {serializer.errors}")
        frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:3000")
        error_url = f"{frontend_url}/verify-email-failed"
        return redirect(error_url)

# users/views.py
class ResendVerificationView(APIView):
    """
    Resend email verification token to a user's email.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResendVerificationSerializer(
            data=request.data,
            context={"request": request}
        )
        if serializer.is_valid():
            user, token = serializer.save()

            # Pull frontend URL from settings
           # frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:3000")

            # Send the email with proper link
            #send_verification_email(user, token.token)

            return Response(
                {"message": "Verification email resent successfully."},
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginAPIView(APIView):
    """
    Handles user login with JWT and security enhancements.
    """
    
    permission_classes = [AllowAny]
    def post(self, request):
        serializer = CustomLoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """
    POST /users/logout/
    Blacklist refresh + access tokens
    """

    def post(self, request, *args, **kwargs):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)




