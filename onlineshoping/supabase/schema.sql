-- Migration: Initial Schema for Online Shopping Application

-- 1. Create Products Table
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL,
  image_url TEXT,
  category TEXT NOT NULL,
  stock INT DEFAULT 50 NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  tryon_type TEXT,
  try_on_type TEXT,
  try_on_overlay_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Safely add tryon_type, try_on_type and try_on_overlay_url columns if table already exists
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='tryon_type') THEN
    ALTER TABLE public.products ADD COLUMN tryon_type TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='try_on_type') THEN
    ALTER TABLE public.products ADD COLUMN try_on_type TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='try_on_overlay_url') THEN
    ALTER TABLE public.products ADD COLUMN try_on_overlay_url TEXT;
  END IF;
END $$;

-- 2. Create Cart Items Table
CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  quantity INT DEFAULT 1 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.5 Create Wishlist Items Table
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, product_id)
);

-- 3. Create Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  status TEXT DEFAULT 'pending' NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  shipping_name TEXT,
  shipping_address TEXT,
  shipping_city TEXT,
  shipping_postal_code TEXT,
  shipping_phone TEXT,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Order Items Table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  quantity INT DEFAULT 1 NOT NULL,
  price NUMERIC(10, 2) NOT NULL
);

-- Row Level Security (RLS) Configuration

-- Enable RLS on all tables
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Products RLS Policy: Publicly Readable
DROP POLICY IF EXISTS "Products are publicly readable" ON public.products;
CREATE POLICY "Products are publicly readable" 
  ON public.products 
  FOR SELECT 
  USING (true);

-- Cart Items RLS Policy: Restrict to matching user_id or server anon requests
DROP POLICY IF EXISTS "Users can manage own cart items" ON public.cart_items;
CREATE POLICY "Users can manage own cart items" 
  ON public.cart_items 
  FOR ALL 
  USING (auth.uid()::text = user_id OR auth.role() = 'anon');

-- Wishlist Items RLS Policy: Restrict to matching user_id or server anon requests
DROP POLICY IF EXISTS "Users can manage own wishlist items" ON public.wishlist_items;
CREATE POLICY "Users can manage own wishlist items" 
  ON public.wishlist_items 
  FOR ALL 
  USING (auth.uid()::text = user_id OR auth.role() = 'anon');

-- Orders RLS Policy: Restrict to matching user_id or server anon requests
DROP POLICY IF EXISTS "Users can manage own orders" ON public.orders;
CREATE POLICY "Users can manage own orders" 
  ON public.orders 
  FOR ALL 
  USING (auth.uid()::text = user_id OR auth.role() = 'anon');

-- Order Items RLS Policy: Restrict to owner of the parent order
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
CREATE POLICY "Users can view own order items" 
  ON public.order_items 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE public.orders.id = order_items.order_id 
        AND (public.orders.user_id = auth.uid()::text OR auth.role() = 'anon')
    )
  );

-- Seed Data: 8 Realistic Products with Virtual Try-On Metadata
INSERT INTO public.products (name, description, price, image_url, category, stock, slug, try_on_type, try_on_overlay_url) VALUES
  (
    'Minimalist Leather Watch',
    'A timeless analog timepiece featuring a genuine leather strap and scratch-resistant sapphire crystal glass.',
    149.99,
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
    'Accessories',
    45,
    'minimalist-leather-watch',
    'watch',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60'
  ),
  (
    'Wireless Noise-Canceling Headphones',
    'Immersive audio experience with active noise cancellation, 30-hour battery life, and ultra-soft memory foam earcups.',
    299.00,
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
    'Electronics',
    30,
    'wireless-noise-canceling-headphones',
    'audio',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60'
  ),
  (
    'Ergonomic Mechanical Keyboard',
    'Custom tactile switches, customizable RGB backlighting, and an anodized aluminum frame for high-performance typing.',
    129.50,
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60',
    'Electronics',
    25,
    'ergonomic-mechanical-keyboard',
    'accessory',
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60'
  ),
  (
    'Classic Sunglasses',
    'UV400 protected polarized lenses housed in a lightweight, durable acetate frame.',
    85.00,
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=60',
    'Accessories',
    60,
    'classic-sunglasses',
    'sunglasses',
    'https://raw.githubusercontent.com/sitepoint-editors/augmented-reality-web-apps/master/assets/glasses.png'
  ),
  (
    'Smart Fitness Tracker',
    'Track your heart rate, sleep metrics, workout routines, and daily activity with 7-day battery life.',
    99.99,
    'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=60',
    'Electronics',
    50,
    'smart-fitness-tracker',
    'watch',
    'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=60'
  ),
  (
    'Premium Canvas Backpack',
    'Water-resistant heavy-duty canvas backpack with padded 15-inch laptop compartment and leather accents.',
    110.00,
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=60',
    'Bags',
    40,
    'premium-canvas-backpack',
    'backpack',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=60'
  ),
  (
    'Portable Bluetooth Speaker',
    'Compact IPX7 waterproof wireless speaker delivering 360-degree sound with deep bass.',
    79.95,
    'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=60',
    'Electronics',
    35,
    'portable-bluetooth-speaker',
    'accessory',
    'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=60'
  ),
  (
    'Stainless Steel Water Bottle',
    'Double-wall vacuum insulated flask that keeps beverages cold for up to 24 hours or hot for 12 hours.',
    34.99,
    'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60',
    'Home & Kitchen',
    100,
    'stainless-steel-water-bottle',
    'accessory',
    'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60'
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  category = EXCLUDED.category,
  stock = EXCLUDED.stock,
  try_on_type = EXCLUDED.try_on_type,
  try_on_overlay_url = EXCLUDED.try_on_overlay_url;
