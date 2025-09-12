from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import Task, TaskActivityLog
from .serializers import TaskSerializer
from users.utils.logging_utils import log_user_activity  # global logging


# ✅ Helper for logging both user + task actions
def log_task_action(task, action, user, description, request):
    # Log in global user activity
    log_user_activity(
        request=request,
        user=request.user,
        action="CREATE_TASK",
        metadata={"description": f"Task '{task.title}' created."}
    )
    # Log in task-specific activity
    TaskActivityLog.objects.create(
        task=task,
        action=action,  # lowercase for DB consistency
        performed_by=user,
        description=description,
        ip_address=request.META.get("REMOTE_ADDR"),
        user_agent=request.META.get("HTTP_USER_AGENT"),
    )


# ✅ Create Task
class TaskCreateView(generics.CreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        task = serializer.save(user=self.request.user)
        log_task_action(
            task,
            "created",
            self.request.user,
            f"Task '{task.title}' created.",
            self.request,
        )


# ✅ List Tasks (exclude archived by default)
class TaskListView(generics.ListAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user, is_archived=False)


# ✅ Retrieve Task
class TaskDetailView(generics.RetrieveAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user)


# ✅ Update Task
class TaskUpdateView(generics.UpdateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user, is_archived=False)

    def perform_update(self, serializer):
        task = serializer.save()
        log_task_action(
            task,
            "updated",
            self.request.user,
            f"Task '{task.title}' updated.",
            self.request,
        )


# ✅ Soft Delete (archive)
class TaskDeleteView(generics.DestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user, is_archived=False)

    def perform_destroy(self, instance):
        instance.is_archived = True
        instance.save()
        log_task_action(
            instance,
            "archived",
            self.request.user,
            f"Task '{instance.title}' archived.",
            self.request,
        )
        return Response({
            "message": f"Task '{instance.title}' archived successfully."
        }, status=status.HTTP_200_OK)

# ✅ Permanent Delete
class TaskPermanentDeleteView(generics.DestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user, is_archived=True)

    def perform_destroy(self, instance):
        log_task_action(
            instance,
            "deleted",
            self.request.user,
            f"Task '{instance.title}' permanently deleted.",
            self.request,
        )
        instance.delete()
        return Response({
            "message": f"Task '{instance.title}' permanently deleted."
        }, status=status.HTTP_200_OK)


# ✅ Mark as Complete
class TaskCompleteView(generics.UpdateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user, is_archived=False)

    def update(self, request, *args, **kwargs):
        task = self.get_object()
        task.is_completed = True
        task.save()
        log_task_action(
            task,
            "completed",
            request.user,
            f"Task '{task.title}' marked as completed.",
            request,
        )
        serializer = self.get_serializer(task)
        return Response({
            "message": f"Task '{task.title}' marked as completed.",
            "task": serializer.data
        }, status=status.HTTP_200_OK)


# ✅ Restore Archived Task
class TaskRestoreView(generics.UpdateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user, is_archived=True)

    def update(self, request, *args, **kwargs):
        task = self.get_object()
        task.is_archived = False
        task.save()
        log_task_action(
            task,
            "restored",
            request.user,
            f"Task '{task.title}' restored.",
            request,
        )
        serializer = self.get_serializer(task)
        return Response({
            "message": f"Task '{task.title}' restored successfully.",
            "task": serializer.data
        }, status=status.HTTP_200_OK)
