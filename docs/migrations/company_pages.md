# Company Pages (Affiliations, Sustainability, Legal Docs, Awards, Fleets) — Manual Migration

Your Supabase project is external to this Lovable workspace, so run the SQL below manually
(Supabase SQL editor, or save it as `supabase/migrations/20260729120000_company_pages.sql`
in your local checkout and `supabase db push`).

Until it is applied the pages still render — every section falls back to curated static
content and the admin managers will show the underlying error toast.

```sql
-- =====================================================================
-- 1. AFFILIATIONS
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.affiliations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  short_name TEXT,
  logo_url TEXT,
  license_no TEXT,
  description TEXT,
  website_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.affiliations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliations TO authenticated;
GRANT ALL ON public.affiliations TO service_role;
ALTER TABLE public.affiliations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "affiliations public read" ON public.affiliations;
CREATE POLICY "affiliations public read" ON public.affiliations FOR SELECT USING (true);
DROP POLICY IF EXISTS "affiliations admin manage" ON public.affiliations;
CREATE POLICY "affiliations admin manage" ON public.affiliations FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP TRIGGER IF EXISTS trg_affiliations_updated ON public.affiliations;
CREATE TRIGGER trg_affiliations_updated BEFORE UPDATE ON public.affiliations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.affiliations (name, short_name, license_no, description, website_url, sort_order)
SELECT * FROM (VALUES
  ('Trekking Agencies'' Association of Nepal', 'TAAN', 'TAAN-M-3187', 'Active member of Nepal''s official trekking body — insured guides, transparent pricing and government-audited safety practices on every departure.', 'https://www.taan.org.np', 1),
  ('Nepal Mountaineering Association', 'NMA', 'NMA-A-0912', 'Licensed to lead permitted expeditions on Nepal''s 33 trekking peaks with UIAA-aligned rope-fixing standards and rescue-ready climbing sirdars.', 'https://www.nepalmountaineering.org', 2),
  ('Nepal Tourism Board', 'NTB', 'NTB-2183/078', 'Government-registered tour operator recognised by the Nepal Tourism Board for inbound trekking and cultural tour operations.', 'https://ntb.gov.np', 3),
  ('Kathmandu Environmental Education Project', 'KEEP', 'KEEP-MB-441', 'Member of KEEP, promoting responsible trekking, porter welfare education and plastic-free trail initiatives across the Himalaya.', 'https://keepnepal.org', 4),
  ('International Porter Protection Group', 'IPPG', 'IPPG-NP-118', 'We follow IPPG guidelines: fair wages, strict load limits, four-season clothing and full medical evacuation cover for every porter.', 'https://www.ippg.net', 5)
) AS v(name, short_name, license_no, description, website_url, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.affiliations);

-- =====================================================================
-- 2. SUSTAINABILITY PILLARS + METRICS
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.sustainability_pillars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT,
  body TEXT,
  icon TEXT DEFAULT 'leaf',
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sustainability_pillars TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sustainability_pillars TO authenticated;
GRANT ALL ON public.sustainability_pillars TO service_role;
ALTER TABLE public.sustainability_pillars ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "sustainability_pillars public read" ON public.sustainability_pillars;
CREATE POLICY "sustainability_pillars public read" ON public.sustainability_pillars FOR SELECT USING (true);
DROP POLICY IF EXISTS "sustainability_pillars admin manage" ON public.sustainability_pillars;
CREATE POLICY "sustainability_pillars admin manage" ON public.sustainability_pillars FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP TRIGGER IF EXISTS trg_sustainability_pillars_updated ON public.sustainability_pillars;
CREATE TRIGGER trg_sustainability_pillars_updated BEFORE UPDATE ON public.sustainability_pillars
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.sustainability_pillars (slug, title, summary, body, icon, sort_order) VALUES
  ('eco-friendly-trails', 'Eco-Friendly Trails', 'Low-impact routing, solar lodges and carbon-offset departures.', 'Every itinerary is routed to spread footfall away from over-trekked corridors. We partner with lodges running solar hot water and micro-hydro power, measure the emissions of each departure, and offset them through verified reforestation projects in Solukhumbu and the Terai.', 'leaf', 1),
  ('leave-no-trace', 'Leave No Trace Policy', 'Everything we carry in comes back out with us.', 'Our teams follow the seven Leave No Trace principles. All non-biodegradable waste — including batteries and packaging — is carried back to Kathmandu for proper processing. Guides run a trail sweep at every campsite, and clients receive a pre-departure briefing on waste, wildlife and cultural etiquette.', 'trash', 2),
  ('porter-welfare', 'Local Porter Welfare', 'IPPG-aligned wages, load limits, insurance and gear.', 'Porters are the backbone of Himalayan trekking. We enforce IPPG standards: loads capped at 20kg, wages above the government minimum, four-season clothing and boots supplied at company cost, plus full medical and helicopter-evacuation insurance on every trip.', 'users', 3),
  ('plastic-reduction', 'Plastic Reduction', '30,000+ single-use bottles removed from the trail each season.', 'We supply every trekker with a reusable bottle and water-purification system, refill at lodge filtration points, and fund community-run refill stations along the Everest and Annapurna trails. Single-use plastic is banned on all our departures.', 'droplet', 4)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.sustainability_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sustainability_metrics TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sustainability_metrics TO authenticated;
GRANT ALL ON public.sustainability_metrics TO service_role;
ALTER TABLE public.sustainability_metrics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "sustainability_metrics public read" ON public.sustainability_metrics;
CREATE POLICY "sustainability_metrics public read" ON public.sustainability_metrics FOR SELECT USING (true);
DROP POLICY IF EXISTS "sustainability_metrics admin manage" ON public.sustainability_metrics;
CREATE POLICY "sustainability_metrics admin manage" ON public.sustainability_metrics FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP TRIGGER IF EXISTS trg_sustainability_metrics_updated ON public.sustainability_metrics;
CREATE TRIGGER trg_sustainability_metrics_updated BEFORE UPDATE ON public.sustainability_metrics
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.sustainability_metrics (value, label, sort_order)
SELECT * FROM (VALUES
  ('100%', 'Tree Neutral Trails', 1),
  ('Travelife', 'Certified Practices', 2),
  ('30,000+', 'Plastic Bottles Avoided / Season', 3),
  ('5%', 'Of Every Booking Reinvested Locally', 4)
) AS v(value, label, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.sustainability_metrics);

-- =====================================================================
-- 3. LEGAL DOCUMENTS
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.legal_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'registration',
  issued_by TEXT,
  reference_no TEXT,
  issue_year TEXT,
  description TEXT,
  image_url TEXT,
  storage_path TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.legal_documents TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.legal_documents TO authenticated;
GRANT ALL ON public.legal_documents TO service_role;
ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "legal_documents public read" ON public.legal_documents;
CREATE POLICY "legal_documents public read" ON public.legal_documents FOR SELECT USING (true);
DROP POLICY IF EXISTS "legal_documents admin manage" ON public.legal_documents;
CREATE POLICY "legal_documents admin manage" ON public.legal_documents FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP TRIGGER IF EXISTS trg_legal_documents_updated ON public.legal_documents;
CREATE TRIGGER trg_legal_documents_updated BEFORE UPDATE ON public.legal_documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================================
-- 4. AWARDS
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  year TEXT,
  organization TEXT,
  description TEXT,
  badge_image_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.awards TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.awards TO authenticated;
GRANT ALL ON public.awards TO service_role;
ALTER TABLE public.awards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "awards public read" ON public.awards;
CREATE POLICY "awards public read" ON public.awards FOR SELECT USING (true);
DROP POLICY IF EXISTS "awards admin manage" ON public.awards;
CREATE POLICY "awards admin manage" ON public.awards FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP TRIGGER IF EXISTS trg_awards_updated ON public.awards;
CREATE TRIGGER trg_awards_updated BEFORE UPDATE ON public.awards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.awards (title, year, organization, description, sort_order)
SELECT * FROM (VALUES
  ('Travellers'' Choice Award', '2025', 'Tripadvisor', 'Awarded to operators ranked in the top 10% of listings worldwide based on verified traveller reviews.', 1),
  ('Certificate of Excellence', '2024', 'Tripadvisor', 'Consistent 5-star guest ratings across trekking and peak-climbing departures.', 2),
  ('Sustainable Tourism Recognition', '2024', 'Nepal Tourism Board', 'Recognised for plastic-free trail operations and community reinvestment in the Khumbu region.', 3),
  ('Best Trekking Operator — Emerging', '2023', 'Trekking Agencies'' Association of Nepal (TAAN)', 'National recognition for guide training standards and porter welfare compliance.', 4),
  ('Porter Welfare Commendation', '2022', 'International Porter Protection Group', 'Commended for exceeding IPPG load, insurance and equipment standards.', 5)
) AS v(title, year, organization, description, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.awards);

-- =====================================================================
-- 5. FLEETS
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.fleets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'ground',
  description TEXT,
  capacity TEXT,
  luggage_allowance TEXT,
  climate_control TEXT,
  safety_equipment TEXT,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.fleets TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fleets TO authenticated;
GRANT ALL ON public.fleets TO service_role;
ALTER TABLE public.fleets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "fleets public read" ON public.fleets;
CREATE POLICY "fleets public read" ON public.fleets FOR SELECT USING (true);
DROP POLICY IF EXISTS "fleets admin manage" ON public.fleets;
CREATE POLICY "fleets admin manage" ON public.fleets FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP TRIGGER IF EXISTS trg_fleets_updated ON public.fleets;
CREATE TRIGGER trg_fleets_updated BEFORE UPDATE ON public.fleets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.fleets (name, category, description, capacity, luggage_allowance, climate_control, safety_equipment, sort_order)
SELECT * FROM (VALUES
  ('4WD Land Cruiser Jeep', 'ground', 'Rugged high-clearance jeeps for rough mountain roads to Jiri, Salleri, Simikot and the Upper Mustang trailheads.', '4–6 passengers', '2 duffels + 1 daypack per person', 'Air conditioning & heating', 'First-aid kit, fire extinguisher, snow chains, recovery gear', 1),
  ('Tourist Bus (Deluxe)', 'ground', 'Comfortable long-haul coaches for group transfers between Kathmandu, Pokhara and Chitwan.', '25–35 passengers', '20kg checked + cabin bag', 'Full climate control', 'Seat belts, GPS tracking, first-aid kit, certified driver', 2),
  ('Private Car (Sedan / Hiace)', 'ground', 'Airport pickups, city tours and hotel transfers with English-speaking drivers.', '2–9 passengers', '1 large + 1 cabin bag per person', 'Air conditioning', 'Seat belts, first-aid kit, 24/7 dispatch support', 3),
  ('Helicopter — AS350 B3e', 'aerial', 'High-altitude charter for Everest Base Camp landings, scenic flights and emergency evacuation.', '5 passengers', '10kg per passenger', 'Cabin heating', 'Oxygen on board, satellite comms, certified rescue pilot', 4),
  ('Helicopter — Bell 407', 'aerial', 'Twin-comfort charter for private Himalayan flightseeing and remote lodge transfers.', '6 passengers', '10kg per passenger', 'Cabin heating & ventilation', 'Oxygen, emergency locator transmitter, rescue-trained crew', 5)
) AS v(name, category, description, capacity, luggage_allowance, climate_control, safety_equipment, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.fleets);
```

## Storage bucket (required for certificate / logo / fleet photo uploads)

```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('company-media', 'company-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "company-media public read" ON storage.objects;
CREATE POLICY "company-media public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'company-media');

DROP POLICY IF EXISTS "company-media authenticated write" ON storage.objects;
CREATE POLICY "company-media authenticated write" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'company-media')
  WITH CHECK (bucket_id = 'company-media');
```
