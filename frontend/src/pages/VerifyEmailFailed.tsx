import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

const VerifyEmailFailed: React.FC = () => {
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
            <div className="w-20 h-20 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-destructive" />
            </div>
            
            <h2 className="text-2xl font-bold mb-4 font-heading text-destructive">
              Verification Link Expired
            </h2>
            
            <p className="text-muted-foreground mb-6 leading-relaxed">
              The email verification link has expired or is invalid. 
              This usually happens if the link is more than 24 hours old.
            </p>

            <div className="bg-warning/5 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-3 text-warning">
                <Clock className="w-5 h-5" />
                <p className="text-sm font-medium">
                  Verification links expire for security reasons
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <Link to="/resend-verification" className="block">
                <Button variant="hero" size="lg" className="w-full">
                  Get New Verification Link
                </Button>
              </Link>
              
              <Link to="/login" className="block">
                <Button variant="outline" size="lg" className="w-full">
                  Back to Sign In
                </Button>
              </Link>
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Need help?{' '}
                <a href="mailto:support@tasktrackerpro.com" className="text-primary hover:underline">
                  Contact Support
                </a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VerifyEmailFailed;