# users/admin.py
from django.contrib import admin
from .models import User,PasswordResetToken, UserActivityLog

admin.site.register(User)

from .models import EmailVerificationToken

@admin.register(EmailVerificationToken)
class EmailVerificationTokenAdmin(admin.ModelAdmin):
    list_display = ['user', 'token', 'is_used', 'expires_at', 'created_at']
    search_fields = ['user__email', 'token']
    list_filter = ['is_used', 'expires_at']

@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'token', 'is_used', 'created_at', 'expires_at')
    search_fields = ('user__email', 'token')
    list_filter = ('is_used', 'created_at', 'expires_at')
    readonly_fields = ('token', 'created_at', 'expires_at')

    def has_add_permission(self, request):
        # Prevent manual creation through admin (tokens should be created by logic)
        return False

@admin.register(UserActivityLog)
class UserActivityLogAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'action', 'performed_by', 'ip_address', 'timestamp')
    list_filter = ('action', 'timestamp', 'user')
    search_fields = ('user__email', 'performed_by__email', 'ip_address', 'user_agent')
    readonly_fields = ('user', 'action', 'performed_by', 'ip_address', 'user_agent', 'metadata', 'timestamp')
    ordering = ('-timestamp',)

    fieldsets = (
        (None, {
            'fields': ('user', 'performed_by', 'action', 'timestamp')
        }),
        ('Request Info', {
            'fields': ('ip_address', 'user_agent', 'metadata'),
            'classes': ('collapse',)
        }),
    )

    def has_add_permission(self, request):
        return False  # Log entries should be created only by the system

    def has_change_permission(self, request, obj=None):
        return False  # Prevent editing of logs

    def has_delete_permission(self, request, obj=None):
        return False  # Prevent deletion of logs
