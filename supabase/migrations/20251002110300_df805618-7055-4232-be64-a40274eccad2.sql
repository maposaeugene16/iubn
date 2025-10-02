-- Clean up all club and mentorship data
DELETE FROM public.mentorship_requests;
DELETE FROM public.club_memberships;
DELETE FROM public.mentors;
DELETE FROM public.business_clubs;

-- Add unique constraints to prevent duplicate pending requests
ALTER TABLE public.club_memberships
ADD CONSTRAINT unique_pending_club_membership 
UNIQUE (user_id, club_id, status);

ALTER TABLE public.mentorship_requests
ADD CONSTRAINT unique_pending_mentorship_request 
UNIQUE (mentee_id, mentor_id, status);

-- Add unique constraint to prevent duplicate mentor applications
ALTER TABLE public.mentors
ADD CONSTRAINT unique_mentor_per_user 
UNIQUE (user_id);