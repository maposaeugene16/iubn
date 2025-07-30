-- Create courses table to store course information
CREATE TABLE public.courses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  tier TEXT NOT NULL CHECK (tier IN ('basic', 'premium')),
  lessons INTEGER,
  duration TEXT,
  level TEXT,
  topics TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create course enrollments table
CREATE TABLE public.course_enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- Enable RLS on both tables
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;

-- RLS policies for courses (public read access)
CREATE POLICY "Anyone can view courses" 
ON public.courses 
FOR SELECT 
USING (true);

-- RLS policies for course enrollments
CREATE POLICY "Users can view their own enrollments" 
ON public.course_enrollments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own enrollments" 
ON public.course_enrollments 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own enrollments" 
ON public.course_enrollments 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_courses_updated_at
BEFORE UPDATE ON public.courses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_course_enrollments_updated_at
BEFORE UPDATE ON public.course_enrollments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert initial course data
INSERT INTO public.courses (title, description, tier, lessons, duration, level, topics) VALUES
('Foundation Business Skills', 'Essential skills every entrepreneur needs to build a solid business foundation.', 'basic', 12, '4 weeks', 'Beginner', '{"Business Planning", "Market Research", "Legal Basics", "Team Building"}'),
('Sales & Marketing for Rapid Growth', 'Proven strategies to accelerate your business growth and customer acquisition.', 'basic', 15, '5 weeks', 'Intermediate', '{"Digital Marketing", "Sales Funnels", "Customer Retention", "Brand Building"}'),
('Financial Management & Mindset', 'Master financial planning and develop the entrepreneurial mindset for success.', 'basic', 10, '3 weeks', 'Beginner', '{"Budgeting", "Cash Flow", "Investment Basics", "Mindset Development"}'),
('One-on-One Support', 'Personal mentorship sessions tailored to your specific business challenges.', 'basic', NULL, 'Ongoing', 'All Levels', '{"Personal Guidance", "Problem Solving", "Strategy Sessions", "Accountability"}'),
('Investment 101', 'Master the fundamentals of investing and portfolio management.', 'premium', 20, '6 weeks', 'Intermediate', '{"Portfolio Theory", "Risk Management", "Asset Classes", "Market Analysis"}'),
('Stock Market Investing', 'Advanced strategies for building wealth through equity investments.', 'premium', 25, '8 weeks', 'Advanced', '{"Technical Analysis", "Fundamental Analysis", "Options Trading", "Risk Management"}'),
('Agriculture Investment', 'Explore opportunities in agricultural technology and sustainable farming.', 'premium', 18, '6 weeks', 'Intermediate', '{"AgTech Trends", "Sustainable Farming", "Supply Chain", "Market Opportunities"}'),
('Technology Investing', 'Navigate the tech landscape and identify breakthrough investment opportunities.', 'premium', 22, '7 weeks', 'Advanced', '{"Tech Trends", "Startup Evaluation", "Due Diligence", "Exit Strategies"}'),
('Digital & Online Ventures', 'Content creation, digital products, and online service businesses.', 'premium', 30, '10 weeks', 'Intermediate', '{"Content Strategy", "Digital Products", "Online Marketing", "Monetization"}'),
('E-commerce & Reselling', 'Build profitable online retail and reselling businesses.', 'premium', 16, '5 weeks', 'Beginner', '{"Platform Selection", "Product Sourcing", "Marketing", "Fulfillment"}');