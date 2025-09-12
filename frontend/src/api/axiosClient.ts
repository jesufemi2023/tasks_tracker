import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'react-hot-toast';

// Types
interface AuthTokens {
  access: string;
  refresh: string;
}

interface TokenRefreshResponse {
  access: string;
}

class AxiosClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: Array<(token: string) => void> = [];

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor - attach access token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const tokens = this.getTokens();
        if (tokens?.access && config.headers) {
          config.headers.Authorization = `Bearer ${tokens.access}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle token refresh
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // If already refreshing, queue this request
            return new Promise((resolve) => {
              this.refreshSubscribers.push((token: string) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(this.client(originalRequest));
              });
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const newToken = await this.refreshToken();
            this.isRefreshing = false;
            
            // Process queued requests
            this.refreshSubscribers.forEach(callback => callback(newToken));
            this.refreshSubscribers = [];

            // Retry original request
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            this.isRefreshing = false;
            this.refreshSubscribers = [];
            this.handleAuthFailure();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private async refreshToken(): Promise<string> {
    const tokens = this.getTokens();
    if (!tokens?.refresh) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await axios.post<TokenRefreshResponse>(
        `${import.meta.env.VITE_API_BASE_URL}/users/token/refresh/`,
        { refresh: tokens.refresh }
      );

      const newTokens = {
        access: response.data.access,
        refresh: tokens.refresh,
      };

      this.setTokens(newTokens);
      return response.data.access;
    } catch (error) {
      this.clearTokens();
      throw error;
    }
  }

  private getTokens(): AuthTokens | null {
    try {
      const tokens = localStorage.getItem('auth_tokens');
      return tokens ? JSON.parse(tokens) : null;
    } catch {
      return null;
    }
  }

  private setTokens(tokens: AuthTokens): void {
    localStorage.setItem('auth_tokens', JSON.stringify(tokens));
  }

  private clearTokens(): void {
    localStorage.removeItem('auth_tokens');
    localStorage.removeItem('user_info');
  }

  private handleAuthFailure(): void {
    this.clearTokens();
    toast.error('Session expired. Please log in again.');
    
    // Redirect to login if not already there
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }

  // Public methods
  public get instance(): AxiosInstance {
    return this.client;
  }

  public setAuthTokens(tokens: AuthTokens): void {
    this.setTokens(tokens);
  }

  public clearAuthData(): void {
    this.clearTokens();
  }

  public async logout(): Promise<void> {
    const tokens = this.getTokens();
    if (tokens?.refresh) {
      try {
        await this.client.post('/users/logout/', { refresh: tokens.refresh });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    this.clearTokens();
  }
}

// Create and export singleton instance
export const axiosClient = new AxiosClient();
export default axiosClient.instance;