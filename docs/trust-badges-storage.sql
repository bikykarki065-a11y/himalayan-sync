-- Run this in your Supabase SQL editor.
-- Adds a public 'trust-badges' storage bucket so the admin uploader works.

INSERT INTO storage.buckets (id, name, public)
VALUES ('trust-badges', 'trust-badges', true)
ON CONFLICT (id) DO NOTHING;

-- Public read
DROP POLICY IF EXISTS "trust-badges public read" ON storage.objects;
CREATE POLICY "trust-badges public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'trust-badges');

-- Authenticated upload / update / delete
DROP POLICY IF EXISTS "trust-badges authenticated write" ON storage.objects;
CREATE POLICY "trust-badges authenticated write" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'trust-badges')
  WITH CHECK (bucket_id = 'trust-badges');
