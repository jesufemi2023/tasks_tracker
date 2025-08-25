import { useSearchParams } from 'react-router-dom';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  if (!token || !email) {
    return (
      <AuthLayout
        title="Invalid Reset Link"
        subtitle="The password reset link is invalid or has expired"
      >
        <div className="text-center">
          <p className="text-muted-foreground mb-4">
            Please request a new password reset link.
          </p>
          <a 
            href="/forgot-password" 
            className="text-primary hover:text-primary/80 font-medium"
          >
            Request New Reset Link
          </a>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Enter your new password below"
    >
      <ResetPasswordForm token={token} email={email} />
    </AuthLayout>
  );
};

export default ResetPassword;