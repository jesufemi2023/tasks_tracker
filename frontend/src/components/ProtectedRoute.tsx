import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface ProtectedRouteProps {
  children: ReactNode;
  requireEmailVerification?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireEmailVerification = true 
}) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Show loading spinner while auth is being determined
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Redirect to email verification if required and not verified
  if (requireEmailVerification && user && !user.is_email_verified) {
    return <Navigate to="/resend-verification" replace />;
  }

  return <>{children}</>;
};

// Helper component for routes that require authentication but not email verification
export const RequireAuth: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute requireEmailVerification={false}>
      {children}
    </ProtectedRoute>
  );
};