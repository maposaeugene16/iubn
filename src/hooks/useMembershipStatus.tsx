import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface MembershipStatus {
  clubId: string;
  status: 'approved' | 'pending' | 'rejected' | null;
  membershipId?: string;
}

export const useMembershipStatus = (clubId: string) => {
  const { user } = useAuth();
  const [status, setStatus] = useState<MembershipStatus>({
    clubId,
    status: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    fetchStatus();

    // Subscribe to real-time changes
    const channel = supabase
      .channel(`membership-${user.id}-${clubId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'club_memberships',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchStatus();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, clubId]);

  const fetchStatus = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('club_memberships')
        .select('id, status')
        .eq('club_id', clubId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setStatus({
          clubId,
          status: data.status as 'approved' | 'pending' | 'rejected',
          membershipId: data.id
        });
      } else {
        setStatus({
          clubId,
          status: null
        });
      }
    } catch (error) {
      console.error('Error fetching membership status:', error);
    } finally {
      setLoading(false);
    }
  };

  return { status: status.status, loading, refetch: fetchStatus };
};
