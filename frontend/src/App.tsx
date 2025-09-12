import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster as HotToaster } from "react-hot-toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { TaskProvider } from "@/context/TaskContext";
import { ProtectedRoute, RequireAuth } from "@/components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ResendVerification from "./pages/ResendVerification";
import CreateTask from "./pages/CreateTask";
import EditTask from "./pages/EditTask";
import TaskDetail from "./pages/TaskDetail";
import VerifyEmailSuccess from "./pages/VerifyEmailSuccess";
import VerifyEmailFailed from "./pages/VerifyEmailFailed";
import PasswordReset from "./pages/PasswordReset";
import PasswordResetConfirm from "./pages/PasswordResetConfirm";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TaskProvider>
        <TooltipProvider>
        <Toaster />
        <Sonner />
        <HotToaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'hsl(var(--card))',
              color: 'hsl(var(--card-foreground))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '12px',
              boxShadow: 'var(--shadow-medium)',
            },
          }}
        />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/password-reset" element={<PasswordReset />} />
            <Route path="/password-reset/confirm/:token" element={<PasswordResetConfirm />} />
            <Route path="/verify-email-success" element={<VerifyEmailSuccess />} />
            <Route path="/verify-email-failed" element={<VerifyEmailFailed />} />
            
            {/* Semi-protected routes (require auth but not email verification) */}
            <Route path="/resend-verification" element={
              <RequireAuth>
                <ResendVerification />
              </RequireAuth>
            } />
            
            {/* Protected Routes (require auth + email verification) */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            
            {/* Task Management Routes */}
            <Route path="/tasks/create" element={
              <ProtectedRoute>
                <CreateTask />
              </ProtectedRoute>
            } />
            <Route path="/tasks/edit/:uuid" element={
              <ProtectedRoute>
                <EditTask />
              </ProtectedRoute>
            } />
            <Route path="/tasks/:uuid" element={
              <ProtectedRoute>
                <TaskDetail />
              </ProtectedRoute>
            } />
            
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </TooltipProvider>
      </TaskProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
