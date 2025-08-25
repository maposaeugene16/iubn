import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'super_admin' | 'admin' | 'instructor' | 'user' | null;

export const useAdminAuth = () => {
  const { user, loading } = useAuth();
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!user) {
        setUserRole(null);
        setRoleLoading(false);
        return;
      }

      try {
        // Check if super admin email
        if (user.email === 'tracey.project01@gmail.com') {
          // Ensure super admin role exists
          const { data: existingRole } = await supabase
            .from('user_roles')
            .select('*')
            .eq('user_id', user.id)
            .eq('role', 'super_admin')
            .maybeSingle();

          if (!existingRole) {
            await supabase
              .from('user_roles')
              .insert({
                user_id: user.id,
                role: 'super_admin'
              });
          }
          setUserRole('super_admin');
        } else {
          // Fetch user role from database
          const { data, error } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .maybeSingle();

          if (error) {
            console.error('Error fetching user role:', error);
            setUserRole('user');
          } else {
            setUserRole(data?.role || 'user');
          }
        }
      } catch (error) {
        console.error('Error in fetchUserRole:', error);
        setUserRole('user');
      } finally {
        setRoleLoading(false);
      }
    };

    fetchUserRole();
  }, [user]);

  const isAdmin = userRole === 'super_admin' || userRole === 'admin';
  const isSuperAdmin = userRole === 'super_admin';
  const isInstructor = userRole === 'instructor' || isAdmin;

  return {
    userRole,
    isAdmin,
    isSuperAdmin,
    isInstructor,
    roleLoading: loading || roleLoading
  };
};