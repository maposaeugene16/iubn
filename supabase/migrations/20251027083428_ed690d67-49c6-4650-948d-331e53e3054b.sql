-- Grant super_admin role to tracey.project01@gmail.com
-- First, find the user_id (it's 0b29f2c6-09d4-47a2-a082-289464cda98f from our query)
INSERT INTO public.user_roles (user_id, role)
VALUES ('0b29f2c6-09d4-47a2-a082-289464cda98f', 'super_admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Also update the club membership to approved status for this specific case
UPDATE public.club_memberships
SET status = 'approved', joined_at = NOW()
WHERE id = 'd0982daf-e8bf-4233-9c15-41e7d2fc8ba5' AND status = 'pending';