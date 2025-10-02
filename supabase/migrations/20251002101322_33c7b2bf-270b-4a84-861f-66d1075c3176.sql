-- Fix page_visitors RLS policy to allow inserts
CREATE POLICY "Allow anonymous page visit tracking" 
ON public.page_visitors 
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Also check if we have proper club memberships table setup
-- The issue might be that approved club memberships aren't being processed correctly