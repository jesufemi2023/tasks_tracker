import { create } from 'zustand';
import api from '@/lib/api';
import { API_ENDPOINTS } from '@/api/endpoints';
import type { User, ProfileUpdateFormData, ChangePasswordFormData } from '@/types';

interface ProfileState {
  profile: User | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchProfile: () => Promise<void>;
  updateProfile: (data: ProfileUpdateFormData) => Promise<void>;
  changePassword: (data: ChangePasswordFormData) => Promise<void>;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  isLoading: false,
  error: null,

  fetchProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(API_ENDPOINTS.PROFILE.ME);
      set({ profile: response.data, isLoading: false });
    } catch (error: any) {
      console.error('Failed to fetch profile:', error);
      set({ 
        error: error.response?.data?.detail || 'Failed to fetch profile', 
        isLoading: false 
      });
    }
  },

  updateProfile: async (data: ProfileUpdateFormData) => {
    set({ isLoading: true, error: null });
    try {
      // Create FormData for multipart upload if avatar is included
      const formData = new FormData();
      
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (key === 'avatar' && value instanceof File) {
            formData.append(key, value);
          } else if (typeof value === 'string') {
            formData.append(key, value);
          }
        }
      });

      const response = await api.patch(API_ENDPOINTS.PROFILE.UPDATE, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      set({ profile: response.data, isLoading: false });
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      set({ 
        error: error.response?.data?.detail || 'Failed to update profile', 
        isLoading: false 
      });
      throw error;
    }
  },

  changePassword: async (data: ChangePasswordFormData) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(API_ENDPOINTS.PROFILE.CHANGE_PASSWORD, data);
      set({ isLoading: false });
    } catch (error: any) {
      console.error('Failed to change password:', error);
      set({ 
        error: error.response?.data?.detail || 'Failed to change password', 
        isLoading: false 
      });
      throw error;
    }
  },

  setError: (error: string | null) => set({ error }),
  
  clearError: () => set({ error: null }),
}));