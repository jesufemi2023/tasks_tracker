import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Edit, 
  Eye, 
  Archive, 
  RotateCcw, 
  CheckCircle, 
  Calendar,
  Flag,
  MoreHorizontal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Task } from '@/types/task';
import { taskService } from '@/api/taskService';
import { useTask } from '@/context/TaskContext';
import { toast } from '@/hooks/use-toast';

interface TaskCardProps {
  task: Task;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const { refreshTasks } = useTask();
  const [actionLoading, setActionLoading] = useState(false);

  const handleComplete = async () => {
    setActionLoading(true);
    try {
      await taskService.completeTask(task.id);
      toast({
        title: "Success",
        description: "Task marked as completed.",
      });
      await refreshTasks();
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
    setActionLoading(true);
    try {
      await taskService.archiveTask(task.id);
      toast({
        title: "Success",
        description: "Task archived successfully.",
      });
      await refreshTasks();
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
    setActionLoading(true);
    try {
      await taskService.restoreTask(task.id);
      toast({
        title: "Success",
        description: "Task restored successfully.",
      });
      await refreshTasks();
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';

  return (
    <Card className={`card-elevated border-0 hover:card-glow transition-all duration-300 ${isOverdue ? 'ring-1 ring-destructive/50' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-semibold line-clamp-2 flex-1 mr-2">
            {task.title}
          </CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to={`/tasks/${task.id}`} className="w-full">
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={`/tasks/edit/${task.id}`} className="w-full">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Link>
              </DropdownMenuItem>
              {task.status !== 'completed' && !task.is_archived && (
                <DropdownMenuItem onClick={handleComplete} disabled={actionLoading}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark Complete
                </DropdownMenuItem>
              )}
              {task.is_archived ? (
                <DropdownMenuItem onClick={handleRestore} disabled={actionLoading}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Restore
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={handleArchive} disabled={actionLoading}>
                  <Archive className="w-4 h-4 mr-2" />
                  Archive
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="flex gap-2 flex-wrap">
          <Badge variant={getPriorityColor(task.priority)}>
            <Flag className="w-3 h-3 mr-1" />
            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
          </Badge>
          <Badge variant={getStatusColor(task.status)}>
            {task.status.replace('_', ' ').charAt(0).toUpperCase() + task.status.replace('_', ' ').slice(1)}
          </Badge>
          {task.is_archived && (
            <Badge variant="outline">Archived</Badge>
          )}
          {isOverdue && (
            <Badge variant="destructive">Overdue</Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {task.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
            {task.description}
          </p>
        )}
        
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {task.due_date ? formatDate(task.due_date) : 'No due date'}
          </div>
          
          <div className="flex items-center gap-2">
            {actionLoading && <LoadingSpinner size="small" />}
            <Link to={`/tasks/${task.id}`}>
              <Button variant="ghost" size="sm">
                <Eye className="w-4 h-4 mr-1" />
                View
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};