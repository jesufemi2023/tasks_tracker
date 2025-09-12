import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Archive, 
  RotateCcw, 
  Trash2, 
  CheckCircle, 
  Calendar,
  Flag,
  User,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { taskService } from '@/api/taskService';
import { useTask } from '@/context/TaskContext';
import { Task } from '@/types/task';
import { toast } from '@/hooks/use-toast';

const TaskDetail: React.FC = () => {
  const navigate = useNavigate();
  const { uuid } = useParams<{ uuid: string }>();
  const { refreshTasks } = useTask();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [task, setTask] = useState<Task | null>(null);

  useEffect(() => {
    const fetchTask = async () => {
      if (!uuid) return;
      
      try {
        const fetchedTask = await taskService.getTask(uuid);
        setTask(fetchedTask);
      } catch (error) {
        console.error('Failed to fetch task:', error);
        toast({
          title: "Error",
          description: "Failed to load task. Please try again.",
          variant: "destructive",
        });
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [uuid, navigate]);

  const handleComplete = async () => {
    if (!uuid || !task) return;
    
    setActionLoading(true);
    try {
      await taskService.completeTask(uuid);
      toast({
        title: "Success",
        description: "Task marked as completed.",
      });
      await refreshTasks();
      setTask(prev => prev ? { ...prev, status: 'completed' } : null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to complete task.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!uuid) return;
    
    setActionLoading(true);
    try {
      await taskService.archiveTask(uuid);
      toast({
        title: "Success",
        description: "Task archived successfully.",
      });
      await refreshTasks();
      navigate('/dashboard');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to archive task.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!uuid) return;
    
    setActionLoading(true);
    try {
      await taskService.restoreTask(uuid);
      toast({
        title: "Success",
        description: "Task restored successfully.",
      });
      await refreshTasks();
      setTask(prev => prev ? { ...prev, is_archived: false } : null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to restore task.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!uuid) return;
    
    setActionLoading(true);
    try {
      await taskService.deleteTask(uuid);
      toast({
        title: "Success",
        description: "Task permanently deleted.",
      });
      await refreshTasks();
      navigate('/dashboard');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to delete task.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in_progress': return 'secondary';
      case 'pending': return 'outline';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <div className="container mx-auto px-6 py-8">
          <div className="max-w-4xl mx-auto">
            <Skeleton className="h-10 w-48 mb-4" />
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96 mb-8" />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card className="card-elevated border-0">
                  <CardHeader>
                    <Skeleton className="h-6 w-32" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              </div>
              
              <div className="space-y-6">
                <Card className="card-elevated border-0">
                  <CardHeader>
                    <Skeleton className="h-6 w-24" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <Card className="card-elevated border-0 p-8 text-center">
          <p className="text-muted-foreground">Task not found</p>
          <Link to="/dashboard">
            <Button className="mt-4">Return to Dashboard</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link to="/dashboard">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-3xl font-bold font-heading">{task.title}</h1>
              <div className="flex gap-2">
                <Badge variant={getPriorityColor(task.priority)}>
                  {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                </Badge>
                <Badge variant={getStatusColor(task.status)}>
                  {task.status.replace('_', ' ').charAt(0).toUpperCase() + task.status.replace('_', ' ').slice(1)}
                </Badge>
                {task.is_archived && (
                  <Badge variant="outline">Archived</Badge>
                )}
              </div>
            </div>
            <p className="text-muted-foreground">Task details and actions</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Task Details */}
              <Card className="card-elevated border-0">
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  {task.description ? (
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {task.description}
                    </p>
                  ) : (
                    <p className="text-muted-foreground italic">No description provided.</p>
                  )}
                </CardContent>
              </Card>

              {/* Task Metadata */}
              <Card className="card-elevated border-0">
                <CardHeader>
                  <CardTitle>Task Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Due Date</p>
                        <p className="text-sm text-muted-foreground">
                          {task.due_date 
                            ? new Date(task.due_date).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : 'No due date set'
                          }
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Flag className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Priority</p>
                        <p className="text-sm text-muted-foreground capitalize">{task.priority}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Created</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(task.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Last Updated</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(task.updated_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar Actions */}
            <div className="space-y-6">
              <Card className="card-elevated border-0">
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link to={`/tasks/edit/${task.id}`}>
                    <Button variant="outline" className="w-full justify-start">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Task
                    </Button>
                  </Link>

                  {task.status !== 'completed' && !task.is_archived && (
                    <Button 
                      onClick={handleComplete}
                      disabled={actionLoading}
                      className="w-full justify-start"
                    >
                      {actionLoading ? (
                        <LoadingSpinner size="small" className="mr-2" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Mark Complete
                    </Button>
                  )}

                  {task.is_archived ? (
                    <Button 
                      onClick={handleRestore}
                      disabled={actionLoading}
                      variant="outline"
                      className="w-full justify-start"
                    >
                      {actionLoading ? (
                        <LoadingSpinner size="small" className="mr-2" />
                      ) : (
                        <RotateCcw className="w-4 h-4 mr-2" />
                      )}
                      Restore Task
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleArchive}
                      disabled={actionLoading}
                      variant="outline"
                      className="w-full justify-start"
                    >
                      {actionLoading ? (
                        <LoadingSpinner size="small" className="mr-2" />
                      ) : (
                        <Archive className="w-4 h-4 mr-2" />
                      )}
                      Archive Task
                    </Button>
                  )}

                  {task.is_archived && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="destructive"
                          className="w-full justify-start"
                          disabled={actionLoading}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Permanently
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the task
                            and remove all associated data.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete Permanently
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </CardContent>
              </Card>

              <Card className="card-elevated border-0">
                <CardHeader>
                  <CardTitle>Task ID</CardTitle>
                </CardHeader>
                <CardContent>
                  <code className="text-xs bg-muted px-2 py-1 rounded font-mono break-all">
                    {task.id}
                  </code>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;