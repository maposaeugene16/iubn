import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

const usePageTracking = () => {
  useEffect(() => {
    const trackPageVisit = async () => {
      try {
        // Generate a session ID if one doesn't exist
        let sessionId = sessionStorage.getItem('visitor_session_id');
        if (!sessionId) {
          sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          sessionStorage.setItem('visitor_session_id', sessionId);
        }

        // Get visitor information
        const visitorData = {
          visitor_ip: null, // Can't get real IP from client-side
          user_agent: navigator.userAgent,
          referrer: document.referrer || null,
          session_id: sessionId,
          visited_at: new Date().toISOString()
        };

        // Track the visit
        const { error } = await supabase
          .from('page_visitors')
          .insert([visitorData]);

        if (error) {
          console.error('Error tracking page visit:', error);
        }
      } catch (error) {
        console.error('Error in page tracking:', error);
      }
    };

    // Track visit after a short delay to ensure page is loaded
    const timer = setTimeout(trackPageVisit, 1000);

    return () => clearTimeout(timer);
  }, []);
};

export default usePageTracking;