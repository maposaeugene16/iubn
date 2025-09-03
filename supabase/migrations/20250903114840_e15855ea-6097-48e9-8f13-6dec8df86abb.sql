-- Create services table for admin management
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  business_value TEXT NOT NULL DEFAULT 'basic' CHECK (business_value IN ('basic', 'premium', 'enterprise')),
  icon TEXT,
  route TEXT NOT NULL,
  features TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- Create policies for services
CREATE POLICY "Admins can manage all services" 
ON public.services 
FOR ALL 
USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view active services" 
ON public.services 
FOR SELECT 
USING (is_active = true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_services_updated_at
BEFORE UPDATE ON public.services
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default services
INSERT INTO public.services (name, description, business_value, icon, route, features) VALUES
('Webinars', 'Live and recorded educational sessions for business growth', 'basic', 'Video', 'webinars', ARRAY['Live sessions', 'Recorded content', 'Q&A sessions']),
('Mentorship', 'Connect with experienced business mentors', 'premium', 'Users', 'mentorship', ARRAY['1-on-1 sessions', 'Expert guidance', 'Industry insights']),
('Sourcing', 'Global product sourcing and procurement services', 'premium', 'Package', 'sourcing', ARRAY['Global suppliers', 'Quality verification', 'Logistics support']),
('Marketplace', 'Buy and sell business products and services', 'basic', 'ShoppingCart', 'marketplace', ARRAY['Product listings', 'Secure transactions', 'Reviews & ratings']),
('Equity', 'Investment and equity trading platform', 'enterprise', 'TrendingUp', 'equity', ARRAY['Company investments', 'Equity trading', 'Financial analysis']);