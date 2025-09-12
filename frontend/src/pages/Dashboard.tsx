import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/context/AuthContext';
import { useTask } from '@/context/TaskContext';
import { TaskCard } from '@/components/TaskCard';
import { CheckCircle, User, Settings, Mail, Calendar, BarChart3, Plus, Filter, List } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { tasks, loading, filters, setFilters, filteredTasks } = useTask();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold font-heading">Task Tracker Pro</h1>
                <p className="text-sm text-muted-foreground">Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/profile">
                <Button variant="outline" size="sm">
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="animate-fade-in">
          {/* Welcome Section */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2 font-heading">
              Welcome back{user?.full_name ? `, ${user.full_name}` : ''}! 👋
            </h2>
            <p className="text-muted-foreground text-lg">
              Ready to tackle your tasks and boost your productivity?
            </p>
          </div>

          {/* User Status Card */}
          <div className="mb-8">
            <Card className="card-elevated border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <User className="w-5 h-5" />
                  Account Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Email Verification</span>
                    </div>
                    {user?.is_email_verified ? (
                      <Badge variant="default" className="bg-success text-success-foreground">
                        Verified
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        Not Verified
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Member Since</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Today'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">User ID</span>
                    </div>
                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                      {user?.id}
                    </code>
                  </div>
                </div>

                {!user?.is_email_verified && (
                  <div className="mt-4 p-4 bg-warning/5 border border-warning/20 rounded-xl">
                    <p className="text-sm text-warning font-medium mb-2">
                      Please verify your email address
                    </p>
                    <p className="text-xs text-warning/80 mb-3">
                      Some features may be limited until you verify your email.
                    </p>
                    <Link to="/resend-verification">
                      <Button variant="warning" size="sm">
                        Resend Verification Email
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Link to="/tasks/create">
              <Card className="card-elevated border-0 hover:card-glow transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                      <Plus className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Create Task</h3>
                      <p className="text-sm text-muted-foreground">Add a new task to your list</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link to="/profile" className="block">
              <Card className="card-elevated border-0 hover:card-glow transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center">
                      <Settings className="w-6 h-6 text-success" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Profile Settings</h3>
                      <p className="text-sm text-muted-foreground">Manage your account</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Card className="card-elevated border-0 hover:card-glow transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-warning" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">View Analytics</h3>
                    <p className="text-sm text-muted-foreground">Track your progress</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Task Management Section */}
          <Card className="card-elevated border-0">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <List className="w-5 h-5" />
                  Your Tasks
                </CardTitle>
                <div className="flex gap-2">
                  <Link to="/tasks/create">
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      New Task
                    </Button>
                  </Link>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value as any })}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="all">All Tasks</TabsTrigger>
                  <TabsTrigger value="active">Active</TabsTrigger>
                  <TabsTrigger value="completed">Completed</TabsTrigger>
                  <TabsTrigger value="archived">Archived</TabsTrigger>
                </TabsList>
                
                <TabsContent value={filters.status || 'all'} className="mt-6">
                  {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {Array.from({ length: 6 }).map((_, index) => (
                        <Card key={index} className="card-elevated border-0">
                          <CardHeader>
                            <Skeleton className="h-6 w-3/4" />
                            <div className="flex gap-2">
                              <Skeleton className="h-5 w-16" />
                              <Skeleton className="h-5 w-20" />
                            </div>
                          </CardHeader>
                          <CardContent>
                            <Skeleton className="h-4 w-full mb-2" />
                            <Skeleton className="h-4 w-2/3 mb-4" />
                            <div className="flex justify-between items-center">
                              <Skeleton className="h-4 w-24" />
                              <Skeleton className="h-8 w-16" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : filteredTasks.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-muted/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <List className="w-10 h-10 text-muted-foreground" />
                      </div>
                      <h3 className="text-xl font-semibold mb-4 font-heading">
                        {filters.status === 'all' && 'No tasks yet'}
                        {filters.status === 'active' && 'No active tasks'}
                        {filters.status === 'completed' && 'No completed tasks'}
                        {filters.status === 'archived' && 'No archived tasks'}
                      </h3>
                      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                        {filters.status === 'all' && 'Get started by creating your first task to stay organized and productive.'}
                        {filters.status === 'active' && 'All caught up! No active tasks at the moment.'}
                        {filters.status === 'completed' && 'No completed tasks yet. Keep working on your goals!'}
                        {filters.status === 'archived' && 'No archived tasks found.'}
                      </p>
                      {(filters.status === 'all' || filters.status === 'active') && (
                        <Link to="/tasks/create">
                          <Button variant="hero">
                            <Plus className="w-4 h-4 mr-2" />
                            Create Your First Task
                          </Button>
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredTasks.map((task) => (
                        <TaskCard key={task.id} task={task} />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;