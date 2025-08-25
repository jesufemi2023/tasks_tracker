import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';

interface User {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => void;
  resetPassword: (email: string) => Promise<void>;
  setTokens: (access: string, refresh: string) => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/users/login/', {
            email,
            password,
          });
          
          const { access, refresh, user } = response.data;
          
          // Store tokens in localStorage
          localStorage.setItem('access_token', access);
          localStorage.setItem('refresh_token', refresh);
          
          set({
            user,
            accessToken: access,
            refreshToken: refresh,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.message || 'Login failed');
        }
      },

      register: async (email: string, password: string, password2: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/users/register/', {
            email,
            password,
            password2,
          });
          
          const { access, refresh, user } = response.data;
          
          // Store tokens in localStorage
          localStorage.setItem('access_token', access);
          localStorage.setItem('refresh_token', refresh);
          
          set({
            user,
            accessToken: access,
            refreshToken: refresh,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.message || 'Registration failed');
        }
      },

      logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        });
      },

      resetPassword: async (email: string) => {
        set({ isLoading: true });
        try {
          await api.post('/users/password-reset/', { email });
          set({ isLoading: false });
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.message || 'Password reset failed');
        }
      },

      setTokens: (access: string, refresh: string) => {
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);
        set({
          accessToken: access,
          refreshToken: refresh,
          isAuthenticated: true,
        });
      },

      checkAuth: () => {
        const access = localStorage.getItem('access_token');
        const refresh = localStorage.getItem('refresh_token');
        
        if (access && refresh) {
          set({
            accessToken: access,
            refreshToken: refresh,
            isAuthenticated: true,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);