-- Approve all pending club membership requests
UPDATE public.club_memberships
SET status = 'approved', joined_at = now()
WHERE status = 'pending';

-- Approve all pending mentorship requests
UPDATE public.mentorship_requests
SET status = 'approved'
WHERE status = 'pending';