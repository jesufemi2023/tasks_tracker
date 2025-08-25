import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Mail, Phone, User, Calendar, CheckCircle, XCircle } from 'lucide-react';
import type { User as UserType } from '@/types';

interface ProfileViewProps {
  user: UserType | null;
  isLoading: boolean;
}

export const ProfileView = ({ user, isLoading }: ProfileViewProps) => {
  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Avatar and Name Skeleton */}
        <div className="flex items-center gap-4">
          <Skeleton className="w-20 h-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        
        {/* Details Skeleton */}
        <div className="grid gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="w-5 h-5" />
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No profile data available</p>
      </div>
    );
  }

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = user.full_name || 
    (user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : '') ||
    user.email.split('@')[0];

  return (
    <div className="space-y-6">
      {/* Avatar and Basic Info */}
      <div className="flex items-center gap-6">
        <Avatar className="w-20 h-20">
          <AvatarImage src={user.avatar} alt={displayName} />
          <AvatarFallback className="text-lg font-semibold bg-gradient-primary text-primary-foreground">
            {getInitials(displayName)}
          </AvatarFallback>
        </Avatar>
        
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-foreground">{displayName}</h2>
            <Badge variant={user.is_verified ? "default" : "secondary"} className="flex items-center gap-1">
              {user.is_verified ? (
                <CheckCircle className="w-3 h-3" />
              ) : (
                <XCircle className="w-3 h-3" />
              )}
              {user.is_verified ? 'Verified' : 'Unverified'}
            </Badge>
          </div>
          <p className="text-muted-foreground">Member since {user.date_joined ? new Date(user.date_joined).toLocaleDateString() : 'Unknown'}</p>
        </div>
      </div>

      {/* Contact Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <User className="w-5 h-5" />
          Contact Information
        </h3>
        
        <div className="grid gap-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
            <Mail className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium text-foreground">Email</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          {user.phone_number && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <Phone className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Phone</p>
                <p className="text-sm text-muted-foreground">{user.phone_number}</p>
              </div>
            </div>
          )}

          {user.first_name && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <User className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">First Name</p>
                <p className="text-sm text-muted-foreground">{user.first_name}</p>
              </div>
            </div>
          )}

          {user.last_name && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <User className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Last Name</p>
                <p className="text-sm text-muted-foreground">{user.last_name}</p>
              </div>
            </div>
          )}

          {user.date_joined && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Joined</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(user.date_joined).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};