import { create } from 'zustand';
import api from '@/lib/api';

export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'archived';
  created_at: string;
  updated_at: string;
  due_date?: string;
  priority: 'low' | 'medium' | 'high';
}

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchTasks: () => Promise<void>;
  createTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateTask: (id: number, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  completeTask: (id: number) => Promise<void>;
  archiveTask: (id: number) => Promise<void>;
  restoreTask: (id: number) => Promise<void>;
  setError: (error: string | null) => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/tasks/');
      set({ tasks: response.data, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to fetch tasks',
        isLoading: false 
      });
    }
  },

  createTask: async (taskData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/tasks/', taskData);
      const newTask = response.data;
      set(state => ({
        tasks: [newTask, ...state.tasks],
        isLoading: false
      }));
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to create task',
        isLoading: false 
      });
      throw error;
    }
  },

  updateTask: async (id, updates) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/tasks/${id}/`, updates);
      const updatedTask = response.data;
      set(state => ({
        tasks: state.tasks.map(task => 
          task.id === id ? updatedTask : task
        ),
        isLoading: false
      }));
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to update task',
        isLoading: false 
      });
      throw error;
    }
  },

  deleteTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/tasks/${id}/`);
      set(state => ({
        tasks: state.tasks.filter(task => task.id !== id),
        isLoading: false
      }));
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to delete task',
        isLoading: false 
      });
      throw error;
    }
  },

  completeTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.patch(`/tasks/${id}/complete/`);
      const updatedTask = response.data;
      set(state => ({
        tasks: state.tasks.map(task => 
          task.id === id ? updatedTask : task
        ),
        isLoading: false
      }));
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to complete task',
        isLoading: false 
      });
      throw error;
    }
  },

  archiveTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.patch(`/tasks/${id}/archive/`);
      const updatedTask = response.data;
      set(state => ({
        tasks: state.tasks.map(task => 
          task.id === id ? updatedTask : task
        ),
        isLoading: false
      }));
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to archive task',
        isLoading: false 
      });
      throw error;
    }
  },

  restoreTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.patch(`/tasks/${id}/restore/`);
      const updatedTask = response.data;
      set(state => ({
        tasks: state.tasks.map(task => 
          task.id === id ? updatedTask : task
        ),
        isLoading: false
      }));
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to restore task',
        isLoading: false 
      });
      throw error;
    }
  },

  setError: (error) => set({ error }),
}));