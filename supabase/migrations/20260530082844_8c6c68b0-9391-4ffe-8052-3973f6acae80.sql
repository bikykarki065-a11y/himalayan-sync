
-- ============================================================
-- Himalayan Sync — full schema rebuild
-- Recreates tables/storage destroyed when the old backend was lost.
-- Permissive policies match the app's local-admin-bypass model;
-- tighten later by introducing proper admin auth.
-- ============================================================

-- 1) Enum for user roles
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2) Generic updated_at helper (kept for future use)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

-- ------------------------------------------------------------
-- DESTINATIONS
-- ------------------------------------------------------------
CREATE TABLE public.destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text DEFAULT '',
  image_url text,
  region_tag text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.destinations TO anon, authenticated;
GRANT ALL ON public.destinations TO service_role;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "destinations public read"  ON public.destinations FOR SELECT USING (true);
CREATE POLICY "destinations public write" ON public.destinations FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- ADVENTURES
-- ------------------------------------------------------------
CREATE TABLE public.adventures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Classic Treks',
  region text NOT NULL DEFAULT '',
  region_tag text NOT NULL DEFAULT '',
  duration_days int NOT NULL DEFAULT 0,
  difficulty text NOT NULL DEFAULT 'Moderate',
  price_usd numeric NOT NULL DEFAULT 0,
  rating numeric NOT NULL DEFAULT 4.8,
  max_altitude text DEFAULT '',
  best_season text DEFAULT '',
  season_tags text[] DEFAULT '{}',
  description text DEFAULT '',
  main_image text,
  itinerary jsonb DEFAULT '[]'::jsonb,
  destination_id uuid REFERENCES public.destinations(id) ON DELETE SET NULL,
  stripe_price_id text DEFAULT '',
  paypal_link text DEFAULT '',
  manual_payment_info text DEFAULT '',
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX adventures_category_idx    ON public.adventures(category);
CREATE INDEX adventures_destination_idx ON public.adventures(destination_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.adventures TO anon, authenticated;
GRANT ALL ON public.adventures TO service_role;
ALTER TABLE public.adventures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "adventures public read"  ON public.adventures FOR SELECT USING (true);
CREATE POLICY "adventures public write" ON public.adventures FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- ADVENTURE GALLERY
-- ------------------------------------------------------------
CREATE TABLE public.adventure_gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  adventure_id uuid NOT NULL REFERENCES public.adventures(id) ON DELETE CASCADE,
  image_url text NOT NULL DEFAULT '',
  video_url text,
  media_type text NOT NULL DEFAULT 'image',
  caption text,
  sort_order int NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX adventure_gallery_adventure_idx ON public.adventure_gallery(adventure_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.adventure_gallery TO anon, authenticated;
GRANT ALL ON public.adventure_gallery TO service_role;
ALTER TABLE public.adventure_gallery ENABLE ROW LEVEL SECURITY;
CREATE POLICY "gallery public read"  ON public.adventure_gallery FOR SELECT USING (true);
CREATE POLICY "gallery public write" ON public.adventure_gallery FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- BOOKINGS
-- ------------------------------------------------------------
CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL DEFAULT '',
  customer_email text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '',
  trek_name text NOT NULL DEFAULT '',
  trek_price_usd numeric NOT NULL DEFAULT 0,
  trek_price_npr numeric NOT NULL DEFAULT 0,
  travel_date date,
  travelers text NOT NULL DEFAULT '1',
  special_requests text DEFAULT '',
  payment_method text NOT NULL DEFAULT 'whatsapp',
  status text NOT NULL DEFAULT 'pending',
  receipt_url text,
  receipt_uploaded_at timestamptz,
  approved_at timestamptz,
  approved_by uuid,
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bookings_status_idx ON public.bookings(status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO anon, authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bookings public read"  ON public.bookings FOR SELECT USING (true);
CREATE POLICY "bookings public write" ON public.bookings FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- TESTIMONIALS
-- ------------------------------------------------------------
CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text DEFAULT '',
  content text NOT NULL,
  rating int NOT NULL DEFAULT 5,
  image_url text,
  is_verified boolean NOT NULL DEFAULT true,
  trek_id uuid REFERENCES public.adventures(id) ON DELETE SET NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testimonials TO anon, authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "testimonials public read"  ON public.testimonials FOR SELECT USING (true);
CREATE POLICY "testimonials public write" ON public.testimonials FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- NEWSLETTER SUBSCRIBERS
-- ------------------------------------------------------------
CREATE TABLE public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.newsletter_subscribers TO anon, authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "newsletter public read"  ON public.newsletter_subscribers FOR SELECT USING (true);
CREATE POLICY "newsletter public write" ON public.newsletter_subscribers FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- SITE CONFIG
-- ------------------------------------------------------------
CREATE TABLE public.site_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key text NOT NULL UNIQUE,
  config_value text NOT NULL DEFAULT '',
  config_group text NOT NULL DEFAULT 'general',
  label text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_config TO anon, authenticated;
GRANT ALL ON public.site_config TO service_role;
ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "site_config public read"  ON public.site_config FOR SELECT USING (true);
CREATE POLICY "site_config public write" ON public.site_config FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- STAFF PROFILES
-- ------------------------------------------------------------
CREATE TABLE public.staff_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  full_name text NOT NULL,
  post text DEFAULT '',
  bio text DEFAULT '',
  experience text DEFAULT '',
  profile_image_url text,
  phone text,
  role text NOT NULL DEFAULT 'user',
  is_visible boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_profiles TO anon, authenticated;
GRANT ALL ON public.staff_profiles TO service_role;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff public read"  ON public.staff_profiles FOR SELECT USING (true);
CREATE POLICY "staff public write" ON public.staff_profiles FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------
-- USER ROLES (proper pattern, available for real-auth migration)
-- ------------------------------------------------------------
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- ------------------------------------------------------------
-- STORAGE BUCKETS
-- ------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('adventure-images', 'adventure-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('receipts', 'receipts', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies — adventure-images: public read, public write (admin bypass model)
CREATE POLICY "adventure-images public read"
  ON storage.objects FOR SELECT USING (bucket_id = 'adventure-images');
CREATE POLICY "adventure-images public write"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'adventure-images');
CREATE POLICY "adventure-images public update"
  ON storage.objects FOR UPDATE USING (bucket_id = 'adventure-images');
CREATE POLICY "adventure-images public delete"
  ON storage.objects FOR DELETE USING (bucket_id = 'adventure-images');

-- receipts: anyone can upload (booking owner before login), only authenticated read/delete
CREATE POLICY "receipts public insert"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'receipts');
CREATE POLICY "receipts auth read"
  ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'receipts');
CREATE POLICY "receipts auth delete"
  ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'receipts');

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.adventures;
ALTER PUBLICATION supabase_realtime ADD TABLE public.adventure_gallery;
ALTER PUBLICATION supabase_realtime ADD TABLE public.destinations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.testimonials;

-- Seed minimal site_config so contact/payment lookups don't return empty
INSERT INTO public.site_config (config_key, config_value, config_group, label) VALUES
  ('whatsapp_sales', '9779800000000', 'contact', 'WhatsApp Sales'),
  ('contact_email', 'info@himalayansynctreks.com', 'contact', 'Contact Email'),
  ('contact_phone', '+977 980-000-0000', 'contact', 'Contact Phone'),
  ('paypal_url', '', 'payment', 'PayPal Checkout URL'),
  ('stripe_url', '', 'payment', 'Stripe Checkout URL')
ON CONFLICT (config_key) DO NOTHING;
