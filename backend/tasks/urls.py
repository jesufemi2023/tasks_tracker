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
    path("", TaskCreateView.as_view(), name="task-create"),
    path("list/", TaskListView.as_view(), name="task-list"),
    path("<uuid:pk>/", TaskDetailView.as_view(), name="task-detail"),
    path("complete/<uuid:pk>/", TaskCompleteView.as_view(), name="task-complete"),
    path("restore/<uuid:pk>/", TaskRestoreView.as_view(), name="task-restore"),
    path("delete/<uuid:pk>/", TaskPermanentDeleteView.as_view(), name="task-delete"),
    path("archive/<uuid:pk>/", TaskDeleteView.as_view(), name="task-archive"),
    path("update/<uuid:pk>/", TaskUpdateView.as_view(), name="task-update"),
]

