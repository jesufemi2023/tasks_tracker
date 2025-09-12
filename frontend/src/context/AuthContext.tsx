import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { axiosClient } from '@/api/axiosClient';
import { toast } from 'react-hot-toast';

// Types
export interface User {
  id: string; // UUID
  email: string;
  full_name?: string;
  phone_number?: string;
  avatar?: string;
  is_email_verified: boolean;
  created_at?: string;
  updated_at?: string;
}

interface AuthTokens {
  access: string;
  refresh: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, password2: string, full_name?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user;

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        const access = localStorage.getItem('access');
        const refresh = localStorage.getItem('refresh');
        const userInfoString = localStorage.getItem('user_info');
        
        // Check if tokens and user info exist
        if (access && refresh && userInfoString && userInfoString !== 'null' && userInfoString !== 'undefined') {
          const userInfo = JSON.parse(userInfoString || '{}');
          if (userInfo && Object.keys(userInfo).length > 0) {
            // Set tokens for axios client
            const tokens: AuthTokens = { access, refresh };
            axiosClient.setAuthTokens(tokens);
            setUser(userInfo);
          }
        }
      } catch (error) {
        console.error('Error loading user from localStorage:', error);
        // Clear corrupted data
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        localStorage.removeItem('user_info');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      console.log('Login attempt starting...');
      const response = await axiosClient.instance.post('/users/login/', {
        email,
        password,
      });

      console.log('Login response received:', response.data);
      const { access, refresh, user_info: userData } = response.data;

      // Store tokens and user data
      localStorage.setItem('access', access);
      localStorage.setItem('refresh', refresh);
      localStorage.setItem('user_info', JSON.stringify(userData));
      
      const tokens: AuthTokens = { access, refresh };
      axiosClient.setAuthTokens(tokens);
      
      console.log('Setting user data:', userData);
      setUser(userData);
      console.log('User state updated');
      toast.success('Logged in successfully!');
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message || 
                          'Login failed. Please try again.';
      toast.error(errorMessage);
      throw error;
    }
  };

  const register = async (
    email: string, 
    password: string, 
    password2: string, 
    full_name?: string
  ): Promise<void> => {
    try {
      const payload: any = {
        email,
        password,
        password2,
      };
      
      if (full_name) {
        payload.full_name = full_name;
      }

      await axiosClient.instance.post('/users/register/', payload);
      
      toast.success('User registered successfully. Please check your email to verify your account.');
    } catch (error: any) {
      const errorData = error.response?.data;
      let errorMessage = 'Registration failed. Please try again.';

      if (errorData) {
        // Handle field-specific errors
        if (errorData.email) {
          errorMessage = Array.isArray(errorData.email) ? errorData.email[0] : errorData.email;
        } else if (errorData.password) {
          errorMessage = Array.isArray(errorData.password) ? errorData.password[0] : errorData.password;
        } else if (errorData.password2) {
          errorMessage = Array.isArray(errorData.password2) ? errorData.password2[0] : errorData.password2;
        } else if (errorData.detail || errorData.message) {
          errorMessage = errorData.detail || errorData.message;
        }
      }

      toast.error(errorMessage);
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await axiosClient.logout();
      setUser(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local data even if API call fails
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      localStorage.removeItem('user_info');
      setUser(null);
      toast.success('Logged out successfully');
    }
  };

  const updateUser = (userData: Partial<User>): void => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('user_info', JSON.stringify(updatedUser));
    }
  };

  const refreshUserProfile = async (): Promise<void> => {
    try {
      const response = await axiosClient.instance.get('/users/profile/');
      const userData = response.data;
      
      setUser(userData);
      localStorage.setItem('user_info', JSON.stringify(userData));
    } catch (error) {
      console.error('Failed to refresh user profile:', error);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    refreshUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};