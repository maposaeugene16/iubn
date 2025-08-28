-- Create tables for Mentorship and Club Formation
CREATE TABLE public.business_clubs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  industry TEXT,
  max_members INTEGER DEFAULT 50,
  created_by UUID NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.club_memberships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  club_id UUID NOT NULL REFERENCES public.business_clubs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.mentors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  expertise TEXT[],
  experience_years INTEGER,
  industry TEXT,
  bio TEXT,
  is_verified BOOLEAN DEFAULT false,
  hourly_rate DECIMAL(10,2),
  availability TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.mentorship_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentee_id UUID NOT NULL,
  mentor_id UUID NOT NULL REFERENCES public.mentors(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create tables for International Sourcing
CREATE TABLE public.sourcing_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  origin_country TEXT,
  supplier_info JSONB,
  price_range TEXT,
  minimum_order INTEGER,
  images TEXT[],
  is_available BOOLEAN DEFAULT true,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.sourcing_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.sourcing_products(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL,
  quantity INTEGER NOT NULL,
  total_price DECIMAL(12,2),
  delivery_address TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  order_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create tables for E-commerce Marketplace
CREATE TABLE public.marketplace_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INTEGER DEFAULT 0,
  images TEXT[],
  shipping_info JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.marketplace_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  buyer_id UUID NOT NULL,
  seller_id UUID NOT NULL,
  product_id UUID NOT NULL REFERENCES public.marketplace_products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  total_amount DECIMAL(12,2),
  shipping_address TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create tables for Equity Fundraising
CREATE TABLE public.companies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  industry TEXT,
  valuation DECIMAL(15,2),
  total_shares INTEGER,
  available_shares INTEGER,
  share_price DECIMAL(10,2),
  pitch_deck_url TEXT,
  financial_documents JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.equity_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL,
  seller_id UUID NOT NULL,
  shares_count INTEGER NOT NULL,
  price_per_share DECIMAL(10,2),
  total_amount DECIMAL(15,2),
  transaction_type TEXT CHECK (transaction_type IN ('purchase', 'sale')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.business_clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.club_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sourcing_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sourcing_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equity_transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for business_clubs
CREATE POLICY "Anyone can view active clubs" ON public.business_clubs FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage all clubs" ON public.business_clubs FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can create clubs" ON public.business_clubs FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Create RLS policies for club_memberships
CREATE POLICY "Users can view their memberships" ON public.club_memberships FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can request membership" ON public.club_memberships FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage memberships" ON public.club_memberships FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for mentors
CREATE POLICY "Anyone can view verified mentors" ON public.mentors FOR SELECT USING (is_verified = true);
CREATE POLICY "Users can register as mentors" ON public.mentors FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their mentor profile" ON public.mentors FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all mentors" ON public.mentors FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for mentorship_requests
CREATE POLICY "Users can view their mentorship requests" ON public.mentorship_requests FOR SELECT USING (auth.uid() = mentee_id OR auth.uid() = (SELECT user_id FROM public.mentors WHERE id = mentor_id));
CREATE POLICY "Users can create mentorship requests" ON public.mentorship_requests FOR INSERT WITH CHECK (auth.uid() = mentee_id);
CREATE POLICY "Mentors can update requests" ON public.mentorship_requests FOR UPDATE USING (auth.uid() = (SELECT user_id FROM public.mentors WHERE id = mentor_id));
CREATE POLICY "Admins can manage all requests" ON public.mentorship_requests FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for sourcing_products
CREATE POLICY "Anyone can view available sourcing products" ON public.sourcing_products FOR SELECT USING (is_available = true);
CREATE POLICY "Admins can manage all sourcing products" ON public.sourcing_products FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for sourcing_orders
CREATE POLICY "Users can view their sourcing orders" ON public.sourcing_orders FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Users can create sourcing orders" ON public.sourcing_orders FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Admins can manage all sourcing orders" ON public.sourcing_orders FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for marketplace_products
CREATE POLICY "Anyone can view active marketplace products" ON public.marketplace_products FOR SELECT USING (is_active = true);
CREATE POLICY "Users can manage their products" ON public.marketplace_products FOR ALL USING (auth.uid() = seller_id);
CREATE POLICY "Admins can manage all marketplace products" ON public.marketplace_products FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for marketplace_orders
CREATE POLICY "Users can view their marketplace orders" ON public.marketplace_orders FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Buyers can create orders" ON public.marketplace_orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Sellers can update order status" ON public.marketplace_orders FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Admins can manage all marketplace orders" ON public.marketplace_orders FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for companies
CREATE POLICY "Anyone can view active companies" ON public.companies FOR SELECT USING (is_active = true);
CREATE POLICY "Users can manage their companies" ON public.companies FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Admins can manage all companies" ON public.companies FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create RLS policies for equity_transactions
CREATE POLICY "Users can view their equity transactions" ON public.equity_transactions FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Users can create equity transactions" ON public.equity_transactions FOR INSERT WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Admins can manage all equity transactions" ON public.equity_transactions FOR ALL USING (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create triggers for updated_at columns
CREATE TRIGGER update_business_clubs_updated_at BEFORE UPDATE ON public.business_clubs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_mentors_updated_at BEFORE UPDATE ON public.mentors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_mentorship_requests_updated_at BEFORE UPDATE ON public.mentorship_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_sourcing_products_updated_at BEFORE UPDATE ON public.sourcing_products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_sourcing_orders_updated_at BEFORE UPDATE ON public.sourcing_orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_marketplace_products_updated_at BEFORE UPDATE ON public.marketplace_products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_marketplace_orders_updated_at BEFORE UPDATE ON public.marketplace_orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON public.companies FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_equity_transactions_updated_at BEFORE UPDATE ON public.equity_transactions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();