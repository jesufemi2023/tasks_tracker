// Centralized API endpoints configuration
// Easily configurable from environment variables

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export const API_ENDPOINTS = {
  // Base URL
  BASE_URL: API_BASE_URL,

  // Authentication endpoints
  AUTH: {
    LOGIN: `${API_BASE_URL}/users/login/`,
    REGISTER: `${API_BASE_URL}/users/register/`,
    LOGOUT: `${API_BASE_URL}/users/logout/`,
    REFRESH_TOKEN: `${API_BASE_URL}/users/token/refresh/`,

    // Email verification
    VERIFY_EMAIL: `${API_BASE_URL}/users/verify-email/`,
    RESEND_VERIFICATION: `${API_BASE_URL}/users/resend-verification/`,
  },

  // Password reset endpoints
  PASSWORD_RESET: {
    REQUEST: `${API_BASE_URL}/users/password-reset/request/`,
    CONFIRM: `${API_BASE_URL}/users/password-reset/confirm/`,
  },

  // Profile endpoints
  PROFILE: {
    PROFILE: `${API_BASE_URL}/users/profile/`,
    UPDATE: `${API_BASE_URL}/users/profile-update/`,
  },

  // Task endpoints
  TASKS: {
    LIST: `${API_BASE_URL}/tasks/list/`,
    CREATE: `${API_BASE_URL}/tasks/`,
    DETAIL: (id: string | number) => `${API_BASE_URL}/tasks/${id}/`,
    UPDATE: (id: string | number) => `${API_BASE_URL}/tasks/update/${id}/`,
    DELETE: (id: string | number) => `${API_BASE_URL}/tasks/delete/${id}/`,
    COMPLETE: (id: string | number) => `${API_BASE_URL}/tasks/complete/${id}/`,
    ARCHIVE: (id: string | number) => `${API_BASE_URL}/tasks/archive/${id}/`,
    RESTORE: (id: string | number) => `${API_BASE_URL}/tasks/restore/${id}/`,
  },
} as const;

// Type helpers for endpoints
export type ApiEndpoints = typeof API_ENDPOINTS;
export type TaskEndpoint = typeof API_ENDPOINTS.TASKS;
export type AuthEndpoint = typeof API_ENDPOINTS.AUTH;
export type ProfileEndpoint = typeof API_ENDPOINTS.PROFILE;
