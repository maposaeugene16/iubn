-- Create club messages table for real-time chat
CREATE TABLE public.club_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id uuid NOT NULL REFERENCES public.business_clubs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  message text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.club_messages ENABLE ROW LEVEL SECURITY;

-- Only approved club members can view messages
CREATE POLICY "Approved members can view club messages"
ON public.club_messages
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.club_memberships
    WHERE club_memberships.club_id = club_messages.club_id
      AND club_memberships.user_id = auth.uid()
      AND club_memberships.status = 'approved'
  )
);

-- Only approved club members can send messages
CREATE POLICY "Approved members can send club messages"
ON public.club_messages
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM public.club_memberships
    WHERE club_memberships.club_id = club_messages.club_id
      AND club_memberships.user_id = auth.uid()
      AND club_memberships.status = 'approved'
  )
);

-- Admins can manage all messages
CREATE POLICY "Admins can manage all club messages"
ON public.club_messages
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'super_admin'::app_role) OR 
  has_role(auth.uid(), 'admin'::app_role)
);

-- Add updated_at trigger
CREATE TRIGGER update_club_messages_updated_at
BEFORE UPDATE ON public.club_messages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for club messages
ALTER TABLE public.club_messages REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.club_messages;