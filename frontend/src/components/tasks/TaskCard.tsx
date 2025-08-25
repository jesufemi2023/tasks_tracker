import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  Archive, 
  RotateCcw,
  Clock,
  AlertTriangle,
  Flag,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

import { Task } from '@/store/taskStore';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  onComplete: (id: number) => void;
  onArchive: (id: number) => void;
  onRestore: (id: number) => void;
}

const priorityConfig = {
  low: { color: 'success', icon: Flag, label: 'Low' },
  medium: { color: 'warning', icon: AlertTriangle, label: 'Medium' },
  high: { color: 'destructive', icon: Flag, label: 'High' },
} as const;

const statusConfig = {
  pending: { color: 'secondary', label: 'Pending' },
  in_progress: { color: 'primary', label: 'In Progress' },
  completed: { color: 'success', label: 'Completed' },
  archived: { color: 'muted', label: 'Archived' },
} as const;

export const TaskCard = ({ 
  task, 
  onEdit, 
  onDelete, 
  onComplete, 
  onArchive, 
  onRestore 
}: TaskCardProps) => {
  const navigate = useNavigate();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const priorityInfo = priorityConfig[task.priority];
  const statusInfo = statusConfig[task.status];
  const PriorityIcon = priorityInfo.icon;

  const isCompleted = task.status === 'completed';
  const isArchived = task.status === 'archived';

  return (
    <div className="glass-card p-6 rounded-xl hover-lift hover-glow transition-smooth">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className={`text-lg font-semibold mb-2 ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
            {task.title}
          </h3>
          <p className={`text-sm ${isCompleted ? 'text-muted-foreground' : 'text-muted-foreground'} line-clamp-2`}>
            {task.description}
          </p>
        </div>

        {/* Actions Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="hover-lift">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="glass-card">
            <DropdownMenuItem onClick={() => navigate(`/tasks/${task.id}`)} className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              View Details
            </DropdownMenuItem>
            
            {!isArchived && (
              <>
                <DropdownMenuItem onClick={() => onEdit(task)} className="flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  Edit
                </DropdownMenuItem>
                
                {!isCompleted && (
                  <DropdownMenuItem onClick={() => onComplete(task.id)} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Mark Complete
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuItem onClick={() => onArchive(task.id)} className="flex items-center gap-2">
                  <Archive className="w-4 h-4" />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            
            {isArchived && (
              <>
                <DropdownMenuItem onClick={() => onRestore(task.id)} className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" />
                  Restore
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem 
                  onSelect={(e) => e.preventDefault()}
                  className="flex items-center gap-2 text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent className="glass-card">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Task</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{task.title}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={() => onDelete(task.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Badges and Meta */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant={statusInfo.color as any} className="text-xs">
            {statusInfo.label}
          </Badge>
          
          <Badge variant={priorityInfo.color as any} className="text-xs flex items-center gap-1">
            <PriorityIcon className="w-3 h-3" />
            {priorityInfo.label}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          {format(new Date(task.created_at), 'MMM dd')}
        </div>
      </div>

      {/* Due Date */}
      {task.due_date && (
        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            Due: {format(new Date(task.due_date), 'MMM dd, yyyy')}
          </div>
        </div>
      )}
    </div>
  );
};