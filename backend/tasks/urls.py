from django.urls import path
from .views import (
    TaskCreateView,
    TaskDeleteView,
    TaskDetailView,
    TaskCompleteView,
    TaskRestoreView,
    TaskPermanentDeleteView,
    TaskListView,
    TaskUpdateView
)

app_name = "tasks"

urlpatterns = [
    path("create/", TaskCreateView.as_view(), name="task-create"),
    path("", TaskListView.as_view(), name="task-list"),
    path("<uuid:pk>/", TaskDetailView.as_view(), name="task-detail"),
    path("<uuid:pk>/complete/", TaskCompleteView.as_view(), name="task-complete"),
    path("<uuid:pk>/restore/", TaskRestoreView.as_view(), name="task-restore"),
    path("<uuid:pk>/delete/", TaskPermanentDeleteView.as_view(), name="task-delete"),
    path("<uuid:pk>/archive/", TaskDeleteView.as_view(), name="task-archive"),
    path("<uuid:pk>/update/", TaskUpdateView.as_view(), name="task-update"),
]

