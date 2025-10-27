-- Enable realtime for club_memberships table (if not already added)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND tablename = 'club_memberships'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE club_memberships;
    END IF;
END $$;

-- Enable realtime for mentorship_requests table (if not already added)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND tablename = 'mentorship_requests'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE mentorship_requests;
    END IF;
END $$;

-- Enable realtime for mentors table (if not already added)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND tablename = 'mentors'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE mentors;
    END IF;
END $$;

-- Set replica identity to full for better realtime tracking
ALTER TABLE club_memberships REPLICA IDENTITY FULL;
ALTER TABLE mentorship_requests REPLICA IDENTITY FULL;
ALTER TABLE mentors REPLICA IDENTITY FULL;