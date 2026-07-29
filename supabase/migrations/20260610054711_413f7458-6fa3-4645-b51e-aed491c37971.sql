
ALTER TABLE public.destinations
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS region_tag TEXT;

ALTER TABLE public.adventures
  ADD COLUMN IF NOT EXISTS max_altitude TEXT,
  ADD COLUMN IF NOT EXISTS best_season TEXT,
  ADD COLUMN IF NOT EXISTS season_tags TEXT[];

ALTER TABLE public.staff_profiles
  ADD COLUMN IF NOT EXISTS profile_image_url TEXT;

ALTER TABLE public.testimonials ALTER COLUMN message DROP NOT NULL;
