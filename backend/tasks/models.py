import uuid
from django.db import models
from django.utils import timezone
from users.models import User  # Adjust if needed

class Task(models.Model):
    """
    Represents a task created by a user.
    Each task has a title, optional description, due date, status, priority, and archive status.
    """

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
    ]

    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        help_text="Unique identifier for the task"
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='tasks',
        help_text="The user who owns this task"
    )

    title = models.CharField(
        max_length=255,
        help_text="Short title or name of the task"
    )

    description = models.TextField(
        blank=True,
        null=True,
        help_text="Optional detailed information about the task"
    )

    due_date = models.DateTimeField(
        blank=True,
        null=True,
        help_text="Optional due date/time for the task"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        help_text="Current status of the task"
    )

    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default='medium',
        help_text="Task priority level"
    )

    is_archived = models.BooleanField(
        default=False,
        help_text="Indicates if the task is archived (soft delete)"
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Timestamp when the task was created"
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        help_text="Timestamp when the task was last updated"
    )

    def __str__(self):
        return f"{self.title} ({self.status})"

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Task"
        verbose_name_plural = "Tasks"


from django.conf import settings
class TaskActivityLog(models.Model):
    """
    Logs every action taken on a task by a user, including timestamps and optional request metadata.
    This supports auditing and accountability.
    """
    ACTION_CHOICES = [
        ('created', 'Created'),
        ('updated', 'Updated'),
        ('completed', 'Completed'),
        ('deleted', 'Deleted'),
        ('reopened', 'Reopened'),
         ('archived', 'Archived'),
        ('restored', 'Restored'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey('tasks.Task', on_delete=models.CASCADE, related_name='activity_logs')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='task_actions')
    description = models.TextField(blank=True)
    timestamp = models.DateTimeField(default=timezone.now)

    # Optional request metadata for audit trail
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=256, null=True, blank=True)

    class Meta:
        ordering = ['-timestamp']
        verbose_name = 'Task Activity Log'
        verbose_name_plural = 'Task Activity Logs'

    def __str__(self):
        return f"{self.performed_by} {self.action} '{self.task.title}' on {self.timestamp.strftime('%Y-%m-%d %H:%M:%S')}"

