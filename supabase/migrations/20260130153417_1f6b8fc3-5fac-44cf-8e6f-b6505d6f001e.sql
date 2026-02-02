-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'customer');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  name TEXT,
  role app_role DEFAULT 'customer' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create products table
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  image_url TEXT,
  in_stock BOOLEAN DEFAULT TRUE NOT NULL,
  specs JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  delivery_type TEXT DEFAULT 'standard' NOT NULL,
  payment_method TEXT DEFAULT 'COD' NOT NULL,
  status TEXT DEFAULT 'pending' NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  tracking_note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  delivered_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create order_items table
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create user_roles table for secure role checking
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (prevents recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Products: Anyone can view products (public catalog)
CREATE POLICY "Products are viewable by everyone"
  ON public.products FOR SELECT
  USING (true);

-- Products: Only admins can manage products
CREATE POLICY "Admins can manage products"
  ON public.products FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Profiles: Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Profiles: Users can update own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Profiles: Anyone can insert profile (for signup)
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Profiles: Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Orders: Customers can view their own orders
CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Orders: Anyone can create orders (guest checkout)
CREATE POLICY "Anyone can create orders"
  ON public.orders FOR INSERT
  WITH CHECK (true);

-- Orders: Customers can update their pending orders (cancel)
CREATE POLICY "Users can update own pending orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND status = 'pending');

-- Orders: Admins can view all orders
CREATE POLICY "Admins can view all orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Orders: Admins can update any order
CREATE POLICY "Admins can update all orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Orders: Admins can delete orders
CREATE POLICY "Admins can delete orders"
  ON public.orders FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Order items: Same access as parent order
CREATE POLICY "Users can view own order items"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o 
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

-- Order items: Anyone can create order items
CREATE POLICY "Anyone can create order items"
  ON public.order_items FOR INSERT
  WITH CHECK (true);

-- Order items: Admins can view all order items
CREATE POLICY "Admins can view all order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- User roles: Only admins can view roles
CREATE POLICY "Admins can view user roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- User roles: Only admins can manage roles
CREATE POLICY "Admins can manage user roles"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for new user profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample products
INSERT INTO public.products (name, slug, description, category, price, image_url, in_stock, specs) VALUES
('MonoCrystalline 550W Solar Panel', 'monocrystalline-550w-solar-panel', 'High-efficiency monocrystalline solar panel with 21% efficiency rating. Perfect for residential and commercial installations.', 'Solar Panels', 28999.00, 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800', true, '["550W Power Output", "21% Efficiency", "25 Year Warranty", "IP68 Rated", "Anti-reflective coating"]'::jsonb),
('Polycrystalline 400W Solar Panel', 'polycrystalline-400w-solar-panel', 'Cost-effective polycrystalline panel ideal for budget-conscious installations without compromising quality.', 'Solar Panels', 18999.00, 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?w=800', true, '["400W Power Output", "17% Efficiency", "20 Year Warranty", "Tempered Glass"]'::jsonb),
('Bifacial 600W Solar Panel', 'bifacial-600w-solar-panel', 'Advanced bifacial technology captures light from both sides for up to 30% more energy production.', 'Solar Panels', 42999.00, 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=800', true, '["600W Power Output", "Dual-sided Collection", "30% More Energy", "Premium Build"]'::jsonb),
('5kW Hybrid Inverter', '5kw-hybrid-inverter', 'Smart hybrid inverter with built-in MPPT charger. Seamlessly switches between grid, solar, and battery power.', 'Inverters', 85000.00, 'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?w=800', true, '["5kW Continuous Power", "Built-in MPPT", "WiFi Monitoring", "Hybrid Operation", "LCD Display"]'::jsonb),
('3kW Pure Sine Wave Inverter', '3kw-pure-sine-wave-inverter', 'Pure sine wave output for sensitive electronics. Ideal for home backup systems.', 'Inverters', 45000.00, 'https://images.unsplash.com/photo-1595437193398-f24279553f4f?w=800', true, '["3kW Output", "Pure Sine Wave", "Overload Protection", "Compact Design"]'::jsonb),
('10kW On-Grid Inverter', '10kw-on-grid-inverter', 'High-capacity grid-tie inverter for commercial solar installations with maximum efficiency.', 'Inverters', 125000.00, 'https://images.unsplash.com/photo-1584276433295-4b49a252e5a1?w=800', true, '["10kW Capacity", "98% Efficiency", "Grid-Tie Ready", "Remote Monitoring"]'::jsonb),
('Lithium 200Ah Battery', 'lithium-200ah-battery', 'Deep cycle lithium iron phosphate battery with 6000+ cycle life. Perfect for solar storage.', 'Batteries', 165000.00, 'https://images.unsplash.com/photo-1619641805634-98e5c12460e0?w=800', true, '["200Ah Capacity", "LiFePO4 Technology", "6000+ Cycles", "BMS Included", "10 Year Warranty"]'::jsonb),
('Tubular 150Ah Battery', 'tubular-150ah-battery', 'Reliable tubular lead-acid battery designed for solar applications with excellent charge retention.', 'Batteries', 32000.00, 'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?w=800', true, '["150Ah Capacity", "Tubular Technology", "Low Maintenance", "5 Year Warranty"]'::jsonb),
('AGM 100Ah Battery', 'agm-100ah-battery', 'Sealed AGM battery with zero maintenance. Ideal for off-grid systems.', 'Batteries', 24000.00, 'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?w=800', true, '["100Ah Capacity", "AGM Technology", "Maintenance-Free", "Deep Cycle"]'::jsonb),
('LED Bulb 15W Pack (10 pcs)', 'led-bulb-15w-pack', 'Energy-efficient LED bulbs with warm white light. Lasts up to 25,000 hours.', 'Bulbs', 1499.00, 'https://images.unsplash.com/photo-1532007942682-61f831c60c77?w=800', true, '["15W Each", "Warm White", "25,000 Hours", "Pack of 10"]'::jsonb),
('Smart LED Bulb 12W', 'smart-led-bulb-12w', 'WiFi-enabled smart LED bulb with app control. Change colors and brightness from your phone.', 'Bulbs', 899.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', true, '["12W Power", "WiFi Control", "16M Colors", "Voice Compatible"]'::jsonb),
('Solar DC Bulb 7W', 'solar-dc-bulb-7w', 'Direct DC operation bulb for solar systems. No inverter needed.', 'Bulbs', 299.00, 'https://images.unsplash.com/photo-1532007942682-61f831c60c77?w=800', true, '["7W DC Power", "12V Operation", "Direct Solar", "Long Life"]'::jsonb),
('Solar Cable 6mm (100m)', 'solar-cable-6mm-100m', 'UV-resistant double insulated solar cable. Rated for outdoor use.', 'Wiring', 8500.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', true, '["6mm² Cross-section", "100m Roll", "UV Resistant", "TUV Certified"]'::jsonb),
('MC4 Connectors Set (20 pairs)', 'mc4-connectors-set', 'Waterproof MC4 connectors for solar panel connections. Easy plug-and-play installation.', 'Wiring', 1200.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', true, '["20 Pairs", "IP67 Rated", "1000V DC", "30A Capacity"]'::jsonb),
('DC Circuit Breaker 32A', 'dc-circuit-breaker-32a', 'Solar-rated DC circuit breaker for system protection.', 'Wiring', 850.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', true, '["32A Rating", "1000V DC", "DIN Rail Mount", "Quick Disconnect"]'::jsonb),
('Solar Charge Controller 60A MPPT', 'solar-charge-controller-60a-mppt', 'Advanced MPPT charge controller with LCD display and multiple protection features.', 'Accessories', 12500.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', true, '["60A Capacity", "MPPT Technology", "LCD Display", "Multi-protection"]'::jsonb),
('Solar Panel Mounting Kit', 'solar-panel-mounting-kit', 'Complete aluminum mounting kit for 4 solar panels. Suitable for all roof types.', 'Accessories', 4500.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', true, '["For 4 Panels", "Aluminum Rails", "All Hardware", "Universal Fit"]'::jsonb),
('Solar Power Meter', 'solar-power-meter', 'Digital power meter for monitoring solar system performance.', 'Accessories', 2800.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', true, '["Digital Display", "Voltage/Current/Power", "Data Logging", "USB Export"]'::jsonb);

-- Create index for faster queries
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_slug ON public.products(slug);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_created_at ON public.orders(created_at);
CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);