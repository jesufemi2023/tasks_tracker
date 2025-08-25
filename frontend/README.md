# Task Tracker Pro

A modern, professional task management application built with React, TypeScript, and a beautiful design system. Features comprehensive authentication, task management, and a responsive UI perfect for productivity professionals.

## ✨ Features

### 🔐 Authentication System
- **Complete Auth Flow**: Login, registration, and password reset
- **JWT Token Management**: Automatic token refresh with secure storage
- **Protected Routes**: Route-level authentication protection
- **Form Validation**: Comprehensive validation with user-friendly error messages

### 📋 Task Management
- **Full CRUD Operations**: Create, read, update, delete tasks
- **Task Status Management**: Pending, In Progress, Completed, Archived
- **Priority Levels**: Low, Medium, High priority with visual indicators
- **Due Date Tracking**: Optional due dates with visual cues
- **Advanced Filtering**: Filter by status, priority, and sort options
- **Bulk Actions**: Complete, archive, restore tasks efficiently

### 🎨 Modern Design
- **Glass-morphism UI**: Modern glass card effects with backdrop blur
- **Professional Color Palette**: Blue-purple gradient theme optimized for productivity
- **Smooth Animations**: Hover effects, transitions, and micro-interactions
- **Dark/Light Mode**: Built-in theme switching capability
- **Responsive Design**: Mobile-first approach with beautiful layouts
- **Design System**: Consistent semantic tokens and component variants

### 🛠 Technical Excellence
- **TypeScript**: Full type safety throughout the application
- **State Management**: Zustand for efficient state management
- **API Integration**: Axios with interceptors for seamless backend communication
- **Form Handling**: React Hook Form with Zod validation
- **Component Library**: ShadCN UI with custom variants
- **Build Tool**: Vite for fast development and optimized builds

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm (recommended: install with [nvm](https://github.com/nvm-sh/nvm))
- Django backend API running (see API endpoints below)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd task-tracker-pro

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Environment Setup

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8000/api
```

## 📡 API Integration

The frontend is designed to work with a Django REST API. Ensure your backend provides these endpoints:

### Authentication Endpoints
- `POST /api/users/login/` - User login (returns JWT tokens)
- `POST /api/users/register/` - User registration
- `POST /api/users/password-reset/` - Password reset request
- `POST /api/token/refresh/` - JWT token refresh

### Task Management Endpoints
- `GET /api/tasks/` - Fetch all tasks
- `POST /api/tasks/` - Create new task
- `GET /api/tasks/:id/` - Get single task
- `PUT /api/tasks/:id/` - Update task
- `DELETE /api/tasks/:id/` - Delete task
- `PATCH /api/tasks/:id/complete/` - Mark task as complete
- `PATCH /api/tasks/:id/archive/` - Archive task
- `PATCH /api/tasks/:id/restore/` - Restore archived task

## 🏗 Project Structure

```
src/
├── components/
│   ├── auth/                 # Authentication components
│   ├── layout/              # Layout components (Navbar, etc.)
│   ├── tasks/               # Task management components
│   └── ui/                  # Base UI components (ShadCN)
├── hooks/                   # Custom React hooks
├── lib/                     # Utilities and API configuration
├── pages/                   # Route components
├── store/                   # Zustand state management
└── index.css               # Design system and global styles
```

## 🎨 Design System

The application uses a comprehensive design system with:

- **Semantic Color Tokens**: HSL-based color system for consistency
- **Custom Component Variants**: Extended ShadCN components
- **Animation Library**: Smooth transitions and hover effects
- **Typography Scale**: Consistent text sizing and spacing
- **Glass-morphism Effects**: Modern visual design language

## 🔧 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript compiler check
```

## 🌟 Key Technologies

- **React 18** - Latest React with concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **ShadCN UI** - Modern component library
- **Zustand** - Lightweight state management
- **React Hook Form** - Performant form library
- **Zod** - Schema validation
- **Axios** - HTTP client with interceptors
- **Lucide React** - Beautiful icon library

## 🔒 Security Features

- JWT token management with automatic refresh
- Secure localStorage handling
- Protected route authentication
- API request/response interceptors
- Form validation and sanitization
- XSS protection through React's default escaping

## 📱 Responsive Design

The application is fully responsive with:
- Mobile-first design approach
- Adaptive layouts for all screen sizes
- Touch-friendly interactive elements
- Optimized performance on mobile devices

## 🚀 Deployment

### Lovable Platform
Simply visit your [Lovable Project](https://lovable.dev/projects/e04106c8-beb3-4f1e-925f-d0d0c29c9bbb) and click Share → Publish.

### Manual Deployment
```bash
npm run build
# Deploy the `dist` folder to your preferred hosting service
```

## 📄 License

This project is ready for production use. Customize and deploy as needed for your task management requirements.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

**Task Tracker Pro** - Built for modern productivity with beautiful design and powerful functionality.
