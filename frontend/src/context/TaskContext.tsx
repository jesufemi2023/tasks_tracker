import React, { createContext, useContext, useState, useEffect } from 'react';
import { Task, TaskFilters } from '@/types/task';
import { taskService } from '@/api/taskService';
import { useAuth } from './AuthContext';
import { toast } from '@/hooks/use-toast';

interface TaskContextType {
  tasks: Task[];
  loading: boolean;
  filters: TaskFilters;
  setFilters: (filters: TaskFilters) => void;
  refreshTasks: () => Promise<void>;
  filteredTasks: Task[];
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTask = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<TaskFilters>({ status: 'all' });
  const { user } = useAuth();

  const refreshTasks = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const fetchedTasks = await taskService.getTasks();
      setTasks(fetchedTasks);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      toast({
        title: "Error",
        description: "Failed to fetch tasks. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter tasks based on current filters
  const filteredTasks = tasks.filter((task) => {
    // Status filter
    if (filters.status === 'active') {
      return !task.is_archived && task.status !== 'completed';
    } else if (filters.status === 'completed') {
      return task.status === 'completed' && !task.is_archived;
    } else if (filters.status === 'archived') {
      return task.is_archived;
    }
    
    // Priority filter
    if (filters.priority && filters.priority !== 'all') {
      return task.priority === filters.priority;
    }
    
    return true;
  });

  useEffect(() => {
    if (user) {
      refreshTasks();
    }
  }, [user]);

  const value = {
    tasks,
    loading,
    filters,
    setFilters,
    refreshTasks,
    filteredTasks,
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};