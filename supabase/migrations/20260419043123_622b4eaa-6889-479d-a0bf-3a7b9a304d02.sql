CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform_name text NOT NULL,
  url text NOT NULL DEFAULT '',
  icon_name text NOT NULL DEFAULT 'Link',
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view visible social links"
  ON public.social_links FOR SELECT
  USING (is_visible = true);

CREATE POLICY "Admins can view all social links"
  ON public.social_links FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert social links"
  ON public.social_links FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update social links"
  ON public.social_links FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete social links"
  ON public.social_links FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_social_links_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.social_links (platform_name, url, icon_name, sort_order) VALUES
  ('Facebook', 'https://facebook.com', 'Facebook', 1),
  ('Instagram', 'https://instagram.com', 'Instagram', 2),
  ('TikTok', 'https://tiktok.com', 'Music2', 3),
  ('YouTube', 'https://youtube.com', 'Youtube', 4);