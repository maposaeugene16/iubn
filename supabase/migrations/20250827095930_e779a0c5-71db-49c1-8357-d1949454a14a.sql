-- Fix RLS policy for video_conferences to allow any authenticated user to create conferences
-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Admins can manage all conferences" ON public.video_conferences;

-- Create new policies that allow any authenticated user to create conferences
-- but still restrict management to admins
CREATE POLICY "Anyone can create conferences" 
ON public.video_conferences 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Creators can update their own conferences" 
ON public.video_conferences 
FOR UPDATE 
TO authenticated
USING (auth.uid() = created_by);

CREATE POLICY "Creators can delete their own conferences" 
ON public.video_conferences 
FOR DELETE 
TO authenticated
USING (auth.uid() = created_by);

CREATE POLICY "Admins can manage all conferences" 
ON public.video_conferences 
FOR ALL 
TO authenticated
USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'instructor'::app_role));

-- Ensure any authenticated user can view active conferences
DROP POLICY IF EXISTS "Users can view active conferences" ON public.video_conferences;
CREATE POLICY "Users can view active conferences" 
ON public.video_conferences 
FOR SELECT 
TO authenticated
USING (is_active = true);