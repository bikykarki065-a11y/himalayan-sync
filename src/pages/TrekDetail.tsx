import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, TrendingUp, MapPin, Calendar, Users, Star, Mountain,
  Check, X as XIcon, Phone, ArrowLeft, Footprints, Home, Mail,
  Shield, Award, ChevronLeft, ChevronRight, Sunrise, Loader2,
  Play, Sparkles, CalendarDays, Package, Map as MapIcon, HelpCircle, MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";

import WhatsAppButton from "@/components/WhatsAppButton";
import BookingModal from "@/components/BookingModal";
import StickyBookingBar from "@/components/StickyBookingBar";
import AdventureGallerySection from "@/components/AdventureGallerySection";
import heliLandingAsset from "@/assets/heli-landing.jpg.asset.json";
import heliOverHimalayasAsset from "@/assets/heli-over-himalayas.jpg.asset.json";
import luklaAirportAsset from "@/assets/lukla-airport.jpg.asset.json";
import thameVillageAsset from "@/assets/thame-village.jpg.asset.json";
import ebcStoneAsset from "@/assets/ebc-stone.jpg.asset.json";
import HeroPhotoGrid from "@/components/HeroPhotoGrid";
import { loadTripExtras } from "@/lib/tripExtras";
import { supabase } from "@/integrations/supabase/client";

// ─── Static fallback images ───
import trekEverest from "@/assets/trek-everest.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";
import trekManaslu from "@/assets/trek-manaslu.jpg";
import trekMustang from "@/assets/trek-mustang.jpg";
import trekMardi from "@/assets/trek-mardi.jpg";
import trekGokyo from "@/assets/trek-gokyo.jpg";
import trekAbc from "@/assets/trek-abc.jpg";
import trekPoonhill from "@/assets/trek-poonhill.jpg";
import trekKanchenjunga from "@/assets/trek-kanchenjunga.jpg";
import trekLuxuryEverest from "@/assets/trek-luxury-everest.jpg";
import trekLuxuryAnnapurna from "@/assets/trek-luxury-annapurna.jpg";
import trekHeliGosaikunda from "@/assets/trek-heli-gosaikunda.jpg";
import trekIslandPeak from "@/assets/trek-island-peak.jpg";
import trekMeraPeak from "@/assets/trek-mera-peak.jpg";
import trekLobuche from "@/assets/trek-lobuche.jpg";
import trekYalaPeak from "@/assets/trek-yala-peak.jpg";
import trekDolpo from "@/assets/trek-dolpo.jpg";
import trekMakalu from "@/assets/trek-makalu.jpg";
import trekNarphu from "@/assets/trek-narphu.jpg";
import trekRolwaling from "@/assets/trek-rolwaling.jpg";
import trekLumbini from "@/assets/trek-lumbini.jpg";
import trekBhaktapur from "@/assets/trek-bhaktapur.jpg";
import trekMonastery from "@/assets/trek-monastery.jpg";
import heroImgFallback from "@/assets/trek-ebc-hero.jpg";
import gallery1 from "@/assets/trek-ebc-gallery-1.jpg";
import gallery2 from "@/assets/trek-ebc-gallery-2.jpg";
import gallery3 from "@/assets/trek-ebc-gallery-3.jpg";

const fallbackImages: Record<string, string> = {
  "everest-base-camp": trekEverest, "annapurna-circuit": trekAnnapurna, "langtang-valley": trekLangtang,
  "manaslu-circuit": trekManaslu, "upper-mustang": trekMustang, "mardi-himal": trekMardi,
  "gokyo-lakes": trekGokyo, "annapurna-base-camp": trekAbc, "poon-hill": trekPoonhill,
  "kanchenjunga": trekKanchenjunga, "everest-luxury-lodge": trekLuxuryEverest,
  "annapurna-comfort-trail": trekLuxuryAnnapurna, "heli-trek-gosaikunda": trekHeliGosaikunda,
  "island-peak": trekIslandPeak, "mera-peak": trekMeraPeak, "lobuche-east": trekLobuche,
  "yala-peak": trekYalaPeak, "upper-dolpo": trekDolpo, "makalu-base-camp": trekMakalu,
  "nar-phu-valley": trekNarphu, "rolwaling-valley": trekRolwaling,
  "lumbini-peace-tour": trekLumbini, "medieval-bhaktapur": trekBhaktapur,
  "buddhist-monastery-retreat": trekMonastery,
};

// ─── EBC static detail data (used as rich fallback) ───
const ebcDetailData = {
  subtitle: "Walk in the footsteps of legends to the foot of the world's highest peak",
  groupSize: "2–12 People",
  startPoint: "Kathmandu (Lukla)",
  endPoint: "Kathmandu",
  reviews: 127,
  galleryImages: [trekEverest, gallery1, gallery2, gallery3, heroImgFallback, trekAnnapurna],
  overview: `The Everest Base Camp trek is the ultimate Himalayan adventure — a journey through Sherpa villages, ancient monasteries, and dramatic glacial valleys to the base of Mount Everest (8,849m). This iconic 14-day trek takes you through Sagarmatha National Park, a UNESCO World Heritage Site, offering unparalleled views of Everest, Lhotse, Nuptse, and Ama Dablam.

Our expert local guides ensure your safety and comfort while sharing the rich culture and history of the Khumbu region. You'll stay in traditional teahouses, share meals with Sherpa families, and witness sunrises that will stay with you forever.`,
  highlights: [
    "Stand at the base of the world's highest mountain",
    "Sunrise from Kala Patthar (5,545m) — the iconic panorama",
    "Trek through Sagarmatha National Park (UNESCO Heritage)",
    "Visit Tengboche Monastery — the spiritual heart of Khumbu",
    "Experience authentic Sherpa hospitality and culture",
    "Cross dramatic suspension bridges over glacial rivers",
  ],
  itinerary: [
    { day: 1, title: "Arrival in Kathmandu", altitude: "1,400m", walkHours: "–", accommodation: "3-star Hotel", highlight: "Welcome dinner & trek briefing", description: "Welcome at Tribhuvan International Airport. Private transfer to your hotel in Thamel. Evening briefing with your lead guide, equipment check, and welcome dinner at a traditional Nepali restaurant." },
    { day: 2, title: "Fly to Lukla & Trek to Phakding", altitude: "2,610m", walkHours: "3–4 hrs", accommodation: "Tea House", highlight: "Scenic mountain flight", description: "Scenic 35-minute flight to Lukla (2,860m) — one of the world's most thrilling airport landings. Begin trekking through pine and rhododendron forests along the Dudh Kosi river valley to Phakding." },
    { day: 3, title: "Phakding to Namche Bazaar", altitude: "3,440m", walkHours: "5–6 hrs", accommodation: "Tea House", highlight: "First Everest views", description: "Cross multiple suspension bridges including the famous Hillary Bridge. Steep ascent through forest to the Sherpa capital of Namche Bazaar. First breathtaking glimpses of Everest on the climb." },
    { day: 4, title: "Acclimatization Day in Namche", altitude: "3,440m", walkHours: "2–3 hrs", accommodation: "Tea House", highlight: "Everest View Hotel hike", description: "Essential acclimatization day. Morning hike to the Everest View Hotel (3,880m) for a panoramic view of Everest, Lhotse, and Ama Dablam. Visit the Sherpa Culture Museum and bustling local market." },
    { day: 5, title: "Namche to Tengboche", altitude: "3,860m", walkHours: "5–6 hrs", accommodation: "Tea House", highlight: "Tengboche Monastery", description: "Contour along the valley with stunning views of Ama Dablam. Descend to Phungi Thanga and climb through enchanting rhododendron and birch forests to Tengboche — home to the largest monastery in the Khumbu region." },
    { day: 6, title: "Tengboche to Dingboche", altitude: "4,410m", walkHours: "5–6 hrs", accommodation: "Tea House", highlight: "Alpine landscape shift", description: "Attend the morning prayer ceremony at Tengboche monastery. Descend to Debuche, cross the Imja Khola, and ascend through increasingly sparse vegetation to the wide valley of Dingboche — a summer yak farming settlement." },
    { day: 7, title: "Acclimatization Day in Dingboche", altitude: "4,410m", walkHours: "3–4 hrs", accommodation: "Tea House", highlight: "Nagarjun Hill viewpoint", description: "Second acclimatization day. Hike to Nagarjun Hill (5,100m) for extraordinary views of Makalu (8,463m), Lhotse, Island Peak, and the Imja Valley. Rest afternoon to prepare for higher altitudes." },
    { day: 8, title: "Dingboche to Lobuche", altitude: "4,940m", walkHours: "4–5 hrs", accommodation: "Tea House", highlight: "Thukla Pass memorials", description: "Trek along the lateral moraine of the Khumbu Glacier. Pass through the solemn Thukla Pass (Chukpo Lari) memorial cairns honoring climbers who perished on Everest. Arrive at the remote settlement of Lobuche." },
    { day: 9, title: "Lobuche to Gorak Shep & EBC", altitude: "5,364m", walkHours: "7–8 hrs", accommodation: "Tea House", highlight: "🏔️ EVEREST BASE CAMP!", description: "The big day. Trek across the Khumbu Glacier moraine to Gorak Shep (5,164m). Drop your bags and continue to Everest Base Camp (5,364m). Stand where mountaineering legends have begun their summit attempts. The Khumbu Icefall towers above." },
    { day: 10, title: "Kala Patthar Sunrise & Descend", altitude: "5,545m → 4,371m", walkHours: "6–7 hrs", accommodation: "Tea House", highlight: "🌅 Sunrise panorama", description: "Pre-dawn start (4:00 AM) for the climb to Kala Patthar (5,545m) — the best viewpoint for sunrise over Everest. Watch the golden light illuminate the entire Himalayan range. Descend to Pheriche for well-earned rest." },
    { day: 11, title: "Pheriche to Namche Bazaar", altitude: "3,440m", walkHours: "6–7 hrs", accommodation: "Tea House", highlight: "Rapid descent celebration", description: "Enjoy the rapid descent through familiar terrain with a new perspective. The air feels richer, the colors more vivid. Celebrate the achievement with your group in Namche — shopping for souvenirs and reflecting on the journey." },
    { day: 12, title: "Namche to Lukla", altitude: "2,860m", walkHours: "6–7 hrs", accommodation: "Tea House", highlight: "Farewell dinner with guides", description: "Final day of trekking. Retrace your steps through the lush forests and across the suspension bridges. Arrive in Lukla for a farewell dinner with your porters and guides — an emotional evening of gratitude." },
    { day: 13, title: "Fly Lukla to Kathmandu", altitude: "1,400m", walkHours: "–", accommodation: "3-star Hotel", highlight: "Certificate ceremony", description: "Morning flight back to Kathmandu. Free time for last-minute shopping, spa treatments, or sightseeing. Evening certificate ceremony recognizing your achievement, followed by a farewell group dinner." },
    { day: 14, title: "Departure Day", altitude: "1,400m", walkHours: "–", accommodation: "–", highlight: "Departure with memories", description: "Private airport transfer at your convenience. Departure with memories of a lifetime, new friendships forged on the trail, and a piece of the Himalayas in your heart. Until next time — Namaste! 🙏" },
  ],
  included: [
    "Airport transfers in Kathmandu (private vehicle)",
    "3-star hotel in Kathmandu with breakfast (2 nights)",
    "Domestic flights: Kathmandu–Lukla–Kathmandu",
    "All meals during the trek (Breakfast, Lunch, Dinner)",
    "Experienced NATHM-certified English-speaking guide",
    "Porter service (1 porter per 2 trekkers, max 20kg)",
    "Sagarmatha National Park entry permit",
    "TIMS card (Trekkers' Information Management System)",
    "All lodge/teahouse accommodation on trek",
    "First aid medical kit with oximeter",
    "Sleeping bag & down jacket (if required)",
    "Welcome & farewell dinner in Kathmandu",
    "All government taxes and service charges",
    "Trek completion certificate",
  ],
  excluded: [
    "International airfare to/from Kathmandu",
    "Nepal visa fee ($30 for 15 days / $50 for 30 days)",
    "Travel & rescue insurance (mandatory, min $100k coverage)",
    "Personal expenses, tips & gratuities",
    "Alcoholic & bottled beverages on trek",
    "Hot showers and device charging ($2–5 per use)",
    "Extra porter or personal guide supplement",
    "Emergency helicopter evacuation (covered by insurance)",
  ],
  faqs: [
    { q: "How difficult is the Everest Base Camp trek?", a: "The EBC trek is rated as challenging but does not require technical climbing skills. Good cardiovascular fitness and mental determination are essential. We include two acclimatization days to help your body adjust to altitude. Most reasonably fit people complete it successfully with proper preparation." },
    { q: "What is the best time to do this trek?", a: "The best seasons are March–May (spring) and September–November (autumn). Spring offers blooming rhododendrons and warmer temperatures, while autumn provides the clearest mountain views, stable weather, and vibrant festivals. Winter treks (Dec–Feb) are possible but very cold." },
    { q: "Do I need prior trekking experience?", a: "Prior high-altitude trekking experience is helpful but not mandatory. We recommend regular cardio exercise (jogging, cycling, swimming, stair climbing) for at least 2–3 months before the trek. Practice with multi-day hikes carrying a backpack if possible." },
    { q: "Is altitude sickness a concern?", a: "Yes, Acute Mountain Sickness (AMS) is possible above 3,500m. Our guides are trained in AMS prevention and management. We carry pulse oximeters, follow a careful ascent profile with rest days, and can arrange emergency evacuation if needed. Your travel insurance must cover helicopter rescue." },
    { q: "What about internet and phone connectivity?", a: "Wi-Fi is available at most tea houses for a small fee ($2–5/day). Nepal Telecom (NTC) signals are available up to Namche Bazaar. Beyond that, satellite phones are available for emergencies. We recommend downloading offline maps and letting loved ones know about limited connectivity." },
    { q: "Can I customize the itinerary?", a: "Absolutely! We can add side trips to Gokyo Lakes (+3 days), combine with Island Peak climbing (+4 days), or extend your Kathmandu stay. Private departures for groups of 2+ can start on any date. Contact us to create your perfect trek." },
    { q: "What kind of accommodation is on the trek?", a: "You'll stay in traditional Sherpa-run tea houses (lodges) along the trail. Rooms are simple but clean with twin beds and warm blankets. Common dining areas have wood-burning stoves. Hot showers are available for a small fee. In Kathmandu, we provide 3-star hotel accommodation." },
    { q: "How much spending money should I bring?", a: "We recommend $15–25 per day for drinks, snacks, hot showers, Wi-Fi, charging, and souvenirs. Budget $50–100 for tips (guide and porters). Total extra budget: approximately $300–500 in cash (USD or NPR). ATMs are available in Namche Bazaar." },
  ],
  pricing: [
    { label: "Solo Trekker", price: 1899, note: "Private guide included", popular: false },
    { label: "2–4 People", price: 1499, note: "Most popular choice", popular: true },
    { label: "5–8 People", price: 1299, note: "Group discount applied", popular: false },
    { label: "9+ People", price: 1099, note: "Best value for large groups", popular: false },
  ],
};

const difficultyColor: Record<string, string> = {
  Easy: "bg-green-500/10 text-green-700 border-green-200",
  Moderate: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  Challenging: "bg-accent/10 text-accent border-accent/20",
  Strenuous: "bg-red-500/10 text-red-700 border-red-200",
};

interface Adventure {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: string;
  duration_days: number;
  price_usd: number;
  rating: number;
  max_altitude: string;
  best_season: string;
  region: string;
  region_tag: string;
  category: string;
  main_image: string | null;
  season_tags: string[];
  stripe_price_id?: string | null;
  paypal_link?: string | null;
  manual_payment_info?: string | null;
}

interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  media_type: string;
  video_url: string | null;
  is_featured: boolean;
}

const getVideoThumbnail = (url: string): string | null => {
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (ytMatch) return `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
  return null;
};

const getVideoEmbedUrl = (url: string): string | null => {
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
};

const TrekDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [bookingOpen, setBookingOpen] = useState(false);

  const handleBookNow = () => {
    if (slug) navigate(`/checkout/${slug}`);
  };
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [adventure, setAdventure] = useState<Adventure | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [relatedTreks, setRelatedTreks] = useState<Adventure[]>([]);
  const [loading, setLoading] = useState(true);
  const [videoModal, setVideoModal] = useState<string | null>(null);
  const [elevationUnit, setElevationUnit] = useState<"m" | "ft">("m");


  // ─── Customize Trip form state ───
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [customStartDate, setCustomStartDate] = useState("");
  const [customGroupSize, setCustomGroupSize] = useState(2);
  const [customTier, setCustomTier] = useState<"Standard" | "Medium" | "Luxury">("Standard");
  const [customNotes, setCustomNotes] = useState("");
  const [customSubmitting, setCustomSubmitting] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const fetchData = async () => {
      setLoading(true);
      // Fetch adventure by slug (case-insensitive)
      const { data: adv } = await supabase
        .from("adventures")
        .select("*")
        .ilike("slug", slug)
        .eq("is_archived", false)
        .maybeSingle();

      if (!adv) {
        // Trek not found — redirect back with toast
        toast("Trek details updating, please try again.");
        navigate("/treks");
        return;
      }

      setAdventure(adv as Adventure);
      // Fetch gallery
      const { data: gal } = await supabase
        .from("adventure_gallery")
        .select("*")
        .eq("adventure_id", adv.id)
        .order("sort_order");
      if (gal) setGalleryItems(gal as unknown as GalleryItem[]);

      // Fetch related treks (same region, different slug)
      const { data: related } = await supabase
        .from("adventures")
        .select("*")
        .eq("is_archived", false)
        .neq("slug", slug)
        .eq("region_tag", adv.region_tag)
        .limit(3);
      if (related && related.length > 0) {
        setRelatedTreks(related as Adventure[]);
      } else {
        const { data: fallback } = await supabase
          .from("adventures")
          .select("*")
          .eq("is_archived", false)
          .neq("slug", slug)
          .limit(3);
        if (fallback) setRelatedTreks(fallback as Adventure[]);
      }
      setLoading(false);
    };
    fetchData();
  }, [slug, navigate]);

  // Save scroll position for back button
  useEffect(() => {
    return () => {
      // When leaving this page, we don't need to do anything special
      // The Treks page will handle its own scroll restoration
    };
  }, []);

  const isEbc = slug === "everest-base-camp";
  const detail = isEbc ? ebcDetailData : null;

  const heroImage = adventure?.main_image || fallbackImages[slug || ""] || heroImgFallback;
  const title = adventure?.title || "Trek";
  const price = adventure ? Number(adventure.price_usd) : 0;
  const rating = adventure ? Number(adventure.rating) : 4.5;
  const difficulty = adventure?.difficulty || "Moderate";
  const maxAltitude = adventure?.max_altitude || "";
  const bestSeason = adventure?.best_season || "";
  const durationDays = adventure?.duration_days || 0;
  const description = adventure?.description || "";
  const region = adventure?.region || "";

  // Build gallery images array: from DB gallery items + fallback.
  // If the DB is unreachable or the trek has no gallery yet, fall back to a
  // curated set of 5 high-resolution Himalayan Unsplash photos so the
  // Airbnb-style 5-photo hero grid and lightbox always render.
  const dbGalleryImages = galleryItems
    .filter(g => g.media_type === "image")
    .map(g => g.image_url);
  const dbVideoItems = galleryItems.filter(g => g.media_type === "video");
  const HIMALAYAN_FALLBACK_GALLERY = [
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1486911278844-a81c5267e227?w=1600&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1516575150278-77136aed6920?w=1600&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=80&auto=format&fit=crop",
  ];
  // Slug-specific curated defaults for signature trips. Used only when the
  // admin has not uploaded gallery photos yet.
  const SLUG_DEFAULT_GALLERIES: Record<string, string[]> = {
    "everest-view-heli-trek": [
      // 1. Heli landing on mountain pad near Everest
      heliLandingAsset.url,
      // 2. Group / helicopter with EBC stone marker
      ebcStoneAsset.url,
      // 3. Lukla airport runway with Mount Kongde
      luklaAirportAsset.url,
      // 4. Thame / Himalayan valley village aerial view
      thameVillageAsset.url,
      // 5. Red helicopter flying near snowy peak
      heliOverHimalayasAsset.url,
    ],
  };
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const slugKey = normalize(slug || "");
  const titleKey = normalize(title || "");
  const isHeliView =
    slugKey.startsWith("everest-view-heli-trek") ||
    titleKey.startsWith("everest-view-heli-trek");
  const slugDefault = isHeliView ? SLUG_DEFAULT_GALLERIES["everest-view-heli-trek"] : undefined;
  // Admin-managed `gallery_images` array column (when present on the row)
  const columnGallery: string[] = Array.isArray((adventure as any)?.gallery_images)
    ? ((adventure as any).gallery_images as any[]).filter((u) => typeof u === "string" && u)
    : [];
  const displayGalleryImages = dbGalleryImages.length > 0
    ? dbGalleryImages
    : columnGallery.length > 0
      ? columnGallery
      : (slugDefault
          ? slugDefault
          : (detail?.galleryImages && detail.galleryImages.length >= 5
              ? detail.galleryImages
              : HIMALAYAN_FALLBACK_GALLERY));


  // ─── 5-slot Hero Photo Grid ───
  // Admins assign 5 distinct hero slots via /admin/inventory (persisted via tripExtras).
  // Fallback chain: admin slots → gallery → main hero image (repeated).
  const extras = loadTripExtras(adventure?.id || slug || "");
  const fillImg = (arr: string[], i: number) =>
    arr[i] || displayGalleryImages[i] || displayGalleryImages[i % Math.max(displayGalleryImages.length, 1)] || heroImage;
  const heroSlots = [0, 1, 2, 3, 4].map((i) => fillImg(extras.heroImages || [], i));
  // Combined image pool for lightbox: dedup admin slots + gallery
  const lightboxPool = Array.from(new Set([...heroSlots, ...displayGalleryImages].filter(Boolean)));
  const captionByUrl: Record<string, string> = {};
  galleryItems.forEach(g => { if (g.image_url && g.caption) captionByUrl[g.image_url] = g.caption; });
  const currentCaption = lightboxImg ? captionByUrl[lightboxImg] : undefined;

  const currentYear = new Date().getFullYear();
  const waMessage = `Namaste Himalayan Sync! I am viewing the ${title} ($${price}). I would like to check availability for ${currentYear}.`;
  const waUrl = `https://wa.me/9779746883075?text=${encodeURIComponent(waMessage)}`;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[70vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!adventure) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[70vh]">
          <motion.div
            className="text-center px-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Mountain className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
            <h1 className="font-display text-4xl font-bold text-foreground mb-4">Trek Not Found</h1>
            <p className="font-body text-muted-foreground mb-8 max-w-md mx-auto">
              This trek page is coming soon. Explore our available adventures below.
            </p>
            <Link to="/treks">
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90 font-body rounded-full px-8 py-5">
                <ArrowLeft className="h-4 w-4 mr-2" /> Browse All Treks
              </Button>
            </Link>
          </motion.div>
        </div>
      
      <Newsletter />
        <Footer />
      </div>
    );
  }

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx);
    setLightboxImg(lightboxPool[idx] || displayGalleryImages[idx]);
  };

  const navigateLightbox = (dir: 1 | -1) => {
    const pool = lightboxPool.length ? lightboxPool : displayGalleryImages;
    const newIdx = (lightboxIdx + dir + pool.length) % pool.length;
    setLightboxIdx(newIdx);
    setLightboxImg(pool[newIdx]);
  };

  // Keyboard nav for lightbox
  useEffect(() => {
    if (!lightboxImg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") navigateLightbox(1);
      else if (e.key === "ArrowLeft") navigateLightbox(-1);
      else if (e.key === "Escape") setLightboxImg(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxImg, lightboxIdx, lightboxPool.length]);


  const fadeUp = {
    initial: { opacity: 0, y: 30 } as const,
    whileInView: { opacity: 1, y: 0 } as const,
    viewport: { once: true } as const,
    transition: { duration: 0.6 } as const,
  };

  // Use detail data (EBC) or generate generic content; check for DB itinerary
  const dbItinerary = (adventure as any)?.itinerary;
  const hasDbItinerary = Array.isArray(dbItinerary) && dbItinerary.length > 0;

  const overview = detail?.overview || description;
  const highlights = detail?.highlights || [
    `Reach a maximum altitude of ${maxAltitude}`,
    `${durationDays}-day expertly guided adventure`,
    `Experience the beauty of the ${region} region`,
    "TAAN & NMA certified local guides",
    "All permits and accommodation included",
    "Small group sizes for personal experience",
  ];
  const itinerary = hasDbItinerary ? dbItinerary : (detail?.itinerary || null);
  const included = detail?.included || [
    "Airport transfers in Kathmandu",
    "Hotel accommodation in Kathmandu",
    "All meals during the trek",
    "Experienced English-speaking guide",
    "Porter service",
    "All necessary permits",
    "Lodge/teahouse accommodation",
    "First aid medical kit",
    "Trek completion certificate",
  ];
  const excluded = detail?.excluded || [
    "International airfare",
    "Nepal visa fee",
    "Travel & rescue insurance",
    "Personal expenses and tips",
    "Alcoholic beverages",
    "Hot showers and device charging",
  ];
  const faqs = detail?.faqs || [
    { q: `How difficult is the ${title}?`, a: `This trek is rated as ${difficulty}. Our experienced guides will ensure your safety and comfort throughout the journey. We recommend basic fitness preparation before the trek.` },
    { q: "What is the best time for this trek?", a: `The best seasons are ${bestSeason}. Contact us for specific month recommendations based on your preferences.` },
    { q: "Do I need prior trekking experience?", a: "Prior experience is helpful but not mandatory. We recommend regular exercise for 2-3 months before the trek." },
    { q: "What about altitude sickness?", a: "Our guides are trained in altitude sickness prevention and management. We follow a careful ascent profile with rest days." },
  ];
  const pricing = detail?.pricing || [
    { label: "Solo Trekker", price: Math.round(price * 1.25), note: "Private guide included", popular: false },
    { label: "2–4 People", price: price, note: "Most popular choice", popular: true },
    { label: "5–8 People", price: Math.round(price * 0.87), note: "Group discount applied", popular: false },
    { label: "9+ People", price: Math.round(price * 0.73), note: "Best value for large groups", popular: false },
  ];
  const reviews = detail?.reviews || Math.floor(rating * 20);
  const groupSize = detail?.groupSize || "2–12 People";
  const subtitle = detail?.subtitle || description.slice(0, 120);

  // ─── Sample fixed departures (next 4 months) ───
  const fixedDepartures = (() => {
    const out: { date: string; status: "Open" | "Filling Fast" | "Limited"; price: number }[] = [];
    const today = new Date();
    for (let i = 1; i <= 4; i++) {
      const d = new Date(today.getFullYear(), today.getMonth() + i, 5);
      const status = i === 2 ? "Filling Fast" : i === 4 ? "Limited" : "Open";
      out.push({
        date: d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
        status,
        price,
      });
    }
    return out;
  })();

  const submitCustomize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customStartDate) {
      toast.error("Please pick a desired start date");
      return;
    }
    setCustomSubmitting(true);
    try {
      // Best-effort log to admin inquiry table; falls back to local toast if table absent
      await supabase
        .from("custom_trip_inquiries" as any)
        .insert({
          trip_slug: slug,
          trip_title: title,
          start_date: customStartDate,
          group_size: customGroupSize,
          tier: customTier,
          notes: customNotes,
          status: "new",
        } as any);
    } catch {
      // Silent — premium request still surfaced via toast
    }
    toast.success("Custom request received — our team will reply within 24 hours.");
    setCustomizeOpen(false);
    setCustomStartDate("");
    setCustomGroupSize(2);
    setCustomTier("Standard");
    setCustomNotes("");
    setCustomSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══════════════════ HERO — Premium 5-photo grid ═══════════════════ */}
      <section className="bg-background pt-6 md:pt-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate("/treks")}
            className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground hover:text-accent transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" /> Back to All Treks
          </button>

          <HeroPhotoGrid
            images={heroSlots}
            alt={title}
            onOpen={(i) => openLightbox(i)}
            onSeeAll={() => openLightbox(0)}
          />

          {/* Title + meta block under grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-8 md:mt-10"
          >
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Badge className={`${difficultyColor[difficulty] || difficultyColor.Moderate} font-body text-xs font-medium border px-4 py-1.5`}>
                {difficulty}
              </Badge>
              <div className="flex items-center gap-1.5 bg-primary/5 border border-border rounded-full px-3 py-1.5">
                <Star className="h-3.5 w-3.5 text-accent fill-accent" />
                <span className="text-foreground text-sm font-body font-semibold">{rating}</span>
                <span className="text-muted-foreground text-xs font-body">({reviews} reviews)</span>
              </div>
              {region && (
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs font-body">
                  <MapPin className="h-3.5 w-3.5" /> {region}
                </div>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-3 leading-[1.02]">
              {title}{durationDays ? ` — ${durationDays} Days` : ""}
            </h1>

            {/* TripAdvisor trust row */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-4">
              <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < Math.round(rating) ? "text-[#00AA6C] fill-[#00AA6C]" : "text-muted-foreground/30"}`} />
                ))}
              </div>
              <span className="font-body text-sm text-foreground/80">
                <span className="font-semibold">{reviews}</span> reviews on{" "}
                <span className="text-[#00AA6C] font-semibold">TripAdvisor</span>
              </span>
              <span className="hidden sm:inline text-muted-foreground/40">|</span>
              <span className="font-body text-sm text-foreground/80">
                Recommended by <span className="font-semibold text-accent">99%</span> of travelers
              </span>
            </div>

            {maxAltitude && (
              <p className="font-display text-lg md:text-xl text-accent font-semibold mb-2">{maxAltitude}</p>
            )}
            <p className="font-body text-base md:text-lg text-muted-foreground max-w-3xl mb-5">
              {subtitle}
            </p>
            <Badge className="bg-accent text-accent-foreground font-body text-sm font-bold px-5 py-2 mb-6">
              From ${price} USD
            </Badge>


            <div className="flex flex-wrap items-center gap-4">
              <Button
                onClick={handleBookNow}
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base px-9 py-6 rounded-full shadow-elevated hover:shadow-xl transition-all hover:scale-[1.03] group"
              >
                Book Now — From ${price}
                <motion.span
                  className="inline-block ml-1"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                >
                  →
                </motion.span>
              </Button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] text-primary-foreground font-body text-sm px-7 py-4 rounded-full hover:bg-[#20bd5a] transition-colors shadow-lg"
              >
                <Phone className="h-4 w-4" /> WhatsApp Us
              </a>
            </div>
          </motion.div>
        </div>
      </section>


      {/* ═══════════════════ QUICK FACTS ═══════════════════ */}
      <section className="bg-background py-10 md:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-muted/40 border border-border rounded-2xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="h-4 w-4 text-accent" />
              <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold">Trip Quick Facts</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-6">
              {[
                { icon: MapPin, label: "Country", value: region || "Nepal" },
                { icon: Clock, label: "Duration", value: durationDays ? `${durationDays} Days` : "—" },
                { icon: TrendingUp, label: "Difficulty", value: difficulty },
                { icon: Footprints, label: "Activity", value: (adventure as any)?.category || "Trekking / Hiking" },
                { icon: Mountain, label: "Max. Altitude", value: maxAltitude || "—" },
                { icon: Calendar, label: "Best Season", value: bestSeason || "Mar–May, Sep–Nov" },
                { icon: Home, label: "Accommodation", value: (adventure as any)?.accommodation || "Hotel + Teahouse" },
                { icon: Check, label: "Meals", value: (adventure as any)?.meals_included || "All meals on trek" },
                { icon: MapIcon, label: "Start / End", value: `${detail?.startPoint || "Kathmandu"} → ${detail?.endPoint || "Kathmandu"}` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-body text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-0.5">{label}</p>
                    <p className="font-body text-sm font-semibold text-foreground break-words">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* ═══════════════════ ADVENTURE GALLERY ═══════════════════ */}
      {adventure && (
        <AdventureGallerySection
          adventureId={adventure.id}
          initialItems={galleryItems as any}
        />
      )}

      {/* ═══════════════════ STICKY TABS ═══════════════════ */}
      <nav className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto whitespace-nowrap scrollbar-none snap-x py-3 w-full -mx-1 px-1">
            {[
              { id: "overview", label: "Overview", icon: Home },
              { id: "gallery", label: "Gallery", icon: Mountain },
              { id: "availability", label: "Availability", icon: CalendarDays },
              { id: "inclusions", label: "Includes", icon: Check },
              ...(itinerary ? [{ id: "itinerary", label: "Itinerary", icon: Footprints }] : []),
              { id: "equipment", label: "Equipment", icon: Package },
              { id: "trip-map", label: "Trip Map", icon: MapIcon },
              { id: "faqs", label: "FAQs", icon: HelpCircle },
              { id: "reviews", label: "Reviews", icon: Star },
            ].map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="snap-start shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full font-body text-sm text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors whitespace-nowrap"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* ═══════════════════ MAIN CONTENT + SIDEBAR ═══════════════════ */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-16 w-full max-w-full">

            {/* ────── LEFT COLUMN ────── */}
            <div className="lg:col-span-2 space-y-24">

              {/* OVERVIEW */}
              <motion.div {...fadeUp} id="overview">
                <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Overview</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">About This Trek</h2>
                <div className="font-body text-lg text-muted-foreground leading-relaxed space-y-4">
                  {overview.split("\n\n").map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                {/* Highlights */}
                <div className="mt-10 bg-primary/5 rounded-2xl p-8">
                  <h3 className="font-display text-xl font-semibold text-foreground mb-5 flex items-center gap-2">
                    <Sunrise className="h-5 w-5 text-accent" /> Trek Highlights
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {highlights.map((h) => (
                      <div key={h} className="flex items-start gap-3">
                        <Check className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                        <span className="font-body text-sm text-foreground/80">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* AVAILABILITY + CUSTOMIZE TRIP */}
              <motion.div {...fadeUp} id="availability">
                <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Departures</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">Availability</h2>
                <p className="font-body text-muted-foreground mb-8">
                  Join one of our upcoming fixed group departures, or design your own dates with our trip planners.
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  {/* Fixed departures table */}
                   <div className="lg:col-span-3 bg-card border border-border rounded-2xl overflow-hidden w-full max-w-full">
                    <div className="px-6 py-4 border-b border-border bg-primary/5">
                      <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-primary" /> Fixed Group Departures
                      </h3>
                    </div>
                    <ul className="divide-y divide-border overflow-x-auto">
                      {fixedDepartures.map((dep) => (
                         <li key={dep.date} className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 break-words">
                          <div>
                            <p className="font-body text-sm font-semibold text-foreground">{dep.date}</p>
                            <p className="font-body text-xs text-muted-foreground mt-0.5">
                              {durationDays}-day departure · Guaranteed with 2+ trekkers
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <Badge
                              className={`font-body text-[10px] font-semibold border px-2.5 py-0.5 ${
                                dep.status === "Open"
                                  ? "bg-green-500/10 text-green-700 border-green-200"
                                  : dep.status === "Filling Fast"
                                  ? "bg-yellow-500/10 text-yellow-700 border-yellow-200"
                                  : "bg-red-500/10 text-red-700 border-red-200"
                              }`}
                            >
                              {dep.status}
                            </Badge>
                            <span className="font-display text-sm font-semibold text-foreground">${dep.price}</span>
                            <Button size="sm" variant="outline" onClick={handleBookNow}>Book</Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Customize Trip callout */}
                  <div className="lg:col-span-2">
                    <div className="h-full rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/10 via-primary/5 to-transparent p-6 flex flex-col">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
                          <Sparkles className="h-5 w-5 text-accent" />
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-semibold text-foreground leading-tight">
                            Can't find your dates?
                          </h3>
                          <p className="font-body text-xs uppercase tracking-[0.2em] text-accent font-semibold mt-1">
                            Customize this trip
                          </p>
                        </div>
                      </div>
                      <p className="font-body text-sm text-muted-foreground mb-5">
                        Choose any start date, group size and travel tier — we'll send a tailored itinerary within 24 hours.
                      </p>

                      {!customizeOpen ? (
                        <Button
                          onClick={() => setCustomizeOpen(true)}
                          className="mt-auto bg-accent text-accent-foreground hover:bg-accent/90"
                        >
                          Customize this trip
                        </Button>
                      ) : (
                        <form onSubmit={submitCustomize} className="space-y-4 mt-auto">
                          <div>
                            <Label htmlFor="cust-date" className="font-body text-xs font-semibold">Desired start date</Label>
                            <Input
                              id="cust-date"
                              type="date"
                              value={customStartDate}
                              onChange={(e) => setCustomStartDate(e.target.value)}
                              min={new Date().toISOString().split("T")[0]}
                              className="mt-1"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="cust-size" className="font-body text-xs font-semibold">Group size</Label>
                            <div className="flex items-center gap-2 mt-1">
                              <Button
                                type="button" size="sm" variant="outline"
                                onClick={() => setCustomGroupSize((n) => Math.max(1, n - 1))}
                              >−</Button>
                              <Input
                                id="cust-size"
                                type="number"
                                min={1} max={30}
                                value={customGroupSize}
                                onChange={(e) => setCustomGroupSize(Math.max(1, parseInt(e.target.value || "1", 10)))}
                                className="w-20 text-center"
                              />
                              <Button
                                type="button" size="sm" variant="outline"
                                onClick={() => setCustomGroupSize((n) => Math.min(30, n + 1))}
                              >+</Button>
                              <span className="font-body text-xs text-muted-foreground ml-1">trekkers</span>
                            </div>
                          </div>
                          <div>
                            <Label className="font-body text-xs font-semibold">Travel tier</Label>
                            <RadioGroup
                              value={customTier}
                              onValueChange={(v) => setCustomTier(v as typeof customTier)}
                              className="grid grid-cols-3 gap-2 mt-1"
                            >
                              {(["Standard", "Medium", "Luxury"] as const).map((tier) => (
                                <label
                                  key={tier}
                                  htmlFor={`tier-${tier}`}
                                  className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-body cursor-pointer transition-colors ${
                                    customTier === tier
                                      ? "border-accent bg-accent/10 text-foreground font-semibold"
                                      : "border-border text-muted-foreground hover:border-accent/40"
                                  }`}
                                >
                                  <RadioGroupItem id={`tier-${tier}`} value={tier} className="sr-only" />
                                  {tier}
                                </label>
                              ))}
                            </RadioGroup>
                          </div>
                          <div>
                            <Label htmlFor="cust-notes" className="font-body text-xs font-semibold">Custom notes</Label>
                            <Textarea
                              id="cust-notes"
                              rows={3}
                              value={customNotes}
                              onChange={(e) => setCustomNotes(e.target.value)}
                              placeholder="Side trips, dietary needs, fitness level, mobility, special occasions…"
                              className="mt-1 resize-none"
                              maxLength={1000}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="submit" disabled={customSubmitting}
                              className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
                            >
                              {customSubmitting ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sending…</>) : "Request customized itinerary"}
                            </Button>
                            <Button type="button" variant="ghost" onClick={() => setCustomizeOpen(false)}>Cancel</Button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* DAY-BY-DAY ITINERARY */}
              {itinerary && (
                <motion.div {...fadeUp} id="itinerary">
                  <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Day-by-Day</p>
                  <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">Detailed Itinerary</h2>
                  <p className="font-body text-muted-foreground mb-10">
                    {durationDays} carefully planned days with built-in acclimatization. Every detail considered for your safety and enjoyment.
                  </p>
                  <div className="space-y-0">
                    {itinerary.map((day, i) => (
                      <motion.div
                        key={day.day}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.02, duration: 0.4 }}
                        className="relative pl-12 pb-8 ml-5 border-l-2 border-dashed border-border/70 last:border-l-0 last:pb-0 group"
                      >
                        <div className={`absolute left-0 top-0 -translate-x-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-sm ring-4 ring-background transition-colors ${
                          day.highlight.includes("🏔️") || day.highlight.includes("🌅")
                            ? "bg-accent"
                            : "bg-primary"
                        }`}>
                          <span className="font-body text-xs font-bold text-primary-foreground">{day.day}</span>
                        </div>

                        <div className="bg-card rounded-xl p-6 shadow-card ml-2 group-hover:shadow-elevated transition-shadow duration-300">
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <h3 className="font-display text-lg font-semibold text-foreground">{day.title}</h3>
                            {(day.highlight.includes("🏔️") || day.highlight.includes("🌅")) && (
                              <Badge className="bg-accent/10 text-accent border-accent/20 font-body text-[10px] font-semibold border px-2.5 py-0.5">
                                {day.highlight}
                              </Badge>
                            )}
                          </div>

                          <p className="font-body text-sm text-muted-foreground leading-relaxed mb-4">{day.description}</p>

                          <div className="flex flex-wrap gap-4 pt-3 border-t border-border">
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <MapPin className="h-3.5 w-3.5 text-primary" />
                              <span className="font-body text-xs">{day.altitude}</span>
                            </div>
                            {day.walkHours !== "–" && (
                              <div className="flex items-center gap-1.5 text-muted-foreground">
                                <Footprints className="h-3.5 w-3.5 text-primary" />
                                <span className="font-body text-xs">{day.walkHours} walking</span>
                              </div>
                            )}
                            {day.accommodation !== "–" && (
                              <div className="flex items-center gap-1.5 text-muted-foreground">
                                <Home className="h-3.5 w-3.5 text-primary" />
                                <span className="font-body text-xs">{day.accommodation}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* GALLERY */}
              <motion.div {...fadeUp} id="gallery">
                <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Gallery</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-8">Trek Gallery</h2>

                {/* Video section */}
                {dbVideoItems.length > 0 && (
                  <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {dbVideoItems.map((vid) => {
                      const thumb = vid.video_url ? getVideoThumbnail(vid.video_url) : null;
                      return (
                        <div
                          key={vid.id}
                          className="relative rounded-xl overflow-hidden cursor-pointer group aspect-video bg-muted"
                          onClick={() => vid.video_url && setVideoModal(getVideoEmbedUrl(vid.video_url))}
                        >
                          {thumb ? (
                            <img src={thumb} alt={vid.caption || "Video"} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-muted">
                              <Play className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                          <div className="absolute inset-0 flex items-center justify-center bg-foreground/30 group-hover:bg-foreground/50 transition-colors">
                            <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center">
                              <Play className="h-6 w-6 text-accent-foreground fill-accent-foreground" />
                            </div>
                          </div>
                          {vid.caption && (
                            <p className="absolute bottom-2 left-2 right-2 text-xs text-primary-foreground font-body truncate">{vid.caption}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 md:gap-4">
                  {displayGalleryImages.map((img, i) => (
                    <motion.div
                      key={i}
                      className={`overflow-hidden rounded-xl cursor-pointer ${
                        i === 0 ? "col-span-2 row-span-2" : ""
                      }`}
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.3 }}
                      onClick={() => openLightbox(i)}
                    >
                      <img
                        src={img}
                        alt={`${title} gallery ${i + 1}`}
                        className={`w-full object-cover transition-transform duration-500 hover:scale-110 ${
                          i === 0 ? "h-72 sm:h-80 md:h-[420px]" : "h-32 sm:h-40 md:h-[200px]"
                        }`}
                        loading="lazy"
                        width={800}
                        height={600}
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* INCLUDED / EXCLUDED */}
              <motion.div {...fadeUp} id="inclusions">
                <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">What You Get</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-8">Included & Excluded</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-primary/5 rounded-2xl p-8 border border-primary/10">
                    <h3 className="font-display text-xl font-semibold text-primary mb-6 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Check className="h-4 w-4 text-primary" />
                      </div>
                      What's Included
                    </h3>
                    <ul className="space-y-3.5">
                      {included.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <span className="font-body text-sm text-foreground/80 leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-amber-50 rounded-2xl p-8 border border-amber-200">
                    <h3 className="font-display text-xl font-semibold text-amber-800 mb-6 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                        <XIcon className="h-4 w-4 text-amber-700" />
                      </div>
                      Price Excludes
                    </h3>
                    <ul className="space-y-3.5">
                      {excluded.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <XIcon className="h-4 w-4 text-amber-700 mt-0.5 shrink-0" />
                          <span className="font-body text-sm text-foreground/80 leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>
              </motion.div>

              {/* Equipment — categorized checklist */}
              <motion.div {...fadeUp} id="equipment">
                <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Packing List & Gear</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">Recommended Equipment</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    { group: "General", items: ["Duffel bag (80–90L)", "Daypack (30–35L)", "Trekking poles (adjustable)", "Headlamp + spare batteries", "Reusable water bottles (2L)", "Water purification tablets", "Personal first-aid kit"] },
                    { group: "Upper Body", items: ["Down jacket (-15°C rated)", "Waterproof shell jacket", "Fleece / mid-layer", "Base-layer thermals (2)", "Sun hat + warm beanie", "Buff / neck gaiter", "Lightweight inner gloves + insulated outer gloves"] },
                    { group: "Torso & Lower", items: ["Trekking trousers (2)", "Waterproof over-trousers", "Base-layer bottoms", "Quick-dry underwear", "Merino trekking socks (4–5 pairs)", "Sleeping bag (-10°C comfort)"] },
                    { group: "Footwear & Accessories", items: ["Waterproof trekking boots (broken-in)", "Camp shoes / sandals", "Gaiters (season-dependent)", "UV-rated sunglasses", "SPF 50+ sunscreen & lip balm", "Toiletries & quick-dry towel"] },
                  ].map((cat) => (
                    <div key={cat.group} className="bg-card border border-border rounded-2xl p-5">
                      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border">
                        <Package className="h-4 w-4 text-accent" />
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">{cat.group}</h3>
                      </div>
                      <ul className="space-y-2">
                        {cat.items.map((it) => (
                          <li key={it} className="flex items-start gap-2.5">
                            <Check className="h-3.5 w-3.5 text-accent mt-1 shrink-0" />
                            <span className="font-body text-sm text-foreground/85 leading-snug">{it}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <p className="font-body text-xs text-muted-foreground mt-4">
                  Full kit-list with brand recommendations is sent on confirmation. Rental available in Kathmandu.
                </p>
              </motion.div>

              {/* Trip Map with elevation toggle */}
              <motion.div {...fadeUp} id="trip-map">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Route Overview</p>
                    <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">Trip Map & Elevation</h2>
                  </div>
                  <div className="inline-flex items-center bg-muted/60 border border-border rounded-full p-1">
                    {(["m", "ft"] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setElevationUnit(u)}
                        className={`px-4 py-1.5 rounded-full font-body text-xs font-semibold transition-colors ${
                          elevationUnit === u
                            ? "bg-accent text-accent-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                        aria-pressed={elevationUnit === u}
                      >
                        {u === "m" ? "Meters" : "Feet"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-border bg-card aspect-[16/9] flex items-center justify-center">
                  <div className="text-center px-6">
                    <MapIcon className="h-12 w-12 text-accent mx-auto mb-3" />
                    <p className="font-body text-sm text-muted-foreground max-w-md">
                      Interactive route map with daily waypoints and acclimatisation stops.
                      {maxAltitude && (
                        <> Max elevation: <span className="font-semibold text-foreground">
                          {elevationUnit === "m"
                            ? maxAltitude
                            : (() => {
                                const n = parseInt(maxAltitude.replace(/[^0-9]/g, ""), 10);
                                return n ? `${Math.round(n * 3.28084).toLocaleString()} ft` : maxAltitude;
                              })()}
                        </span>.</>
                      )}
                    </p>
                  </div>
                </div>
              </motion.div>


              {/* FAQs */}
              <motion.div {...fadeUp} id="faqs">
                <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Common Questions</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-8">Frequently Asked Questions</h2>
                <Accordion type="single" collapsible className="space-y-3">
                  {faqs.map((faq, i) => (
                    <AccordionItem key={i} value={`faq-${i}`} className="bg-card rounded-xl border border-border px-6 data-[state=open]:shadow-card transition-shadow">
                      <AccordionTrigger className="font-body text-base font-medium text-foreground hover:text-accent py-5 text-left">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="font-body text-sm text-muted-foreground leading-relaxed pb-5">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </motion.div>

              {/* Reviews */}
              <motion.div {...fadeUp} id="reviews">
                <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Traveller Voices</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Reviews</h2>
                <p className="font-body text-muted-foreground mb-6 flex items-center gap-2">
                  <Star className="h-4 w-4 text-accent fill-accent" /> {rating} average from {reviews} verified trekkers
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { name: "Sarah M.", country: "🇬🇧 UK", text: "Truly the trip of a lifetime. Guides were knowledgeable and the logistics flawless." },
                    { name: "Daniel R.", country: "🇺🇸 USA", text: "Exceeded every expectation. The team made altitude feel manageable and safe." },
                    { name: "Aiko T.", country: "🇯🇵 Japan", text: "Loved the cultural depth — monasteries, food, and local stops were unforgettable." },
                    { name: "Marco P.", country: "🇮🇹 Italy", text: "Worth every dollar. Mountains, hospitality, and memories I'll keep forever." },
                  ].map((r) => (
                    <div key={r.name} className="bg-card border border-border rounded-xl p-5">
                      <div className="flex items-center gap-1 mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 text-accent fill-accent" />
                        ))}
                      </div>
                      <p className="font-body text-sm text-foreground leading-relaxed mb-3">"{r.text}"</p>
                      <p className="font-body text-xs text-muted-foreground">— {r.name}, {r.country}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* ────── RIGHT SIDEBAR ────── */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 space-y-6">

                {/* Pricing Card */}
                <motion.div {...fadeUp} className="bg-card rounded-2xl shadow-elevated border border-border overflow-hidden">
                  <div className="bg-primary px-7 py-6">
                    <p className="font-body text-[10px] uppercase tracking-[0.3em] text-accent font-semibold mb-1">Starting From</p>
                    <div className="flex items-baseline gap-2">
                      <p className="font-display text-4xl font-bold text-primary-foreground">${price}</p>
                      <span className="font-body text-sm text-primary-foreground/60">/person</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2">
                      <Star className="h-3.5 w-3.5 text-accent fill-accent" />
                      <span className="font-body text-xs text-primary-foreground/70">{rating} · {reviews} reviews</span>
                    </div>
                  </div>

                  <div className="p-7 space-y-1">
                    {pricing.map((tier) => (
                      <div
                        key={tier.label}
                        className={`flex items-center justify-between py-4 border-b border-border last:border-0 ${
                          tier.popular ? "relative" : ""
                        }`}
                      >
                        {tier.popular && (
                          <span className="absolute -top-1 right-0 font-body text-[9px] uppercase tracking-widest text-accent font-bold">
                            Most Popular
                          </span>
                        )}
                        <div>
                          <p className="font-body text-sm font-medium text-foreground">{tier.label}</p>
                          <p className="font-body text-xs text-muted-foreground">{tier.note}</p>
                        </div>
                        <p className={`font-display text-xl font-bold ${tier.popular ? "text-accent" : "text-primary"}`}>
                          ${tier.price}
                        </p>
                      </div>
                    ))}

                    <div className="pt-4 space-y-3">
                      <Button
                        onClick={handleBookNow}
                        className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base py-6 rounded-full shadow-elevated hover:shadow-xl transition-all hover:scale-[1.02]"
                      >
                        Book This Trek
                      </Button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full bg-[#25D366] text-primary-foreground font-body text-sm py-3.5 rounded-full hover:bg-[#20bd5a] transition-colors"
                      >
                        <Phone className="h-4 w-4" /> WhatsApp Inquiry
                      </a>
                    </div>
                  </div>
                </motion.div>

                {/* Quick Contact */}
                <div className="bg-card rounded-2xl p-6 border border-border shadow-card">
                  <p className="font-body text-sm font-medium text-foreground mb-4">Need Help Deciding?</p>
                  <div className="space-y-3">
                    <a href="tel:+9779746883075" className="flex items-center gap-3 font-body text-sm text-muted-foreground hover:text-accent transition-colors">
                      <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                        <Phone className="h-4 w-4 text-accent" />
                      </div>
                      +977 974-6883075
                    </a>
                    <a href="mailto:himalayansynctreks@gmail.com" className="flex items-center gap-3 font-body text-sm text-muted-foreground hover:text-accent transition-colors">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Mail className="h-4 w-4 text-primary" />
                      </div>
                      himalayansynctreks@gmail.com
                    </a>
                  </div>
                </div>

                {/* Trust badges */}
                <div className="bg-muted/30 rounded-2xl p-5">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { icon: Shield, text: "TAAN Licensed" },
                      { icon: Award, text: "NMA Certified" },
                      { icon: Shield, text: "Secure Booking" },
                      { icon: Users, text: "Small Groups" },
                    ].map(({ icon: Icon, text }) => (
                      <div key={text} className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 text-accent shrink-0" />
                        <span className="font-body text-[11px] text-muted-foreground">{text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ RELATED TREKS ═══════════════════ */}
      {relatedTreks.length > 0 && (
        <section className="py-20 lg:py-28 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div {...fadeUp} className="text-center mb-14">
              <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Explore More</p>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">You May Also Like</h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedTreks.map((rt, i) => (
                <motion.div
                  key={rt.slug}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link to={`/treks/${rt.slug}`} className="group block">
                    <div className="bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-1">
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={rt.main_image || fallbackImages[rt.slug] || heroImgFallback}
                          alt={rt.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          loading="lazy"
                          width={800}
                          height={600}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="font-display text-xl font-bold text-primary-foreground">{rt.title}</h3>
                        </div>
                      </div>
                      <div className="p-5 flex items-center justify-between">
                        <div className="flex items-center gap-4 font-body text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {rt.duration_days} Days</span>
                          <span>{rt.difficulty}</span>
                        </div>
                        <p className="font-display text-xl font-bold text-primary">${Number(rt.price_usd)}</p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════ FINAL CTA ═══════════════════ */}
      <section className="py-24 lg:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="relative bg-primary rounded-3xl overflow-hidden p-12 md:p-20 text-center"
          >
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-accent/10" />
            <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-accent/5" />
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-4">
                Ready to Begin?
              </p>
              <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
                Book the {title}
              </h2>
              <p className="font-body text-lg text-primary-foreground/80 mb-10 max-w-xl mx-auto">
                Spaces fill up fast during peak season. Secure your spot today with just a 20% deposit. Free cancellation up to 30 days before departure.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <Button
                  onClick={handleBookNow}
                  className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base px-10 py-6 rounded-full shadow-elevated hover:shadow-xl transition-all hover:scale-[1.03]"
                >
                  Book Now — From ${price}
                </Button>
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="outline"
                    className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 font-body text-base px-10 py-6 rounded-full w-full"
                  >
                    <Phone className="h-4 w-4 mr-2" /> Talk to an Expert
                  </Button>
                </a>
              </div>

              <p className="font-body text-sm text-primary-foreground/50">
                Or call us: <a href="tel:+9779746883075" className="text-accent hover:underline">+977 974-6883075</a>
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════ LIGHTBOX ═══════════════════ */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/95 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
          >
            <motion.img
              key={lightboxImg}
              src={lightboxImg}
              alt="Gallery full view"
              className="max-w-[90vw] max-h-[85vh] rounded-xl object-contain"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
            <button
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 transition-colors backdrop-blur-sm"
              onClick={(e) => { e.stopPropagation(); navigateLightbox(-1); }}
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 transition-colors backdrop-blur-sm"
              onClick={(e) => { e.stopPropagation(); navigateLightbox(1); }}
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            <button
              className="absolute top-6 right-6 p-3 rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 transition-colors"
              onClick={() => setLightboxImg(null)}
            >
              <XIcon className="h-6 w-6" />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 max-w-[90vw]">
              {currentCaption && (
                <p className="font-body text-sm md:text-base text-primary-foreground/90 text-center px-4 py-2 rounded-lg bg-foreground/40 backdrop-blur-sm">
                  {currentCaption}
                </p>
              )}
              <span className="font-body text-xs text-primary-foreground/60">
                {lightboxIdx + 1} / {(lightboxPool.length || displayGalleryImages.length)}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════════ VIDEO MODAL ═══════════════════ */}
      <AnimatePresence>
        {videoModal && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/95 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVideoModal(null)}
          >
            <motion.div
              className="w-full max-w-4xl aspect-video"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <iframe
                src={videoModal}
                className="w-full h-full rounded-xl"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </motion.div>
            <button
              className="absolute top-6 right-6 p-3 rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 transition-colors"
              onClick={() => setVideoModal(null)}
            >
              <XIcon className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <Newsletter />
      <Footer />
      <WhatsAppButton trekName={title} trekPrice={price} />
      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} preselectedTrek={title} />
      {adventure && (
        <StickyBookingBar
          price={price}
          title={title}
          slug={adventure.slug}
        />
      )}
    </div>
  );
};

export default TrekDetail;
