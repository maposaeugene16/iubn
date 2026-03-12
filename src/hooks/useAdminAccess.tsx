import { useAdminAuth } from './useAdminAuth';
import { useAuth } from './useAuth';

export const useAdminAccess = () => {
  const { isAdmin, isSuperAdmin, isInstructor } = useAdminAuth();
  const { user, profile } = useAuth();

  // Admin access bypasses premium restrictions
  const hasPremiumAccess = () => {
    return isAdmin || isSuperAdmin || isInstructor || profile?.business_tier === 'premium' || profile?.business_tier === 'enterprise';
  };

  // Check if user has access to specific features
  const hasFeatureAccess = (feature: string) => {
    // Admin always has access
    if (isAdmin || isSuperAdmin || isInstructor) {
      return true;
    }

    // Feature-specific access control
    switch (feature) {
      case 'video_conferencing':
        return hasPremiumAccess();
      case 'advanced_courses':
        return hasPremiumAccess();
      case 'unlimited_storage':
        return hasPremiumAccess();
      case 'analytics':
        return hasPremiumAccess();
      case 'priority_support':
        return hasPremiumAccess();
      default:
        return true; // Basic features available to all users
    }
  };

  // Check if user can access admin features
  const canAccessAdminPanel = () => {
    return isAdmin || isSuperAdmin || isInstructor;
  };

  // Check if user can manage other users
  const canManageUsers = () => {
    return isSuperAdmin;
  };

  // Check if user can manage courses and lessons
  const canManageContent = () => {
    return isAdmin || isSuperAdmin || isInstructor;
  };

  // Check if user can create webinars
  const canCreateWebinars = () => {
    return isAdmin || isSuperAdmin || isInstructor || hasPremiumAccess();
  };

  // Check if user can upload videos
  const canUploadVideos = () => {
    return isAdmin || isSuperAdmin || isInstructor;
  };

  return {
    isAdmin,
    isSuperAdmin,
    isInstructor,
    hasPremiumAccess: hasPremiumAccess(),
    hasFeatureAccess,
    canAccessAdminPanel: canAccessAdminPanel(),
    canManageUsers: canManageUsers(),
    canManageContent: canManageContent(),
    canCreateWebinars: canCreateWebinars(),
    canUploadVideos: canUploadVideos()
  };
};