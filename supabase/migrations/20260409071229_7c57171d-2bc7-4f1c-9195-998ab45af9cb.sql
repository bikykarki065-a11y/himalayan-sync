
-- Add media_type, video_url, and is_featured columns to adventure_gallery
ALTER TABLE public.adventure_gallery
  ADD COLUMN media_type text NOT NULL DEFAULT 'image',
  ADD COLUMN video_url text,
  ADD COLUMN is_featured boolean NOT NULL DEFAULT false;
