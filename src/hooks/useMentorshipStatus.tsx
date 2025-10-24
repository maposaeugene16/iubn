import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface MentorStatus {
  isApplied: boolean;
  isVerified: boolean;
  mentorId?: string;
}

interface MentorshipRequestStatus {
  mentorId: string;
  status: 'approved' | 'pending' | 'rejected' | null;
  requestId?: string;
}

export const useMentorStatus = () => {
  const { user } = useAuth();
  const [mentorStatus, setMentorStatus] = useState<MentorStatus>({
    isApplied: false,
    isVerified: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    fetchMentorStatus();

    // Subscribe to real-time changes
    const channel = supabase
      .channel(`mentor-status-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mentors',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchMentorStatus();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchMentorStatus = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('mentors')
        .select('id, is_verified')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setMentorStatus({
          isApplied: true,
          isVerified: data.is_verified,
          mentorId: data.id
        });
      } else {
        setMentorStatus({
          isApplied: false,
          isVerified: false
        });
      }
    } catch (error) {
      console.error('Error fetching mentor status:', error);
    } finally {
      setLoading(false);
    }
  };

  return { mentorStatus, loading, refetch: fetchMentorStatus };
};

export const useMentorshipRequestStatus = (mentorId: string) => {
  const { user } = useAuth();
  const [status, setStatus] = useState<MentorshipRequestStatus>({
    mentorId,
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
      .channel(`mentorship-request-${user.id}-${mentorId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mentorship_requests',
          filter: `mentee_id=eq.${user.id}`
        },
        () => {
          fetchStatus();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, mentorId]);

  const fetchStatus = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('mentorship_requests')
        .select('id, status')
        .eq('mentor_id', mentorId)
        .eq('mentee_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setStatus({
          mentorId,
          status: data.status as 'approved' | 'pending' | 'rejected',
          requestId: data.id
        });
      } else {
        setStatus({
          mentorId,
          status: null
        });
      }
    } catch (error) {
      console.error('Error fetching mentorship request status:', error);
    } finally {
      setLoading(false);
    }
  };

  return { status: status.status, loading, refetch: fetchStatus };
};
