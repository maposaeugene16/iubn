-- Create page_visitors table to track home page visits
CREATE TABLE public.page_visitors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  visitor_ip TEXT,
  user_agent TEXT,
  referrer TEXT,
  visited_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  session_id TEXT
);

-- Enable RLS
ALTER TABLE public.page_visitors ENABLE ROW LEVEL SECURITY;

-- Create policies for page_visitors
CREATE POLICY "Admins can view all visitor data"
ON public.page_visitors
FOR SELECT
USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Add a table for recorded webinars
CREATE TABLE public.recorded_webinars (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conference_id UUID REFERENCES public.video_conferences(id) ON DELETE CASCADE,
  recording_url TEXT NOT NULL,
  recording_file_name TEXT,
  recording_duration_minutes INTEGER,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  description TEXT,
  is_published BOOLEAN DEFAULT false
);

-- Enable RLS
ALTER TABLE public.recorded_webinars ENABLE ROW LEVEL SECURITY;

-- Create policies for recorded_webinars
CREATE POLICY "Admins can manage all recordings"
ON public.recorded_webinars
FOR ALL
USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view published recordings"
ON public.recorded_webinars
FOR SELECT
USING (is_published = true);

-- Create trigger for automatic timestamp updates on recorded_webinars
CREATE TRIGGER update_recorded_webinars_updated_at
BEFORE UPDATE ON public.recorded_webinars
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();