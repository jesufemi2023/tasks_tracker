# Task Tracker Pro - Frontend

A complete, modern task management application frontend built with **React**, **TypeScript**, **Vite**, **TailwindCSS**, and **ShadCN UI**. Designed to seamlessly connect with a Django backend via ngrok during development.

## 🚀 Features

### Authentication & User Management
- **Complete Auth Flow**: Register, login, logout with JWT tokens
- **Email Verification**: Secure email verification system with resend functionality
- **Password Reset**: Full password reset flow with secure token validation
- **Profile Management**: View and edit user profiles with real-time updates
- **Protected Routing**: Automatic redirection based on authentication state

### Design & UX
- **Modern UI**: Clean, minimalist design with gradient themes
- **Responsive**: Mobile-first design that works on all devices
- **Smooth Animations**: Subtle transitions and micro-interactions
- **Toast Notifications**: Real-time feedback for all user actions
- **Loading States**: Elegant loading spinners and skeleton screens

### Technical Features
- **Axios Integration**: Centralized API client with automatic token refresh
- **Context Management**: Global auth state with localStorage persistence
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Type Safety**: Full TypeScript implementation with proper typing
- **Component Library**: Customized ShadCN UI components with design system

## 🛠 Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS with custom design system
- **UI Components**: ShadCN UI (customized)
- **HTTP Client**: Axios with interceptors
- **State Management**: React Context
- **Routing**: React Router DOM
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

## 📁 Project Structure

```
src/
├── api/
│   └── axiosClient.ts          # Axios instance with interceptors
├── components/
│   ├── ui/                     # ShadCN UI components (customized)
│   ├── ProtectedRoute.tsx      # Route protection components
│   └── LoadingSpinner.tsx      # Reusable loading component
├── context/
│   └── AuthContext.tsx         # Authentication state management
├── pages/
│   ├── Home.tsx               # Landing page
│   ├── Login.tsx              # Sign in page
│   ├── Register.tsx           # Sign up page
│   ├── Dashboard.tsx          # Main dashboard
│   ├── Profile.tsx            # User profile management
│   ├── ResendVerification.tsx # Email verification resend
│   ├── VerifyEmailSuccess.tsx # Email verification success
│   ├── VerifyEmailFailed.tsx  # Email verification failure
│   ├── PasswordReset.tsx      # Password reset request
│   └── PasswordResetConfirm.tsx # Password reset confirmation
├── lib/
│   └── utils.ts               # Utility functions
├── index.css                  # Design system & global styles
└── App.tsx                    # Main app with routing
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Django backend running (see backend setup)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-git-url>
   cd task-tracker-pro-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your backend URL:
   ```env
   VITE_API_BASE_URL=https://your-ngrok-url.ngrok-free.app
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:8080`

### Backend Integration with ngrok

1. **Start your Django backend** (typically on `http://localhost:8000`)

2. **Expose with ngrok**
   ```bash
   ngrok http 8000
   ```

3. **Update environment**
   Copy the ngrok URL and update your `.env`:
   ```env
   VITE_API_BASE_URL=https://abc123.ngrok-free.app
   ```

4. **Restart the frontend** to load the new environment variables

## 🔄 SPA Routing Configuration

This frontend is a **Single Page Application (SPA)** that uses React Router for client-side routing. To ensure all routes work correctly when accessed directly in the browser or after redirects from the Django backend, the Vite development server is configured with **History API Fallback**.

### How It Works
- **Development**: Vite serves `index.html` for any unknown route, letting React Router handle routing
- **Production**: Static hosting services should be configured to serve `index.html` for all routes
- **Direct Access**: Routes like `/verify-email-failed` or `/dashboard` work when accessed directly
- **Backend Redirects**: Django can safely redirect to frontend routes (e.g., email verification links)

### Configuration
The `vite.config.ts` includes:
```typescript
server: {
  historyApiFallback: true, // Enables SPA routing support
}
```

### Production Deployment
For production builds, configure your hosting service to:
1. Serve `index.html` for all routes that don't match static files
2. Let React Router handle client-side routing

Popular hosting platforms (Netlify, Vercel, etc.) handle this automatically for SPAs.

## 🔧 API Integration

### Backend Endpoints Expected
- `POST /users/register/` - User registration
- `POST /users/login/` - User authentication  
- `POST /users/logout/` - User logout
- `POST /users/token/refresh/` - Token refresh
- `GET /users/profile/` - Get user profile
- `PUT /users/profile-update/` - Update user profile
- `POST /users/resend-verification/` - Resend verification email
- `GET /users/verify-email/:token/` - Verify email
- `POST /users/password-reset/` - Request password reset
- `POST /users/password-reset/confirm/` - Confirm password reset

### Authentication Flow
1. **Login/Register** → Receive JWT tokens
2. **Token Storage** → Stored in localStorage
3. **Auto-refresh** → Automatic token refresh on 401 responses
4. **Auto-logout** → Clear tokens and redirect on refresh failure

## 🎨 Design System

### Colors
- **Primary**: Professional blue (`#3b82f6`)
- **Success**: Fresh green (`#10b981`)
- **Warning**: Warm amber (`#f59e0b`)
- **Destructive**: Clean red (`#ef4444`)

### Gradients
- **Primary Gradient**: Blue to green
- **Subtle Background**: White to light gray
- **Card Gradient**: Soft white gradient

### Components
- **Buttons**: Multiple variants (default, hero, outline, ghost)
- **Cards**: Elevated style with soft shadows
- **Forms**: Clean inputs with floating labels
- **Animations**: Fade-in, slide-up, scale effects

## 🔐 Security Features

- **Automatic Token Refresh**: Seamless token renewal
- **Protected Routes**: Authentication-based route access
- **Email Verification**: Secure account verification
- **HTTPS Ready**: Production-ready security headers
- **Error Boundaries**: Graceful error handling

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Breakpoints**: sm, md, lg, xl responsive breakpoints
- **Touch Friendly**: Proper touch targets and interactions
- **Performance**: Optimized for all screen sizes

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Environment Variables for Production
```env
VITE_API_BASE_URL=https://your-production-backend.com
VITE_APP_NAME=Task Tracker Pro
VITE_APP_VERSION=1.0.0
```

## 🧪 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript check

## 📝 Usage Examples

### User Registration
```typescript
const { register } = useAuth();
await register(email, password, confirmPassword, fullName);
// Automatically shows success toast and redirects
```

### Protected Route Usage
```typescript
<ProtectedRoute requireEmailVerification={true}>
  <Dashboard />
</ProtectedRoute>
```

### API Calls with Auto-retry
```typescript
// Automatically handles token refresh and retry
const response = await axiosClient.get('/users/profile/');
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

**CORS Errors**
- Ensure your Django backend has proper CORS configuration
- Check that ngrok URL is correct in `.env`

**Token Issues**
- Clear browser localStorage: `localStorage.clear()`
- Check backend token expiration settings

**Build Errors**
- Clear node_modules: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run type-check`

### Support
For issues and questions, please check the [GitHub Issues](https://github.com/your-repo/issues) or contact the development team.

---

**Built with ❤️ for productivity enthusiasts**