from rest_framework import serializers
from .models import Task, TaskActivityLog


class TaskSerializer(serializers.ModelSerializer):
    """
    Serializer for Task model.
    Handles creating, updating, and viewing tasks.
    """
    user = serializers.ReadOnlyField(source="user.username")  # Show username of owner

    class Meta:
        model = Task
        fields = [
            "id",
            "user",
            "title",
            "description",
            "due_date",
            "status",
            "priority",
            "is_archived",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "user", "created_at", "updated_at"]


class TaskActivityLogSerializer(serializers.ModelSerializer):
    """
    Serializer for TaskActivityLog model.
    Useful for viewing the activity history of a task.
    """
    task_title = serializers.ReadOnlyField(source="task.title")
    performed_by = serializers.ReadOnlyField(source="performed_by.username")

    class Meta:
        model = TaskActivityLog
        fields = [
            "id",
            "task",
            "task_title",
            "action",
            "performed_by",
            "description",
            "timestamp",
            "ip_address",
            "user_agent",
        ]
        read_only_fields = ["id", "timestamp", "task_title", "performed_by"]
