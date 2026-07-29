
-- 1. Add itinerary JSONB column to adventures
ALTER TABLE public.adventures
  ADD COLUMN IF NOT EXISTS itinerary jsonb DEFAULT '[]'::jsonb;

-- 2. Create destinations table
CREATE TABLE IF NOT EXISTS public.destinations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  image_url text,
  region_tag text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;

-- Anyone can view destinations
CREATE POLICY "Anyone can view destinations"
  ON public.destinations FOR SELECT
  USING (true);

-- Admins can do everything with destinations
CREATE POLICY "Admins can manage destinations"
  ON public.destinations FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Moderators can insert/update destinations
CREATE POLICY "Moderators can insert destinations"
  ON public.destinations FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'moderator'));

CREATE POLICY "Moderators can update destinations"
  ON public.destinations FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'moderator'));

-- 3. Add destination_id to adventures
ALTER TABLE public.adventures
  ADD COLUMN IF NOT EXISTS destination_id uuid REFERENCES public.destinations(id);

-- 4. Trigger for updated_at on destinations
CREATE TRIGGER update_destinations_updated_at
  BEFORE UPDATE ON public.destinations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Tighten RLS on adventures: drop old broad policies, add role-based ones
DROP POLICY IF EXISTS "Authenticated users can insert adventures" ON public.adventures;
DROP POLICY IF EXISTS "Authenticated users can update adventures" ON public.adventures;
DROP POLICY IF EXISTS "Authenticated users can delete adventures" ON public.adventures;

-- Admin full control on adventures
CREATE POLICY "Admins can manage adventures"
  ON public.adventures FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Moderators can insert/update adventures (no delete)
CREATE POLICY "Moderators can insert adventures"
  ON public.adventures FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'moderator'));

CREATE POLICY "Moderators can update adventures"
  ON public.adventures FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'moderator'));

-- 6. Tighten RLS on adventure_gallery
DROP POLICY IF EXISTS "Authenticated users can insert gallery images" ON public.adventure_gallery;
DROP POLICY IF EXISTS "Authenticated users can update gallery images" ON public.adventure_gallery;
DROP POLICY IF EXISTS "Authenticated users can delete gallery images" ON public.adventure_gallery;

-- Admin full control on gallery
CREATE POLICY "Admins can manage gallery"
  ON public.adventure_gallery FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Moderators can insert/update gallery (no delete)
CREATE POLICY "Moderators can insert gallery"
  ON public.adventure_gallery FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'moderator'));

CREATE POLICY "Moderators can update gallery"
  ON public.adventure_gallery FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'moderator'));
