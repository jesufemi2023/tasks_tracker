import api from './api';
import { API_ENDPOINTS } from '@/api/endpoints';

// Verify email
export const verifyEmail = async (token: string) => {
  const response = await api.post(API_ENDPOINTS.AUTH.VERIFY_EMAIL, { token });
  return response.data;
};

// Resend verification
export const resendVerification = async (email: string) => {
  const response = await api.post(API_ENDPOINTS.AUTH.RESEND_VERIFICATION, { email });
  return response.data;
};
