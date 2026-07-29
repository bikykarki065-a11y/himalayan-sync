
CREATE TABLE IF NOT EXISTS public.video_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  client_name TEXT,
  description TEXT,
  video_url TEXT NOT NULL,
  allow_fullscreen BOOLEAN NOT NULL DEFAULT true,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.video_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.video_reviews TO authenticated;
GRANT ALL ON public.video_reviews TO service_role;
ALTER TABLE public.video_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "video_reviews public read" ON public.video_reviews FOR SELECT USING (true);
CREATE POLICY "video_reviews admin manage" ON public.video_reviews FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_video_reviews_updated BEFORE UPDATE ON public.video_reviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  website_url TEXT,
  category TEXT NOT NULL DEFAULT 'partner',
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.partners TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partners TO authenticated;
GRANT ALL ON public.partners TO service_role;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "partners public read" ON public.partners FOR SELECT USING (true);
CREATE POLICY "partners admin manage" ON public.partners FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_partners_updated BEFORE UPDATE ON public.partners FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_type TEXT,
  category TEXT DEFAULT 'general',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.resources TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resources TO authenticated;
GRANT ALL ON public.resources TO service_role;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resources public read" ON public.resources FOR SELECT USING (true);
CREATE POLICY "resources admin manage" ON public.resources FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_resources_updated BEFORE UPDATE ON public.resources FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.sustainability_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton BOOLEAN NOT NULL DEFAULT true UNIQUE,
  hero_title TEXT DEFAULT 'Our Sustainability Policy',
  hero_subtitle TEXT,
  hero_image_url TEXT,
  body_html TEXT,
  certification_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sustainability_content TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sustainability_content TO authenticated;
GRANT ALL ON public.sustainability_content TO service_role;
ALTER TABLE public.sustainability_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sustainability public read" ON public.sustainability_content FOR SELECT USING (true);
CREATE POLICY "sustainability admin manage" ON public.sustainability_content FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_sustainability_updated BEFORE UPDATE ON public.sustainability_content FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.sustainability_content (singleton, hero_subtitle, body_html)
VALUES (true, 'Responsible trekking, local empowerment, and low-impact adventures across the Himalayas.',
'<p>Himalayan Sync Treks is committed to sustainable, low-impact adventures that protect the Himalayan environment and empower local communities. We operate under Travelife, TAAN, and NMA guidelines, offset carbon on every trek, and enforce strict porter welfare standards (IPPG).</p>')
ON CONFLICT (singleton) DO NOTHING;
