import { useState, useEffect } from 'react';
import { Plus, BarChart3 } from 'lucide-react';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { TaskCard } from '@/components/tasks/TaskCard';
import { TaskForm } from '@/components/tasks/TaskForm';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { useToast } from '@/hooks/use-toast';
import { useTaskStore, Task } from '@/store/taskStore';

const Dashboard = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const { 
    tasks, 
    isLoading, 
    error, 
    fetchTasks, 
    createTask, 
    updateTask, 
    deleteTask, 
    completeTask, 
    archiveTask, 
    restoreTask,
    setError
  } = useTaskStore();

  const { toast } = useToast();

  // Fetch tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Show error toast when error occurs
  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
      setError(null);
    }
  }, [error, toast, setError]);

  // Filter and sort tasks
  const filteredAndSortedTasks = tasks
    .filter(task => {
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      return true;
    })
    .sort((a, b) => {
      const aValue = a[sortBy as keyof Task];
      const bValue = b[sortBy as keyof Task];
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

  // Task statistics
  const taskStats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    archived: tasks.filter(t => t.status === 'archived').length,
  };

  const handleCreateTask = async (data: any) => {
    await createTask(data);
    toast({
      title: 'Task created!',
      description: 'Your new task has been added successfully.',
    });
  };

  const handleUpdateTask = async (data: any) => {
    if (!editingTask) return;
    await updateTask(editingTask.id, data);
    toast({
      title: 'Task updated!',
      description: 'Your task has been updated successfully.',
    });
    setEditingTask(null);
  };

  const handleDeleteTask = async (id: number) => {
    await deleteTask(id);
    toast({
      title: 'Task deleted',
      description: 'The task has been removed.',
    });
  };

  const handleCompleteTask = async (id: number) => {
    await completeTask(id);
    toast({
      title: 'Task completed!',
      description: 'Great job on finishing this task.',
    });
  };

  const handleArchiveTask = async (id: number) => {
    await archiveTask(id);
    toast({
      title: 'Task archived',
      description: 'The task has been moved to archive.',
    });
  };

  const handleRestoreTask = async (id: number) => {
    await restoreTask(id);
    toast({
      title: 'Task restored',
      description: 'The task has been restored from archive.',
    });
  };

  const openEditForm = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Manage your tasks and boost your productivity
            </p>
          </div>
          <Button
            variant="hero"
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="glass-card p-4 rounded-xl hover-lift">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{taskStats.total}</p>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl hover-lift">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 bg-secondary-foreground rounded-full" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{taskStats.pending}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl hover-lift">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-warning rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 bg-warning-foreground rounded-full" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{taskStats.inProgress}</p>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl hover-lift">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-success rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 bg-success-foreground rounded-full" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{taskStats.completed}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl hover-lift">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 bg-muted-foreground rounded-full" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{taskStats.archived}</p>
                <p className="text-sm text-muted-foreground">Archived</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <TaskFilters
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
          onSortChange={setSortBy}
          onSortOrderChange={setSortOrder}
        />

        {/* Tasks Grid */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : filteredAndSortedTasks.length === 0 ? (
            <div className="text-center py-12 glass-card rounded-xl">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filters'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {tasks.length === 0 
                  ? 'Create your first task to get started with Task Tracker Pro'
                  : 'Try adjusting your filters to see more tasks'
                }
              </p>
              {tasks.length === 0 && (
                <Button
                  variant="hero"
                  onClick={() => setIsFormOpen(true)}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create First Task
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={openEditForm}
                  onDelete={handleDeleteTask}
                  onComplete={handleCompleteTask}
                  onArchive={handleArchiveTask}
                  onRestore={handleRestoreTask}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Task Form Modal */}
      <TaskForm
        open={isFormOpen}
        onClose={closeForm}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        task={editingTask}
        isLoading={isLoading}
      />
    </DashboardLayout>
  );
};

export default Dashboard;