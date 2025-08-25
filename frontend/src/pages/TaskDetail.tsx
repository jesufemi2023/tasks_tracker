import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TaskDetailView } from '@/components/tasks/TaskDetailView';
import { TaskForm } from '@/components/tasks/TaskForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Edit } from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
import { useToast } from '@/hooks/use-toast';

const TaskDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { updateTask, deleteTask, completeTask, archiveTask, restoreTask } = useTaskStore();
  const { toast } = useToast();

  useEffect(() => {
    const fetchTask = async () => {
      if (!id) return;
      
      setIsLoading(true);
      try {
        // In a real app, you'd have a fetchTaskById function
        // For now, we'll simulate it or use the existing tasks
        const response = await fetch(`/api/tasks/${id}/`);
        if (response.ok) {
          const taskData = await response.json();
          setTask(taskData);
        } else {
          throw new Error('Task not found');
        }
      } catch (error) {
        console.error('Failed to fetch task:', error);
        toast({
          title: "Error",
          description: "Failed to load task details",
          variant: "destructive",
        });
        navigate('/tasks');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTask();
  }, [id, navigate, toast]);

  const handleUpdate = async (updatedTask: any) => {
    if (!task?.id) return;
    
    try {
      await updateTask(task.id, updatedTask);
      setTask({ ...task, ...updatedTask });
      setIsEditing(false);
      toast({
        title: "Task Updated",
        description: "Task has been successfully updated.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!task?.id) return;
    
    try {
      await deleteTask(task.id);
      toast({
        title: "Task Deleted",
        description: "Task has been successfully deleted.",
      });
      navigate('/tasks');
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleComplete = async () => {
    if (!task?.id) return;
    
    try {
      await completeTask(task.id);
      setTask({ ...task, status: 'completed', completed_at: new Date().toISOString() });
      toast({
        title: "Task Completed",
        description: "Great job! Task marked as completed.",
      });
    } catch (error) {
      toast({
        title: "Action Failed",
        description: "Failed to complete task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleArchive = async () => {
    if (!task?.id) return;
    
    try {
      await archiveTask(task.id);
      setTask({ ...task, status: 'archived', archived_at: new Date().toISOString() });
      toast({
        title: "Task Archived",
        description: "Task has been archived.",
      });
    } catch (error) {
      toast({
        title: "Action Failed",
        description: "Failed to archive task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRestore = async () => {
    if (!task?.id) return;
    
    try {
      await restoreTask(task.id);
      setTask({ ...task, status: 'pending', archived_at: null });
      toast({
        title: "Task Restored",
        description: "Task has been restored.",
      });
    } catch (error) {
      toast({
        title: "Action Failed",
        description: "Failed to restore task. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/tasks')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Tasks
            </Button>
          </div>
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!task) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/tasks')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Tasks
            </Button>
          </div>
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-foreground mb-2">Task Not Found</h2>
            <p className="text-muted-foreground">The task you're looking for doesn't exist or has been deleted.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/tasks')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Tasks
            </Button>
          </div>
          
          {!isEditing && task.status !== 'archived' && (
            <Button onClick={() => setIsEditing(true)} className="flex items-center gap-2">
              <Edit className="w-4 h-4" />
              Edit Task
            </Button>
          )}
        </div>

        {/* Content */}
        {isEditing ? (
          <TaskForm
            task={task}
            onSubmit={handleUpdate}
            onCancel={() => setIsEditing(false)}
            isEditing={true}
          />
        ) : (
          <TaskDetailView
            task={task}
            onComplete={handleComplete}
            onArchive={handleArchive}
            onRestore={handleRestore}
            onDelete={handleDelete}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default TaskDetail;