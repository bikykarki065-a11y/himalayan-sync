
-- Create adventures table
CREATE TABLE public.adventures (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'Classic Treks',
  region TEXT NOT NULL,
  region_tag TEXT NOT NULL,
  duration_days INTEGER NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Moderate', 'Challenging', 'Strenuous')),
  price_usd NUMERIC NOT NULL,
  rating NUMERIC NOT NULL DEFAULT 4.5,
  best_season TEXT NOT NULL DEFAULT '',
  season_tags TEXT[] NOT NULL DEFAULT '{}',
  max_altitude TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  main_image TEXT,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create adventure gallery table
CREATE TABLE public.adventure_gallery (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  adventure_id UUID NOT NULL REFERENCES public.adventures(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  caption TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.adventures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adventure_gallery ENABLE ROW LEVEL SECURITY;

-- Public read access (non-archived only)
CREATE POLICY "Anyone can view active adventures"
  ON public.adventures FOR SELECT USING (is_archived = false);

CREATE POLICY "Authenticated users can view all adventures"
  ON public.adventures FOR SELECT TO authenticated USING (true);

CREATE POLICY "Anyone can view gallery images"
  ON public.adventure_gallery FOR SELECT USING (true);

-- Authenticated user write access
CREATE POLICY "Authenticated users can insert adventures"
  ON public.adventures FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update adventures"
  ON public.adventures FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete adventures"
  ON public.adventures FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert gallery images"
  ON public.adventure_gallery FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update gallery images"
  ON public.adventure_gallery FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete gallery images"
  ON public.adventure_gallery FOR DELETE TO authenticated USING (true);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_adventures_updated_at
  BEFORE UPDATE ON public.adventures
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for images
INSERT INTO storage.buckets (id, name, public) VALUES ('adventure-images', 'adventure-images', true);

CREATE POLICY "Anyone can view adventure images"
  ON storage.objects FOR SELECT USING (bucket_id = 'adventure-images');

CREATE POLICY "Authenticated users can upload adventure images"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'adventure-images');

CREATE POLICY "Authenticated users can update adventure images"
  ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'adventure-images');

CREATE POLICY "Authenticated users can delete adventure images"
  ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'adventure-images');

-- Seed with existing trek data
INSERT INTO public.adventures (title, slug, category, region, region_tag, duration_days, difficulty, price_usd, rating, best_season, season_tags, max_altitude, description) VALUES
('Everest Base Camp Trek', 'everest-base-camp', 'Classic Treks', 'Khumbu, Solukhumbu', 'Everest', 14, 'Challenging', 1499, 4.9, 'Mar–May, Sep–Nov', ARRAY['Spring','Autumn'], '5,364m', 'The classic trek to the foot of the world''s highest mountain through Sherpa villages and ancient monasteries.'),
('Annapurna Circuit', 'annapurna-circuit', 'Classic Treks', 'Annapurna, Gandaki', 'Annapurna', 18, 'Moderate', 1299, 4.8, 'Oct–Nov, Mar–Apr', ARRAY['Spring','Autumn'], '5,416m', 'Nepal''s most diverse trek crossing Thorong La Pass with ever-changing landscapes from subtropical to alpine.'),
('Langtang Valley Trek', 'langtang-valley', 'Classic Treks', 'Langtang, Rasuwa', 'Langtang', 10, 'Moderate', 899, 4.7, 'Mar–May, Oct–Nov', ARRAY['Spring','Autumn'], '3,870m', 'The valley of glaciers — a stunning trek close to Kathmandu through Tamang heritage villages.'),
('Manaslu Circuit Trek', 'manaslu-circuit', 'Classic Treks', 'Manaslu, Gorkha', 'Manaslu', 16, 'Strenuous', 1699, 4.9, 'Sep–Nov, Mar–May', ARRAY['Spring','Autumn'], '5,160m', 'A remote and restricted-area trek around the world''s 8th highest mountain with fewer crowds.'),
('Upper Mustang Trek', 'upper-mustang', 'Classic Treks', 'Mustang, Lo Manthang', 'Mustang', 12, 'Moderate', 1899, 4.8, 'Jun–Sep', ARRAY['Summer'], '3,840m', 'Journey to the forbidden kingdom — ancient Tibetan culture, cave monasteries, and rain-shadow desert landscapes.'),
('Mardi Himal Trek', 'mardi-himal', 'Classic Treks', 'Annapurna, Kaski', 'Annapurna', 7, 'Easy', 649, 4.6, 'Oct–Dec, Feb–Apr', ARRAY['Autumn','Winter','Spring'], '4,500m', 'A short but stunning trek through rhododendron forests with dramatic close-up views of Mardi Himal and Machapuchare.'),
('Gokyo Lakes Trek', 'gokyo-lakes', 'Classic Treks', 'Khumbu, Solukhumbu', 'Everest', 13, 'Challenging', 1399, 4.8, 'Mar–May, Sep–Nov', ARRAY['Spring','Autumn'], '5,357m', 'Discover the stunning turquoise Gokyo Lakes and climb Gokyo Ri for one of the best Everest panoramas.'),
('Annapurna Base Camp Trek', 'annapurna-base-camp', 'Classic Treks', 'Annapurna, Gandaki', 'Annapurna', 11, 'Moderate', 999, 4.7, 'Oct–Nov, Mar–Apr', ARRAY['Spring','Autumn'], '4,130m', 'Trek into the heart of the Annapurna Sanctuary — a natural amphitheatre surrounded by towering peaks.'),
('Poon Hill Sunrise Trek', 'poon-hill', 'Classic Treks', 'Annapurna, Myagdi', 'Annapurna', 5, 'Easy', 449, 4.5, 'Oct–Dec, Feb–May', ARRAY['Autumn','Winter','Spring'], '3,210m', 'Nepal''s best short trek — witness the legendary sunrise over Dhaulagiri and the Annapurna range from Poon Hill.'),
('Kanchenjunga Base Camp', 'kanchenjunga', 'Classic Treks', 'Kanchenjunga, Taplejung', 'Kanchenjunga', 22, 'Strenuous', 2199, 4.9, 'Oct–Nov, Mar–May', ARRAY['Spring','Autumn'], '5,143m', 'An epic expedition to the base of the world''s third-highest mountain through pristine wilderness and remote villages.'),
('Everest Luxury Lodge Trek', 'everest-luxury-lodge', 'Luxury Treks', 'Khumbu, Solukhumbu', 'Everest', 12, 'Moderate', 3999, 4.9, 'Mar–May, Sep–Nov', ARRAY['Spring','Autumn'], '3,962m', 'Experience the Everest region in unparalleled comfort — premium lodges, gourmet dining, and private guides through the Khumbu.'),
('Annapurna Comfort Trail', 'annapurna-comfort-trail', 'Luxury Treks', 'Annapurna, Gandaki', 'Annapurna', 9, 'Easy', 2899, 4.8, 'Oct–Nov, Mar–Apr', ARRAY['Spring','Autumn'], '3,210m', 'A curated luxury trek through the best of Annapurna with boutique lodges, spa stops, and panoramic sunrise viewpoints.'),
('Heli-Trek to Gosaikunda', 'heli-trek-gosaikunda', 'Luxury Treks', 'Langtang, Rasuwa', 'Langtang', 4, 'Easy', 2499, 4.7, 'Mar–May, Sep–Nov', ARRAY['Spring','Autumn'], '4,380m', 'Fly by helicopter to the sacred Gosaikunda lakes — a once-in-a-lifetime luxury adventure combining aerial views with alpine trekking.'),
('Island Peak (6,189m)', 'island-peak', 'Peak Climbing', 'Khumbu, Solukhumbu', 'Everest', 18, 'Strenuous', 2799, 4.9, 'Apr–May, Oct–Nov', ARRAY['Spring','Autumn'], '6,189m', 'Summit one of Nepal''s most popular trekking peaks with breathtaking views of Lhotse, Makalu, and Ama Dablam from the top.'),
('Mera Peak (6,476m)', 'mera-peak', 'Peak Climbing', 'Khumbu, Solukhumbu', 'Everest', 20, 'Strenuous', 3199, 4.8, 'Apr–May, Oct–Nov', ARRAY['Spring','Autumn'], '6,476m', 'Nepal''s highest trekking peak — a non-technical climb offering summit views of five 8,000m giants including Everest, Kangchenjunga, and Makalu.'),
('Lobuche East (6,119m)', 'lobuche-east', 'Peak Climbing', 'Khumbu, Solukhumbu', 'Everest', 16, 'Strenuous', 2599, 4.7, 'Apr–May, Oct–Nov', ARRAY['Spring','Autumn'], '6,119m', 'A technical yet rewarding climb near Everest Base Camp with steep ice and snow sections and stunning Khumbu panoramas.'),
('Yala Peak (5,520m)', 'yala-peak', 'Peak Climbing', 'Langtang, Rasuwa', 'Langtang', 12, 'Challenging', 1499, 4.6, 'Mar–May, Oct–Nov', ARRAY['Spring','Autumn'], '5,520m', 'One of Nepal''s easiest trekking peaks — ideal for first-time climbers with spectacular Langtang Lirung and Shishapangma views.'),
('Upper Dolpo Circuit', 'upper-dolpo', 'Remote Expeditions', 'Dolpo, Dolpa', 'Dolpo', 24, 'Strenuous', 3499, 4.9, 'Jun–Sep', ARRAY['Summer'], '5,190m', 'Journey through one of the most remote and pristine regions of Nepal — Phoksundo Lake, ancient Bon monasteries, and Tibetan-culture villages.'),
('Makalu Base Camp', 'makalu-base-camp', 'Remote Expeditions', 'Makalu, Sankhuwasabha', 'Makalu', 20, 'Strenuous', 2699, 4.8, 'Apr–May, Oct–Nov', ARRAY['Spring','Autumn'], '5,009m', 'An off-the-beaten-path expedition to the base of the world''s fifth highest peak through pristine wilderness and diverse ecosystems.'),
('Nar Phu Valley Trek', 'nar-phu-valley', 'Remote Expeditions', 'Annapurna, Manang', 'Annapurna', 14, 'Challenging', 1899, 4.7, 'Sep–Nov, Mar–May', ARRAY['Spring','Autumn'], '5,320m', 'A hidden gem of the Annapurna region — restricted-area permits, dramatic canyons, and untouched Tibetan villages in the Nar and Phu valleys.'),
('Rolwaling Valley Trek', 'rolwaling-valley', 'Remote Expeditions', 'Rolwaling, Dolakha', 'Rolwaling', 18, 'Strenuous', 2299, 4.8, 'Apr–May, Oct–Nov', ARRAY['Spring','Autumn'], '5,755m', 'Cross the legendary Tashi Lapcha Pass connecting Rolwaling to the Khumbu — glaciers, Tsho Rolpa lake, and the mighty Gaurishankar.'),
('Lumbini Peace Tour', 'lumbini-peace-tour', 'Cultural Tours', 'Lumbini, Rupandehi', 'Cultural', 3, 'Easy', 399, 4.6, 'Oct–Mar', ARRAY['Autumn','Winter','Spring'], '150m', 'Visit the birthplace of Lord Buddha — explore the sacred garden, Mayadevi Temple, World Peace Pagoda, and international monasteries.'),
('Medieval Bhaktapur Walk', 'medieval-bhaktapur', 'Cultural Tours', 'Kathmandu Valley', 'Cultural', 2, 'Easy', 249, 4.7, 'Year-round', ARRAY['Spring','Summer','Autumn','Winter'], '1,401m', 'Step back in time through Bhaktapur''s UNESCO-listed Durbar Square — ancient temples, traditional pottery, and Newari architecture at its finest.'),
('Buddhist Monastery Retreat', 'buddhist-monastery-retreat', 'Cultural Tours', 'Kathmandu & Pharping', 'Cultural', 5, 'Easy', 599, 4.8, 'Year-round', ARRAY['Spring','Summer','Autumn','Winter'], '1,800m', 'A transformative spiritual retreat — meditation sessions, Buddhist teachings, monastery stays, and visits to sacred caves and stupas.');
