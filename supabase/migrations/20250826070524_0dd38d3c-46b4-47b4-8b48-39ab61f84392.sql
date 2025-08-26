-- Create storage buckets for video uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('lesson-videos', 'lesson-videos', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('admin-uploads', 'admin-uploads', true);

-- Create policies for lesson videos
CREATE POLICY "Admins can upload lesson videos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'lesson-videos' 
  AND has_role(auth.uid(), 'super_admin'::app_role) 
  OR has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'instructor'::app_role)
);

CREATE POLICY "Anyone can view lesson videos" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'lesson-videos');

CREATE POLICY "Admins can update lesson videos" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'lesson-videos' 
  AND has_role(auth.uid(), 'super_admin'::app_role) 
  OR has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'instructor'::app_role)
);

CREATE POLICY "Admins can delete lesson videos" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'lesson-videos' 
  AND has_role(auth.uid(), 'super_admin'::app_role) 
  OR has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'instructor'::app_role)
);

-- Admin uploads policies
CREATE POLICY "Admins can upload to admin bucket" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'admin-uploads' 
  AND has_role(auth.uid(), 'super_admin'::app_role) 
  OR has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can view admin uploads" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'admin-uploads' 
  AND has_role(auth.uid(), 'super_admin'::app_role) 
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- Create video conferencing table
CREATE TABLE public.video_conferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  meeting_url TEXT NOT NULL,
  meeting_id TEXT,
  passcode TEXT,
  scheduled_at TIMESTAMP WITH TIME ZONE,
  duration_minutes INTEGER DEFAULT 60,
  created_by UUID NOT NULL,
  is_active BOOLEAN DEFAULT true,
  max_participants INTEGER DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for video conferences
ALTER TABLE public.video_conferences ENABLE ROW LEVEL SECURITY;

-- Policies for video conferences
CREATE POLICY "Admins can manage all conferences" 
ON public.video_conferences 
FOR ALL 
USING (
  has_role(auth.uid(), 'super_admin'::app_role) 
  OR has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'instructor'::app_role)
);

CREATE POLICY "Users can view active conferences" 
ON public.video_conferences 
FOR SELECT 
USING (is_active = true);

-- Add video_file_url to lessons table for uploaded videos
ALTER TABLE public.lessons 
ADD COLUMN video_file_url TEXT,
ADD COLUMN video_file_name TEXT,
ADD COLUMN video_file_size BIGINT;

-- Create trigger for video conferences timestamps
CREATE TRIGGER update_video_conferences_updated_at
BEFORE UPDATE ON public.video_conferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();