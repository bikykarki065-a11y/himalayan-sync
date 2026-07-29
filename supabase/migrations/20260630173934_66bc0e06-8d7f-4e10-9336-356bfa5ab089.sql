
DO $$ BEGIN
  DROP POLICY IF EXISTS "Public read adventure-images" ON storage.objects;
  DROP POLICY IF EXISTS "Admins write adventure-images" ON storage.objects;
  DROP POLICY IF EXISTS "Admins update adventure-images" ON storage.objects;
  DROP POLICY IF EXISTS "Admins delete adventure-images" ON storage.objects;
END $$;

CREATE POLICY "Public read adventure-images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'adventure-images');

CREATE POLICY "Admins write adventure-images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'adventure-images'
    AND (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'moderator'::app_role))
  );

CREATE POLICY "Admins update adventure-images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'adventure-images'
    AND (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'moderator'::app_role))
  );

CREATE POLICY "Admins delete adventure-images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'adventure-images'
    AND (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'moderator'::app_role))
  );
