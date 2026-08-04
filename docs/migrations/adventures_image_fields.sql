-- Split trek image management into card cover vs. detail-page gallery.
-- Run in the Supabase SQL editor.

ALTER TABLE public.adventures
  ADD COLUMN IF NOT EXISTS thumbnail_url text,
  ADD COLUMN IF NOT EXISTS gallery_urls jsonb DEFAULT '[]'::jsonb;

-- Backfill the card cover from the legacy main_image column.
UPDATE public.adventures
SET thumbnail_url = main_image
WHERE thumbnail_url IS NULL AND main_image IS NOT NULL;

-- Backfill the detail-page gallery from the legacy gallery_images column, when present.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'adventures' AND column_name = 'gallery_images'
  ) THEN
    EXECUTE $sql$
      UPDATE public.adventures
      SET gallery_urls = gallery_images
      WHERE (gallery_urls IS NULL OR gallery_urls = '[]'::jsonb)
        AND gallery_images IS NOT NULL
    $sql$;
  END IF;
END $$;
