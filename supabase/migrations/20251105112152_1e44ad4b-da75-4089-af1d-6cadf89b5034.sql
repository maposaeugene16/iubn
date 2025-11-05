-- Drop the problematic unique constraint that includes status
ALTER TABLE public.mentorship_requests
DROP CONSTRAINT IF EXISTS unique_pending_mentorship_request;

-- Add a partial unique index that only prevents duplicate pending requests
-- This allows the same mentee-mentor pair to have multiple requests with different statuses
CREATE UNIQUE INDEX unique_pending_mentorship_request_idx 
ON public.mentorship_requests (mentee_id, mentor_id) 
WHERE status = 'pending';