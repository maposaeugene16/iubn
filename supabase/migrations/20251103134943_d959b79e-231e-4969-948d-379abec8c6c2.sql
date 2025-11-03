-- Create club message comments table
CREATE TABLE public.club_message_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL,
  club_id UUID NOT NULL,
  user_id UUID NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.club_message_comments ENABLE ROW LEVEL SECURITY;

-- Approved club members can view comments
CREATE POLICY "Approved members can view club message comments"
ON public.club_message_comments
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM club_memberships
    WHERE club_memberships.club_id = club_message_comments.club_id
      AND club_memberships.user_id = auth.uid()
      AND club_memberships.status = 'approved'
  )
);

-- Approved club members can add comments
CREATE POLICY "Approved members can add club message comments"
ON public.club_message_comments
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1
    FROM club_memberships
    WHERE club_memberships.club_id = club_message_comments.club_id
      AND club_memberships.user_id = auth.uid()
      AND club_memberships.status = 'approved'
  )
);

-- Users can update their own comments
CREATE POLICY "Users can update their own comments"
ON public.club_message_comments
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own comments
CREATE POLICY "Users can delete their own comments"
ON public.club_message_comments
FOR DELETE
USING (auth.uid() = user_id);

-- Admins can manage all comments
CREATE POLICY "Admins can manage all club message comments"
ON public.club_message_comments
FOR ALL
USING (
  has_role(auth.uid(), 'super_admin'::app_role) 
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- Add trigger for updated_at
CREATE TRIGGER update_club_message_comments_updated_at
BEFORE UPDATE ON public.club_message_comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for comments
ALTER PUBLICATION supabase_realtime ADD TABLE public.club_message_comments;