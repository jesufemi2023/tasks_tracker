import axiosClient from './axiosClient';
import { Task, CreateTaskData, UpdateTaskData } from '@/types/task';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const taskService = {
  // List all tasks
  async getTasks(): Promise<Task[]> {
    const response = await axiosClient.get(`${API_BASE_URL}/tasks/`);
    return response.data;
  },

  // Get single task
  async getTask(uuid: string): Promise<Task> {
    const response = await axiosClient.get(`${API_BASE_URL}/tasks/${uuid}/`);
    return response.data;
  },

  // Create task
  async createTask(taskData: CreateTaskData): Promise<Task> {
    const response = await axiosClient.post(`${API_BASE_URL}/tasks/create/`, taskData);
    return response.data;
  },

  // Update task
  async updateTask(uuid: string, taskData: UpdateTaskData): Promise<Task> {
    const response = await axiosClient.patch(`${API_BASE_URL}/tasks/${uuid}/update/`, taskData);
    return response.data;
  },

  // Mark task as completed
  async completeTask(uuid: string): Promise<Task> {
    const response = await axiosClient.patch(`${API_BASE_URL}/tasks/${uuid}/complete/`);
    return response.data;
  },

  // Archive task (soft delete)
  async archiveTask(uuid: string): Promise<void> {
    await axiosClient.delete(`${API_BASE_URL}/tasks/${uuid}/archive/`);
  },

  // Restore archived task
  async restoreTask(uuid: string): Promise<Task> {
    const response = await axiosClient.patch(`${API_BASE_URL}/tasks/${uuid}/restore/`);
    return response.data;
  },

  // Permanently delete task
  async deleteTask(uuid: string): Promise<void> {
    await axiosClient.delete(`${API_BASE_URL}/tasks/${uuid}/delete/`);
  },
};