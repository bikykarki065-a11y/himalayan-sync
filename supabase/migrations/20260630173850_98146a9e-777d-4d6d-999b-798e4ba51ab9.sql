
-- Representatives: add aliased columns admin forms expect
ALTER TABLE public.representatives
  ADD COLUMN IF NOT EXISTS whatsapp_number text,
  ADD COLUMN IF NOT EXISTS profile_photo_url text,
  ADD COLUMN IF NOT EXISTS region_country text;

-- Backfill from legacy columns
UPDATE public.representatives
  SET whatsapp_number = COALESCE(whatsapp_number, whatsapp),
      profile_photo_url = COALESCE(profile_photo_url, photo_url),
      region_country = COALESCE(region_country, region);

-- Keep both column families in sync via trigger
CREATE OR REPLACE FUNCTION public.sync_representative_aliases()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.whatsapp := COALESCE(NEW.whatsapp_number, NEW.whatsapp);
  NEW.whatsapp_number := COALESCE(NEW.whatsapp_number, NEW.whatsapp);
  NEW.photo_url := COALESCE(NEW.profile_photo_url, NEW.photo_url);
  NEW.profile_photo_url := COALESCE(NEW.profile_photo_url, NEW.photo_url);
  NEW.region := COALESCE(NEW.region_country, NEW.region);
  NEW.region_country := COALESCE(NEW.region_country, NEW.region);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_reps_aliases ON public.representatives;
CREATE TRIGGER trg_sync_reps_aliases
  BEFORE INSERT OR UPDATE ON public.representatives
  FOR EACH ROW EXECUTE FUNCTION public.sync_representative_aliases();

-- Bookings: add fields used by the payments review workflow
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS receipt_uploaded_at timestamptz,
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS approved_by uuid,
  ADD COLUMN IF NOT EXISTS rejection_reason text,
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS reference text;

-- Auto-generate human reference code on insert
CREATE OR REPLACE FUNCTION public.set_booking_reference()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.reference IS NULL OR NEW.reference = '' THEN
    NEW.reference := 'HST-' || to_char(now(), 'YYYY') || '-' ||
                     lpad((floor(random()*9000)::int + 1000)::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_booking_reference ON public.bookings;
CREATE TRIGGER trg_set_booking_reference
  BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_booking_reference();

-- Enable Realtime replication for admin live views
ALTER TABLE public.bookings REPLICA IDENTITY FULL;
ALTER TABLE public.payments REPLICA IDENTITY FULL;
ALTER TABLE public.adventures REPLICA IDENTITY FULL;

DO $$ BEGIN
  BEGIN EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings'; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.payments'; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.adventures'; EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;
