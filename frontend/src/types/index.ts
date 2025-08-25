// Centralized type definitions for Task Tracker Pro

export interface User {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  phone_number?: string;
  avatar?: string;
  is_verified?: boolean;
  date_joined?: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  archived_at?: string;
  user: number;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface ApiError {
  detail?: string;
  message?: string;
  non_field_errors?: string[];
  [key: string]: any;
}

// Form data types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirm_password: string;
  first_name?: string;
  last_name?: string;
}

export interface ForgotPasswordFormData {
  email: string;
}

export interface ResetPasswordFormData {
  email: string;
  token: string;
  new_password: string;
  confirm_new_password: string;
}

export interface ChangePasswordFormData {
  current_password: string;
  new_password: string;
  confirm_new_password: string;
}

export interface ProfileUpdateFormData {
  email?: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  phone_number?: string;
  avatar?: File | null;
  password?: string;
}

export interface TaskFormData {
  title: string;
  description?: string;
  status: Task['status'];
  priority: Task['priority'];
  due_date?: string;
}

// Filter and sort types
export interface TaskFilters {
  status?: Task['status'] | 'all';
  priority?: Task['priority'] | 'all';
  search?: string;
}

export interface SortOptions {
  sortBy: 'created_at' | 'updated_at' | 'due_date' | 'priority' | 'title';
  sortOrder: 'asc' | 'desc';
}

// Pagination
export interface PaginationMeta {
  count: number;
  next: string | null;
  previous: string | null;
  page_size: number;
  current_page: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  results: T[];
  meta: PaginationMeta;
}