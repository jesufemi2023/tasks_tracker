import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Camera, Save, X } from 'lucide-react';
import { useProfileStore } from '@/store/profileStore';
import type { User, ProfileUpdateFormData } from '@/types';

const profileUpdateSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  full_name: z.string().optional(),
  phone_number: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').optional().or(z.literal('')),
});

interface ProfileEditFormProps {
  user: User | null;
  onSuccess: () => void;
  onCancel: () => void;
  isLoading: boolean;
}

export const ProfileEditForm = ({ user, onSuccess, onCancel, isLoading }: ProfileEditFormProps) => {
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatar || null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { updateProfile } = useProfileStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<Omit<ProfileUpdateFormData, 'avatar'>>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      email: user?.email || '',
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      full_name: user?.full_name || '',
      phone_number: user?.phone_number || '',
      password: '',
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: Omit<ProfileUpdateFormData, 'avatar'>) => {
    try {
      const formData: ProfileUpdateFormData = {
        ...data,
        avatar: avatarFile,
      };

      // Remove empty strings and undefined values
      Object.keys(formData).forEach(key => {
        const value = formData[key as keyof ProfileUpdateFormData];
        if (value === '' || value === undefined) {
          delete formData[key as keyof ProfileUpdateFormData];
        }
      });

      await updateProfile(formData);
      onSuccess();
    } catch (error) {
      // Error is handled by the store
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = watch('full_name') || 
    (watch('first_name') && watch('last_name') ? `${watch('first_name')} ${watch('last_name')}` : '') ||
    watch('email')?.split('@')[0] || 'User';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Avatar Upload */}
      <div className="flex items-center gap-6">
        <div className="relative">
          <Avatar className="w-20 h-20">
            <AvatarImage src={avatarPreview || undefined} alt={displayName} />
            <AvatarFallback className="text-lg font-semibold bg-gradient-primary text-primary-foreground">
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors"
          >
            <Camera className="w-4 h-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Profile Picture</h3>
          <p className="text-sm text-muted-foreground">Click the camera icon to upload a new avatar</p>
        </div>
      </div>

      <Separator />

      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="font-semibold text-foreground">Basic Information</h3>
        
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="first_name">First Name</Label>
            <Input
              id="first_name"
              placeholder="Enter first name"
              {...register('first_name')}
            />
            {errors.first_name && (
              <p className="text-sm text-destructive">{errors.first_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="last_name">Last Name</Label>
            <Input
              id="last_name"
              placeholder="Enter last name"
              {...register('last_name')}
            />
            {errors.last_name && (
              <p className="text-sm text-destructive">{errors.last_name.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="full_name">Full Name</Label>
          <Input
            id="full_name"
            placeholder="Enter full name"
            {...register('full_name')}
          />
          {errors.full_name && (
            <p className="text-sm text-destructive">{errors.full_name.message}</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Contact Information */}
      <div className="space-y-4">
        <h3 className="font-semibold text-foreground">Contact Information</h3>
        
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter email address"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Changing your email may require verification
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone_number">Phone Number</Label>
          <Input
            id="phone_number"
            placeholder="Enter phone number"
            {...register('phone_number')}
          />
          {errors.phone_number && (
            <p className="text-sm text-destructive">{errors.phone_number.message}</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Password Update */}
      <div className="space-y-4">
        <h3 className="font-semibold text-foreground">Password (Optional)</h3>
        
        <div className="space-y-2">
          <Label htmlFor="password">New Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Leave blank to keep current password"
            {...register('password')}
          />
          {errors.password && (
            <p className="text-sm text-destructive">{errors.password.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Only enter a password if you want to change it
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-6">
        <Button type="submit" disabled={isLoading} className="flex items-center gap-2">
          <Save className="w-4 h-4" />
          {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex items-center gap-2">
          <X className="w-4 h-4" />
          Cancel
        </Button>
      </div>
    </form>
  );
};