import { Link } from 'react-router-dom';
import { CheckCircle2, Users, Clock, BarChart3, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-primary/5 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-accent/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-primary-foreground">Task Tracker Pro</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login">
            <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
              Sign In
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="hero" className="bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-primary-foreground mb-6">
            Boost Your Productivity with
            <span className="block text-primary-light">Task Tracker Pro</span>
          </h1>
          <p className="text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            The modern task management solution designed for professionals who value efficiency, organization, and results.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/register">
              <Button variant="hero" size="lg" className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 hover-lift">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="glass" size="lg" className="text-primary-foreground border-primary-foreground/20 hover-lift">
                View Demo
              </Button>
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <div className="glass-card p-6 rounded-2xl hover-lift">
              <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-primary-foreground mb-2">Smart Task Management</h3>
              <p className="text-primary-foreground/70">
                Organize, prioritize, and track your tasks with intelligent automation and beautiful interfaces.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl hover-lift">
              <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-primary-foreground mb-2">Advanced Analytics</h3>
              <p className="text-primary-foreground/70">
                Gain insights into your productivity patterns with detailed reports and performance metrics.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl hover-lift">
              <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-primary-foreground mb-2">Time Tracking</h3>
              <p className="text-primary-foreground/70">
                Monitor time spent on tasks and optimize your workflow for maximum efficiency.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-primary-foreground/10 py-8">
        <div className="container mx-auto px-6 text-center">
          <p className="text-primary-foreground/60">
            © 2024 Task Tracker Pro. Built with modern technology for modern productivity.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
