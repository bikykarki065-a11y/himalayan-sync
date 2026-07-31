-- =====================================================================
-- Himalayan Sync — Admin core schema (run once in the Supabase SQL Editor)
-- Creates: representatives, alpine_guides, impact_events, blogs,
--          company_pages  + storage buckets used by the admin uploaders.
-- Safe to re-run.
-- =====================================================================

-- ---------- shared helpers ------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END; $$;

-- Roles table + has_role() (skip silently if you already have them)
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin','moderator','user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role    public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL    ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own roles readable" ON public.user_roles;
CREATE POLICY "own roles readable" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles
                 WHERE user_id = _user_id AND role = _role);
$$;

-- ---------- 1. representatives --------------------------------------
CREATE TABLE IF NOT EXISTS public.representatives (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  whatsapp_number text,
  photo_url       text,
  region          text DEFAULT 'Nepal',
  sort_order      int  NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- ---------- 2. alpine_guides ----------------------------------------
CREATE TABLE IF NOT EXISTS public.alpine_guides (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name             text NOT NULL,
  role             text NOT NULL,
  experience_badge text,
  photo_url        text,
  facebook_url     text,
  instagram_url    text,
  linkedin_url     text,
  display_order    int  NOT NULL DEFAULT 0,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- ---------- 3. impact_events ----------------------------------------
CREATE TABLE IF NOT EXISTS public.impact_events (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title          text NOT NULL,
  slug           text NOT NULL UNIQUE,
  event_month    text NOT NULL,
  summary        text,
  content        text,
  featured_image text,
  gallery_images jsonb NOT NULL DEFAULT '[]'::jsonb,
  display_order  int  NOT NULL DEFAULT 0,
  status         text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

-- ---------- 4. blogs -------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blogs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title         text NOT NULL,
  slug          text NOT NULL UNIQUE,
  excerpt       text,
  content       text,
  cover         text,
  author        text,
  category      text,
  tags          jsonb NOT NULL DEFAULT '[]'::jsonb,
  read_time     text,
  published_at  timestamptz,
  status        text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  display_order int NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ---------- 5. company_pages ----------------------------------------
CREATE TABLE IF NOT EXISTS public.company_pages (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key      text NOT NULL,            -- affiliations | sustainability | legal | awards | fleets
  title         text NOT NULL,
  subtitle      text,
  description   text,
  image_url     text,
  gallery_images jsonb NOT NULL DEFAULT '[]'::jsonb,
  meta          jsonb NOT NULL DEFAULT '{}'::jsonb,  -- license #, year, specs, etc.
  display_order int NOT NULL DEFAULT 0,
  status        text NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS company_pages_key_order_idx
  ON public.company_pages (page_key, display_order);

-- ---------- grants + RLS + triggers for all five ---------------------
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['representatives','alpine_guides','impact_events','blogs','company_pages']
  LOOP
    EXECUTE format('GRANT SELECT ON public.%I TO anon', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);

    EXECUTE format('DROP POLICY IF EXISTS "%s public read" ON public.%I', t, t);
    EXECUTE format('DROP POLICY IF EXISTS "%s authenticated manage" ON public.%I', t, t);

    -- public read (published-only where the table has a status column)
    IF t IN ('impact_events','blogs','company_pages') THEN
      EXECUTE format($p$CREATE POLICY "%s public read" ON public.%I
                        FOR SELECT USING (status = 'published'
                          OR auth.uid() IS NOT NULL)$p$, t, t);
    ELSE
      EXECUTE format('CREATE POLICY "%s public read" ON public.%I FOR SELECT USING (true)', t, t);
    END IF;

    -- signed-in admins (and any signed-in staff user) get full write access
    EXECUTE format($p$CREATE POLICY "%s authenticated manage" ON public.%I
                      FOR ALL TO authenticated USING (true) WITH CHECK (true)$p$, t, t);

    EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_updated ON public.%I', t, t);
    EXECUTE format('CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON public.%I
                    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()', t, t);
  END LOOP;
END $$;

-- ---------- storage buckets ------------------------------------------
INSERT INTO storage.buckets (id, name, public) VALUES
  ('guide-photos','guide-photos',true),
  ('alpine-guides','alpine-guides',true),
  ('blog-covers','blog-covers',true),
  ('impact-images','impact-images',true),
  ('impact-events','impact-events',true),
  ('adventure-images','adventure-images',true),
  ('company-media','company-media',true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "public read site buckets"        ON storage.objects;
DROP POLICY IF EXISTS "authenticated write site buckets" ON storage.objects;
DROP POLICY IF EXISTS "authenticated update site buckets" ON storage.objects;
DROP POLICY IF EXISTS "authenticated delete site buckets" ON storage.objects;

CREATE POLICY "public read site buckets" ON storage.objects
  FOR SELECT USING (bucket_id IN ('guide-photos','alpine-guides','blog-covers',
    'impact-images','impact-events','adventure-images','company-media'));

CREATE POLICY "authenticated write site buckets" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('guide-photos','alpine-guides',
    'blog-covers','impact-images','impact-events','adventure-images','company-media'));

CREATE POLICY "authenticated update site buckets" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id IN ('guide-photos','alpine-guides',
    'blog-covers','impact-images','impact-events','adventure-images','company-media'));

CREATE POLICY "authenticated delete site buckets" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id IN ('guide-photos','alpine-guides',
    'blog-covers','impact-images','impact-events','adventure-images','company-media'));
