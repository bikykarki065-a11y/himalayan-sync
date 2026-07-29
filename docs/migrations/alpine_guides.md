# Alpine Guides — Manual Migration

Your Supabase project is external to this Lovable workspace, so the SQL below must be run manually against your existing project (via the Supabase SQL editor or `supabase db push` locally).

Save this SQL as `supabase/migrations/20260726000000_alpine_guides.sql` in your local checkout, then push.

```sql
-- Alpine Guides: table, RLS, seed, and storage bucket for guide photos.

CREATE TABLE IF NOT EXISTS public.alpine_guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL,
  experience_badge text NOT NULL DEFAULT '',
  photo_url text,
  facebook_url text,
  instagram_url text,
  linkedin_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.alpine_guides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alpine_guides TO authenticated;
GRANT ALL ON public.alpine_guides TO service_role;

ALTER TABLE public.alpine_guides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read alpine_guides" ON public.alpine_guides;
CREATE POLICY "Public read alpine_guides"
  ON public.alpine_guides FOR SELECT
  USING (is_visible = true);

DROP POLICY IF EXISTS "Authenticated read all alpine_guides" ON public.alpine_guides;
CREATE POLICY "Authenticated read all alpine_guides"
  ON public.alpine_guides FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated write alpine_guides" ON public.alpine_guides;
CREATE POLICY "Authenticated write alpine_guides"
  ON public.alpine_guides FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated update alpine_guides" ON public.alpine_guides;
CREATE POLICY "Authenticated update alpine_guides"
  ON public.alpine_guides FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated delete alpine_guides" ON public.alpine_guides;
CREATE POLICY "Authenticated delete alpine_guides"
  ON public.alpine_guides FOR DELETE TO authenticated USING (true);

-- Seed the initial four guides (idempotent by name).
INSERT INTO public.alpine_guides (name, role, experience_badge, display_order, facebook_url, instagram_url, linkedin_url)
SELECT * FROM (VALUES
  ('Shankar Karki', 'Lead Expedition Guide',         '20+ Years Exp', 1, '#', '#', '#'),
  ('Rajan Karki',   'Senior Mountaineering Guide',   '15+ Years Exp', 2, '#', '#', '#'),
  ('Unish Karki',   'Lead Trekking Guide',           '5+ Years Exp',  3, '#', '#', '#'),
  ('Anish Karki',   'Marketing Manager & Lead Trekking Guide', '5+ Years Exp', 4, '#', '#', '#')
) AS v(name, role, experience_badge, display_order, facebook_url, instagram_url, linkedin_url)
WHERE NOT EXISTS (SELECT 1 FROM public.alpine_guides WHERE alpine_guides.name = v.name);

-- Storage bucket for guide photos.
INSERT INTO storage.buckets (id, name, public)
VALUES ('alpine-guides', 'alpine-guides', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read alpine-guides bucket" ON storage.objects;
CREATE POLICY "Public read alpine-guides bucket"
  ON storage.objects FOR SELECT USING (bucket_id = 'alpine-guides');

DROP POLICY IF EXISTS "Authenticated upload alpine-guides" ON storage.objects;
CREATE POLICY "Authenticated upload alpine-guides"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'alpine-guides');

DROP POLICY IF EXISTS "Authenticated update alpine-guides" ON storage.objects;
CREATE POLICY "Authenticated update alpine-guides"
  ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'alpine-guides');

DROP POLICY IF EXISTS "Authenticated delete alpine-guides" ON storage.objects;
CREATE POLICY "Authenticated delete alpine-guides"
  ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'alpine-guides');
```
