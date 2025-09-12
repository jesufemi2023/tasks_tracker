import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

const VerifyEmailSuccess: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold font-heading">Task Tracker Pro</h1>
          </div>
        </div>

        <Card className="card-elevated border-0 text-center">
          <CardContent className="p-8">
            <div className="w-20 h-20 bg-success/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-success" />
            </div>
            
            <h2 className="text-2xl font-bold mb-4 font-heading text-success">
              Email Verified Successfully!
            </h2>
            
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Congratulations! Your email has been successfully verified. 
              You can now access all features of Task Tracker Pro.
            </p>

            <div className="space-y-4">
              <Link to="/login" className="block">
                <Button variant="hero" size="lg" className="w-full">
                  Sign In to Your Account
                </Button>
              </Link>
              
              <Link to="/" className="block">
                <Button variant="outline" size="lg" className="w-full">
                  Return to Home
                </Button>
              </Link>
            </div>

            <div className="mt-6 p-4 bg-success/5 rounded-xl">
              <p className="text-sm text-success font-medium">
                🎉 Welcome to the Task Tracker Pro community!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VerifyEmailSuccess;