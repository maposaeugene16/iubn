-- Create table for system settings (themes and content)
CREATE TABLE public.system_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL,
  setting_type TEXT NOT NULL CHECK (setting_type IN ('theme', 'content', 'layout')),
  section TEXT NOT NULL, -- homepage, services, courses, etc.
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage all system settings" 
ON public.system_settings 
FOR ALL 
USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view system settings" 
ON public.system_settings 
FOR SELECT 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_system_settings_updated_at
BEFORE UPDATE ON public.system_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default system settings
INSERT INTO public.system_settings (setting_key, setting_value, setting_type, section) VALUES
-- Homepage content
('hero_title', '"Empowering Your Business Journey"', 'content', 'homepage'),
('hero_subtitle', '"Connect, Learn, and Grow with our comprehensive business platform"', 'content', 'homepage'),
('hero_cta_text', '"Get Started Today"', 'content', 'homepage'),

-- Services content
('services_title', '"Our Services"', 'content', 'services'),
('services_subtitle', '"Comprehensive solutions for your business needs"', 'content', 'services'),

-- Courses content
('courses_title', '"Business Courses"', 'content', 'courses'),
('courses_subtitle', '"Learn from industry experts"', 'content', 'courses'),

-- About content
('about_title', '"About Us"', 'content', 'about'),
('about_description', '"We are dedicated to empowering businesses through education, mentorship, and innovative solutions."', 'content', 'about'),

-- Contact content
('contact_title', '"Contact Us"', 'content', 'contact'),
('contact_subtitle', '"Get in touch with our team"', 'content', 'contact'),

-- Theme settings
('primary_color', '"220 20% 20%"', 'theme', 'global'),
('secondary_color', '"45 100% 50%"', 'theme', 'global'),
('gold_color', '"45 100% 50%"', 'theme', 'global'),
('background_color', '"0 0% 100%"', 'theme', 'global'),
('text_color', '"0 0% 0%"', 'theme', 'global'),

-- Navigation
('nav_home_text', '"Home"', 'content', 'navigation'),
('nav_services_text', '"Services"', 'content', 'navigation'),
('nav_courses_text', '"Courses"', 'content', 'navigation'),
('nav_about_text', '"About"', 'content', 'navigation'),
('nav_contact_text', '"Contact"', 'content', 'navigation');