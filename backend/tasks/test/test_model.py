import pytest
from django.utils import timezone
from tasks.models import Task, TaskActivityLog  # Adjust import if different
from users.models import User  # Adjust import if different
from datetime import timedelta
import uuid

@pytest.mark.django_db
class TestTaskModel:
    def test_create_task_with_minimal_fields(self):
        """Test creating a task with only required fields."""
        user = User.objects.create_user(email='test@example.com', password='securepass')
        task = Task.objects.create(user=user, title='Test Task')

        assert task.title == 'Test Task'
        assert task.status == 'pending'
        assert task.priority == 'medium'
        assert task.is_archived is False
        assert task.created_at is not None
        assert task.updated_at is not None

    def test_create_task_with_all_fields(self):
        """Test creating a task with all fields populated."""
        user = User.objects.create_user(email='test2@example.com', password='securepass')
        now = timezone.now()
        task = Task.objects.create(
            user=user,
            title='Full Task',
            description='Detailed description',
            due_date=now,
            status='in_progress',
            priority='high',
            is_archived=True,
        )

        assert task.description == 'Detailed description'
        assert task.due_date == now
        assert task.status == 'in_progress'
        assert task.priority == 'high'
        assert task.is_archived is True

    def test_str_representation(self):
        """Test string representation of task."""
        user = User.objects.create_user(email='strtest@example.com', password='securepass')
        task = Task.objects.create(user=user, title='My Task', status='completed')

        assert str(task) == 'My Task (completed)'

@pytest.mark.django_db
class TestTaskActivityLog:
    """
    Unit tests for the TaskActivityLog model to ensure correctness of activity logging.
    """

    def setup_method(self):
        """
        Create a test user and a task to use across all tests in this suite.
        """
        self.user = User.objects.create_user(email='tester@example.com', password='pass1234')
        self.task = Task.objects.create(title='Write Report', description='Annual report draft', user=self.user)

    def test_create_log(self):
        """
        Test that a TaskActivityLog can be created successfully for a task.
        """
        log = TaskActivityLog.objects.create(
            task=self.task,
            action='created',
            performed_by=self.user,
            description='Task was created.',
            ip_address='127.0.0.1',
            user_agent='Mozilla/5.0'
        )
        assert log.pk is not None
        assert log.task == self.task
        assert log.performed_by == self.user
        assert log.action == 'created'

    def test_multiple_logs_for_same_task(self):
        """
        Test that multiple logs can be recorded for the same task.
        """
        TaskActivityLog.objects.create(task=self.task, action='created', performed_by=self.user)
        TaskActivityLog.objects.create(task=self.task, action='updated', performed_by=self.user)
        TaskActivityLog.objects.create(task=self.task, action='completed', performed_by=self.user)

        assert TaskActivityLog.objects.filter(task=self.task).count() == 3

    def test_log_with_future_timestamp(self):
        """
        Test that a log entry with a future timestamp can be saved (though not recommended).
        """
        future_time = timezone.now() + timedelta(days=1)
        log = TaskActivityLog.objects.create(
            task=self.task,
            action='updated',
            performed_by=self.user,
            timestamp=future_time
        )
        assert log.timestamp.date() == future_time.date()

    def test_str_representation(self):
        """
        Test the string representation of a TaskActivityLog instance.
        """
        log = TaskActivityLog.objects.create(
            task=self.task,
            action='deleted',
            performed_by=self.user
        )
        expected = f"{self.user} deleted '{self.task.title}'"
        assert str(log).startswith(expected)


