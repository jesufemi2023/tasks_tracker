import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CheckCircle, User, Edit, Mail, Phone, Calendar, ArrowLeft, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosClient from '@/api/axiosClient';

const Profile: React.FC = () => {
  const { user, updateUser, refreshUserProfile } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    full_name: user?.full_name || '',
    phone_number: user?.phone_number || '',
    email: user?.email || '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (editFormData.email && !/\S+@\S+\.\S+/.test(editFormData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (editFormData.phone_number && !/^\+?[\d\s\-\(\)]{10,}$/.test(editFormData.phone_number)) {
      newErrors.phone_number = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Prepare data (only include fields that have values)
      const updateData: any = {};
      if (editFormData.full_name.trim()) updateData.full_name = editFormData.full_name.trim();
      if (editFormData.phone_number.trim()) updateData.phone_number = editFormData.phone_number.trim();
      if (editFormData.email.trim() && editFormData.email !== user?.email) {
        updateData.email = editFormData.email.trim();
      }

      await axiosClient.put('/users/profile-update/', updateData);
      
      // Refresh user profile to get updated data
      await refreshUserProfile();
      
      toast.success('Profile updated successfully.');
      setIsEditModalOpen(false);
    } catch (error: any) {
      const errorData = error.response?.data;
      let errorMessage = 'Failed to update profile. Please try again.';

      if (errorData) {
        // Handle field-specific errors
        if (errorData.email) {
          errorMessage = Array.isArray(errorData.email) ? errorData.email[0] : errorData.email;
        } else if (errorData.phone_number) {
          errorMessage = Array.isArray(errorData.phone_number) ? errorData.phone_number[0] : errorData.phone_number;
        } else if (errorData.detail || errorData.message) {
          errorMessage = errorData.detail || errorData.message;
        }
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = () => {
    setEditFormData({
      full_name: user?.full_name || '',
      phone_number: user?.phone_number || '',
      email: user?.email || '',
    });
    setErrors({});
    setIsEditModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <div className="w-px h-6 bg-border" />
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-xl font-bold font-heading">Profile Settings</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 max-w-2xl">
        <div className="animate-fade-in space-y-6">
          {/* Profile Overview */}
          <Card className="card-elevated border-0">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3">
                  <User className="w-5 h-5" />
                  Profile Information
                </CardTitle>
                <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" onClick={openEditModal}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Profile</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                      {/* Full Name */}
                      <div className="space-y-2">
                        <Label htmlFor="edit_full_name">Full Name</Label>
                        <Input
                          id="edit_full_name"
                          name="full_name"
                          value={editFormData.full_name}
                          onChange={handleEditChange}
                          placeholder="Enter your full name"
                          className="input-field"
                        />
                      </div>

                      {/* Email */}
                      <div className="space-y-2">
                        <Label htmlFor="edit_email">Email Address</Label>
                        <Input
                          id="edit_email"
                          name="email"
                          type="email"
                          value={editFormData.email}
                          onChange={handleEditChange}
                          placeholder="Enter your email"
                          className="input-field"
                        />
                        {errors.email && (
                          <p className="text-sm text-destructive">{errors.email}</p>
                        )}
                        {editFormData.email !== user?.email && (
                          <p className="text-xs text-warning">
                            Changing your email will require re-verification
                          </p>
                        )}
                      </div>

                      {/* Phone Number */}
                      <div className="space-y-2">
                        <Label htmlFor="edit_phone_number">Phone Number</Label>
                        <Input
                          id="edit_phone_number"
                          name="phone_number"
                          value={editFormData.phone_number}
                          onChange={handleEditChange}
                          placeholder="Enter your phone number"
                          className="input-field"
                        />
                        {errors.phone_number && (
                          <p className="text-sm text-destructive">{errors.phone_number}</p>
                        )}
                      </div>

                      <div className="flex gap-3 pt-4">
                        <Button
                          type="submit"
                          variant="hero"
                          disabled={loading}
                          className="flex-1"
                        >
                          {loading ? (
                            <LoadingSpinner size="small" />
                          ) : (
                            <>
                              <Save className="w-4 h-4 mr-2" />
                              Save Changes
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsEditModalOpen(false)}
                          disabled={loading}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* User Avatar */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">
                      {user?.full_name || 'User'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Task Tracker Pro Member
                    </p>
                  </div>
                </div>

                {/* Profile Fields */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Email</p>
                        <p className="text-sm text-muted-foreground">{user?.email}</p>
                      </div>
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

                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Full Name</p>
                        <p className="text-sm text-muted-foreground">
                          {user?.full_name || 'Not provided'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Phone Number</p>
                        <p className="text-sm text-muted-foreground">
                          {user?.phone_number || 'Not provided'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Member Since</p>
                        <p className="text-sm text-muted-foreground">
                          {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          }) : 'Today'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* User ID */}
                <div className="bg-muted/50 rounded-xl p-4">
                  <p className="text-sm font-medium mb-1">User ID</p>
                  <code className="text-xs font-mono text-muted-foreground break-all">
                    {user?.id}
                  </code>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Email Verification Notice */}
          {!user?.is_email_verified && (
            <Card className="border-warning/20 bg-warning/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-warning" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-warning mb-2">
                      Email Verification Required
                    </h3>
                    <p className="text-sm text-warning/80 mb-4">
                      Your email address is not verified. Some features may be limited until you verify your email address.
                    </p>
                    <Link to="/resend-verification">
                      <Button variant="warning" size="sm">
                        Resend Verification Email
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default Profile;