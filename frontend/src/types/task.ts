export interface Task {
  id: string;
  title: string;
  description: string;
  due_date: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  user: number;
}

export interface CreateTaskData {
  title: string;
  description: string;
  due_date: string | null;
  priority: 'low' | 'medium' | 'high';
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  due_date?: string | null;
  priority?: 'low' | 'medium' | 'high';
  status?: 'pending' | 'in_progress' | 'completed';
}

export interface TaskFilters {
  status?: 'all' | 'active' | 'completed' | 'archived';
  priority?: 'all' | 'low' | 'medium' | 'high';
}