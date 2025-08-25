import { AuthLayout } from '@/components/auth/AuthLayout';
import { RegisterForm } from '@/components/auth/RegisterForm';

const Register = () => {
  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join Task Tracker Pro and boost your productivity"
    >
      <RegisterForm />
    </AuthLayout>
  );
};

export default Register;