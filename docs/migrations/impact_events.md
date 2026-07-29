# Impact & Events (CSR) — Manual Migration

Copy the SQL below into your Supabase SQL editor and run it. Then use `/admin/impact` to publish events.

```sql
CREATE TABLE IF NOT EXISTS public.impact_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  event_month TEXT NOT NULL,
  summary TEXT,
  content TEXT,
  featured_image TEXT,
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  display_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.impact_events TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.impact_events TO authenticated;
GRANT ALL ON public.impact_events TO service_role;

ALTER TABLE public.impact_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "impact_events public read published" ON public.impact_events;
CREATE POLICY "impact_events public read published"
  ON public.impact_events FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "impact_events authenticated read all" ON public.impact_events;
CREATE POLICY "impact_events authenticated read all"
  ON public.impact_events FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "impact_events admin manage" ON public.impact_events;
CREATE POLICY "impact_events admin manage"
  ON public.impact_events FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TRIGGER trg_impact_events_updated
  BEFORE UPDATE ON public.impact_events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS impact_events_status_order_idx
  ON public.impact_events (status, display_order);

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('impact-events', 'impact-events', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read impact-events bucket" ON storage.objects;
CREATE POLICY "Public read impact-events bucket"
  ON storage.objects FOR SELECT USING (bucket_id = 'impact-events');

DROP POLICY IF EXISTS "Authenticated upload impact-events" ON storage.objects;
CREATE POLICY "Authenticated upload impact-events"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'impact-events');

DROP POLICY IF EXISTS "Authenticated update impact-events" ON storage.objects;
CREATE POLICY "Authenticated update impact-events"
  ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'impact-events');

DROP POLICY IF EXISTS "Authenticated delete impact-events" ON storage.objects;
CREATE POLICY "Authenticated delete impact-events"
  ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'impact-events');
```
