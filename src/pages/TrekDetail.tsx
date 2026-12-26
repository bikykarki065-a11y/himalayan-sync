import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, TrendingUp, MapPin, Calendar, Users, Star, Mountain,
  Check, X as XIcon, Phone, ArrowLeft, Footprints, Home, Mail,
  Shield, Award, ChevronLeft, ChevronRight, Sunrise, Loader2,
  Package, Map as MapIcon, HelpCircle, FileText, Tag, DollarSign,
  AlertCircle, Info, CheckCircle2, ChevronDown, CheckSquare, Square,
  RotateCcw, Sparkles, Utensils, Bus, ShieldAlert, BookOpen, Layers,
  Compass, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import TrekHeroGallery, { HIMALAYAN_TERTIARY_STOCK } from "@/components/TrekHeroGallery";
import PhotoGalleryModal, { GalleryPhoto } from "@/components/PhotoGalleryModal";

import { getMountainCardPhotos } from "@/data/babaGalleries";
import { getHimalayanSyncPhotos, getTrekCardImage } from "@/data/himalayanPhotos";
import { tripBySlug, getTripBySlug } from "@/data/tripCatalog";
import { getItineraryPackageData, ItineraryPackageData } from "@/data/itineraryCatalog";
import { resolveDynamicItinerary, DEFAULT_PACKING_CATEGORIES, ResolvedItineraryDay } from "@/lib/dynamicItineraryResolver";
import { resolveTrekSections, TrekSectionsResolved } from "@/lib/trekSectionsResolver";
import { supabase } from "@/integrations/supabase/client";
import { useCurrency } from "@/contexts/CurrencyContext";
import {
  getLocalTrekData,
  subscribeToTrekUpdates,
  fetchTrekData,
  TrekCustomData
} from "@/lib/trekManagerStorage";
import { loadTripExtras, TripExtras } from "@/lib/tripExtras";

const ADVENTURE_OVERRIDES_KEY = "hs_adventure_overrides_v1";
function getAdventureOverride(slug: string): Record<string, any> | null {
  try {
    const raw = localStorage.getItem(ADVENTURE_OVERRIDES_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw);
    return all[slug] || null;
  } catch {
    return null;
  }
}

// ─── Static Fallback Images ───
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
import heroImgFallback from "@/assets/trek-ebc-hero.jpg";

const fallbackImages: Record<string, string> = {
  "everest-base-camp": trekEverest,
  "annapurna-circuit": trekAnnapurna,
  "langtang-valley": trekLangtang,
  "manaslu-circuit": trekManaslu,
  "upper-mustang": trekMustang,
  "mardi-himal": trekMardi,
  "gokyo-lakes": trekGokyo,
  "annapurna-base-camp": trekAbc,
  "poon-hill": trekPoonhill,
  "kanchenjunga": trekKanchenjunga,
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
  main_image: string | null;
}

interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  media_type: string;
  video_url: string | null;
  sort_order?: number;
}

const TrekDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [bookingOpen, setBookingOpen] = useState(false);
  const [adventure, setAdventure] = useState<Adventure | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [customTrekData, setCustomTrekData] = useState<TrekCustomData | null>(() => getLocalTrekData(slug || ""));
  const [tripExtras, setTripExtras] = useState<TripExtras>(() => loadTripExtras(slug || ""));
  const [adventureOverride, setAdventureOverride] = useState<Record<string, any> | null>(() => getAdventureOverride(slug || ""));

  useEffect(() => {
    if (!slug) return;
    setTripExtras(loadTripExtras(slug));
    setAdventureOverride(getAdventureOverride(slug));
    fetchTrekData(slug).then((res) => {
      if (res) setCustomTrekData(res);
    });
    const refreshLocal = () => {
      setCustomTrekData(getLocalTrekData(slug));
      setTripExtras(loadTripExtras(slug));
      setAdventureOverride(getAdventureOverride(slug));
    };
    const unsubscribe = subscribeToTrekUpdates(slug, refreshLocal);
    window.addEventListener("hs_adventure_updated", refreshLocal);
    return () => {
      unsubscribe();
      window.removeEventListener("hs_adventure_updated", refreshLocal);
    };
  }, [slug]);

  // Dynamic document data parsed from Desktop/iternary files
  const packageDoc = useMemo<ItineraryPackageData | null>(() => {
    return getItineraryPackageData(slug || "");
  }, [slug]);

  const catTrip = useMemo(() => (slug ? tripBySlug(slug) : null), [slug]);

  useEffect(() => {
    if (!slug) return;
    async function fetchTrekData() {
      setLoading(true);
      try {
        const { data: adv, error } = await supabase
          .from("adventures")
          .select("*")
          .ilike("slug", slug)
          .eq("is_archived", false)
          .maybeSingle();

        if (error) {
          console.warn("Supabase fetch adventure error:", error.message);
        }

        if (adv) {
          setAdventure(adv as Adventure);
          try {
            const { data: gal } = await supabase
              .from("adventure_gallery")
              .select("*")
              .eq("adventure_id", adv.id)
              .order("sort_order");
            if (gal) setGalleryItems(gal as unknown as GalleryItem[]);
          } catch (gErr) {
            console.warn("Gallery fetch error:", gErr);
          }
        } else {
          // Build fallback object from catalog or Desktop document
          const catTrip = tripBySlug(slug);
          const dynamicTitle =
            packageDoc?.rawTitle ||
            catTrip?.title ||
            slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
          const dynamicDuration =
            catTrip?.days || (packageDoc?.itineraryDays?.length || 12);
          setAdventure({
            id: slug,
            title: dynamicTitle,
            slug: slug,
            description:
              packageDoc?.metaDesc ||
              catTrip?.summary ||
              "Ultimate Himalayan adventure.",
            difficulty: catTrip?.difficulty || "Moderate to Strenuous",
            duration_days: dynamicDuration,
            price_usd: catTrip?.priceFromUSD || 1499,
            rating: 4.9,
            max_altitude: catTrip?.maxAltitude || "5,416 m",
            best_season: catTrip?.bestSeason || "Mar–May & Sep–Nov",
            region: catTrip?.region || "Himalayas, Nepal",
            main_image: fallbackImages[slug] || heroImgFallback,
          });
        }
      } catch (err) {
        console.error("Error in TrekDetail fetchTrekData:", err);
        const catTrip = tripBySlug(slug);
        const dynamicTitle =
          packageDoc?.rawTitle ||
          catTrip?.title ||
          slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        const dynamicDuration =
          catTrip?.days || (packageDoc?.itineraryDays?.length || 12);
        setAdventure({
          id: slug,
          title: dynamicTitle,
          slug: slug,
          description:
            packageDoc?.metaDesc ||
            catTrip?.summary ||
            "Ultimate Himalayan adventure.",
          difficulty: catTrip?.difficulty || "Moderate to Strenuous",
          duration_days: dynamicDuration,
          price_usd: catTrip?.priceFromUSD || 1499,
          rating: 4.9,
          max_altitude: catTrip?.maxAltitude || "5,416 m",
          best_season: catTrip?.bestSeason || "Mar–May & Sep–Nov",
          region: catTrip?.region || "Himalayas, Nepal",
          main_image: fallbackImages[slug] || heroImgFallback,
        });
      } finally {
        setLoading(false);
      }
    }

    fetchTrekData();
  }, [slug, packageDoc]);

  const { currency, formatPrice } = useCurrency();
  const [selectedTierIdx, setSelectedTierIdx] = useState<number | null>(null);

  const handleBookNow = () => {
    const chosen = selectedTierIdx !== null ? sections.groupTiers[selectedTierIdx] : null;
    if (chosen?.custom) {
      setBookingOpen(true);
      return;
    }
    if (slug) {
      const paxParam = chosen?.minPax ? `?pax=${chosen.minPax}` : "";
      navigate(`/checkout/${slug}${paxParam}`);
    }
  };

  const title = adventureOverride?.title || adventure?.title || catTrip?.title || packageDoc?.rawTitle || slug?.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Himalayan Expedition";
  const price = Number(adventureOverride?.price_usd) || adventure?.price_usd || 1499;
  const rating = adventure?.rating || 4.9;
  const difficulty = adventureOverride?.difficulty || adventure?.difficulty || "Moderate to Strenuous";
  const durationDays = Number(adventureOverride?.duration_days) || adventure?.duration_days || (packageDoc?.itineraryDays?.length || 12);
  const heroImage = adventureOverride?.thumbnail_url || adventureOverride?.main_image || adventure?.main_image || fallbackImages[slug || ""] || heroImgFallback;
  const maxAltitude = adventureOverride?.max_altitude || adventure?.max_altitude || "5,416 m";
  const bestSeason = adventureOverride?.best_season || adventure?.best_season || "Mar–May & Sep–Nov";
  const region = adventureOverride?.region || adventure?.region || "Himalayas, Nepal";

  // Dynamic photo pipeline with Admin Custom Gallery Priority:
  // 1. Top Priority: Admin custom gallery from trekManagerStorage / Supabase
  // 2. Local himalayan-sync photo assets matching title (/himalayan-sync photo/{title} {1-5}.jpg)
  // 3. Database gallery images from Supabase (adventure_gallery)
  // 4. Secondary mountain card gallery photos
  // 5. Tertiary: High-resolution Himalayan stock images
  const extraHeroUrls = (tripExtras.heroImages || []).filter((u) => !!u && u.trim().length > 0);
  const adminGallery = customTrekData?.gallery?.length
    ? customTrekData.gallery
    : extraHeroUrls.map((url, idx) => ({ id: `extra-${idx}`, url, caption: `${title} — Photo ${idx + 1}` }));
  const adminGalleryUrls = adminGallery.map((g) => g.url).filter(Boolean);
  const galleryUrls = adminGalleryUrls.length > 0 ? adminGalleryUrls : galleryItems.map((g) => g.image_url).filter(Boolean);
  const himalayanPhotos = getHimalayanSyncPhotos(title, slug);
  const babaPhotos = getMountainCardPhotos(slug || "", heroImage);

  // Top 5-Photo Grid slots: If admin provided gallery photos, use them directly!
  const heroSlots = adminGalleryUrls.length >= 5
    ? adminGalleryUrls.slice(0, 5)
    : adminGalleryUrls.length > 0
    ? [0, 1, 2, 3, 4].map((i) => adminGalleryUrls[i] || himalayanPhotos[i] || babaPhotos[i] || heroImage || HIMALAYAN_TERTIARY_STOCK[i])
    : himalayanPhotos && himalayanPhotos.length >= 5
    ? himalayanPhotos
    : [0, 1, 2, 3, 4].map((i) => himalayanPhotos[i] || babaPhotos[i] || galleryUrls[i] || heroImage || HIMALAYAN_TERTIARY_STOCK[i]);

  // Dynamic photo gallery objects for Fullscreen Lightbox Modal
  const galleryPhotos = useMemo<GalleryPhoto[]>(() => {
    const result: GalleryPhoto[] = [];
    const seen = new Set<string>();

    // 1. Admin custom gallery from trekManagerStorage
    adminGallery.forEach((g, idx) => {
      if (g.url && !seen.has(g.url)) {
        seen.add(g.url);
        result.push({
          id: g.id || `custom-photo-${idx}`,
          image_url: g.url,
          caption: g.caption || `${title} — Photo ${idx + 1}`,
          title: g.caption || `${title} — View ${idx + 1}`,
          tags: [region, difficulty, "Expedition", "Admin Photo"],
          sort_order: idx,
        });
      }
    });

    // 2. Admin photos from Supabase (adventure_gallery)
    galleryItems.forEach((g) => {
      if (g.image_url && !seen.has(g.image_url)) {
        seen.add(g.image_url);
        result.push({
          id: g.id,
          image_url: g.image_url,
          caption: g.caption || `${title} — Official Admin Photo`,
          title: g.caption || title,
          tags: [region, difficulty, "Expedition", "Nepal"],
          sort_order: g.sort_order,
        });
      }
    });

    // 3. Local Himalayan Sync photos (/himalayan-sync photo/{Title} {1-5}.jpg)
    himalayanPhotos.forEach((url, i) => {
      if (url && !seen.has(url)) {
        seen.add(url);
        result.push({
          image_url: url,
          caption: `${title} — Expedition Trail View ${i + 1}`,
          title: `${title} — Trail View ${i + 1}`,
          tags: [region, "Scenic", "Himalayas", "Trail"],
        });
      }
    });

    // 4. Featured Hero Image
    if (heroImage && !seen.has(heroImage)) {
      seen.add(heroImage);
      result.unshift({
        image_url: heroImage,
        caption: `${title} — Featured Expedition Panorama`,
        title: `${title} — Panorama`,
        tags: [region, "Mountain", "Panorama"],
      });
    }

    // 5. Secondary mountain card gallery photos
    babaPhotos.forEach((url, i) => {
      if (url && !seen.has(url)) {
        seen.add(url);
        result.push({
          image_url: url,
          caption: `${title} — Mountain Vista ${i + 1}`,
          title: `${title} — Vista ${i + 1}`,
          tags: [region, "Peak", "High Altitude"],
        });
      }
    });

    // 6. Tertiary high-resolution stock fallback
    HIMALAYAN_TERTIARY_STOCK.forEach((url, i) => {
      if (url && !seen.has(url)) {
        seen.add(url);
        result.push({
          image_url: url,
          caption: `${title} — High Altitude Landscape ${i + 1}`,
          title: `${title} — Landscape ${i + 1}`,
          tags: [region, "Glacier", "Landscape"],
        });
      }
    });

    return result;
  }, [adminGallery, galleryItems, himalayanPhotos, heroImage, babaPhotos, title, region, difficulty]);

  // Dynamic itinerary resolver
  const dynamicItinerary = useMemo<ResolvedItineraryDay[]>(() => {
    return resolveDynamicItinerary(slug || "", title, durationDays, region);
  }, [slug, title, durationDays, region, packageDoc]);

  // Effective Detailed Itinerary (Admin custom itinerary takes precedence)
  const effectiveItinerary = useMemo<ResolvedItineraryDay[]>(() => {
    if (customTrekData?.itinerary && customTrekData.itinerary.length > 0) {
      return customTrekData.itinerary.map((d, idx) => ({
        dayNumber: d.day || idx + 1,
        title: d.title || `Day ${d.day || idx + 1}`,
        description: d.description || "",
        altitude: d.altitude || undefined,
        duration: d.duration || undefined,
      }));
    }
    if (tripExtras.itinerary && tripExtras.itinerary.length > 0) {
      return tripExtras.itinerary.map((d, idx) => ({
        dayNumber: d.day || idx + 1,
        title: d.title || `Day ${d.day || idx + 1}`,
        description: d.detail || "",
      }));
    }
    return dynamicItinerary;
  }, [customTrekData, tripExtras.itinerary, dynamicItinerary]);

  // Comprehensive Structured Sections Resolver
  const sections = useMemo<TrekSectionsResolved>(() => {
    const resolved = resolveTrekSections(packageDoc, slug || "", title, durationDays, price, region, maxAltitude, difficulty);
    return {
      ...resolved,
      inclusions: tripExtras.includes.length > 0 ? tripExtras.includes : resolved.inclusions,
      exclusions: tripExtras.excludes.length > 0 ? tripExtras.excludes : resolved.exclusions,
    };
  }, [packageDoc, slug, title, durationDays, price, region, maxAltitude, difficulty, tripExtras.includes, tripExtras.excludes]);

  // Effective Day Summary (Short Overview / Route Glance)
  const effectiveDaySummaries = useMemo<{ day: number; title: string; altitude?: string }[]>(() => {
    if (customTrekData?.daySummaries && customTrekData.daySummaries.length > 0) {
      return customTrekData.daySummaries.map((d, i) => ({
        day: d.day || i + 1,
        title: d.title || `Day ${d.day || i + 1}`,
        altitude: d.altitude || undefined,
      }));
    }
    if (customTrekData?.itinerary && customTrekData.itinerary.length > 0) {
      return customTrekData.itinerary.map((d, i) => ({
        day: d.day || i + 1,
        title: d.title || `Day ${d.day || i + 1}`,
        altitude: d.altitude || undefined,
      }));
    }
    return sections.daySummaries;
  }, [customTrekData, sections.daySummaries]);

  // Multi-paragraph narrative overview for the dedicated Trek Overview section
  const effectiveOverviewParagraphs = useMemo<string[]>(() => {
    if (customTrekData?.overview_text?.trim()) {
      return customTrekData.overview_text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
    }

    if (slug?.includes("everest-base-camp") || slug?.includes("ebc")) {
      return [
        `The ${title} is a journey into the heart of the Himalayas. Over ${durationDays} days, you walk through ancient Sherpa villages, cross high suspension bridges, and stand at the foot of the world's highest mountain.`,
        `This ${durationDays}-day version is designed for trekkers who want a more relaxed pace. It includes two full acclimatization days—one in Namche Bazaar and one in Dingboche—plus an extra buffer day before the push to Base Camp. This extra day significantly reduces the risk of altitude sickness and gives you more time to soak in the mountain views.`,
        "The trek starts with a flight from Kathmandu to Lukla. From there, you follow the Dudh Koshi River through forests of pine and rhododendron. You climb to Namche Bazaar, the gateway to Everest, and continue to Tengboche Monastery, the spiritual center of the Khumbu. The trail takes you through Dingboche, Lobuche, and Gorak Shep before reaching Everest Base Camp at 5,364 meters.",
        "After Base Camp, you hike to Kala Patthar at sunrise for the best view of Everest. Then you descend through the same valley, with the mountains slowly disappearing behind you.",
        `The ${durationDays}-day itinerary gives you more time to rest, more time to explore, and a higher chance of success. If you have the extra days, this is the version we recommend.`
      ];
    }

    if (packageDoc?.metaDesc) {
      return [
        packageDoc.metaDesc,
        `Experience the legendary trails of ${title} across the magnificent ${region} terrain. Traversing high alpine passes, rhododendron forests, and traditional settlements, this ${durationDays}-day expedition is fully supported by our licensed mountain leaders and certified Sherpa guides.`,
        `Daily walking stages average 5 to 7 hours with built-in acclimatization profiles up to ${maxAltitude} to maximize your safety, comfort, and summit success. Every transfer, lodge booking, permit, and meal is handled end-to-end with zero logistical friction.`
      ];
    }

    return [
      `${title} is one of the premier trekking adventures in ${region}. Over ${durationDays} unforgettable days, you traverse pristine alpine trails, encounter welcoming local communities, and experience the raw majesty of the Himalayas up close.`,
      `Designed for both passionate hikers and seasoned mountain enthusiasts, this route features balanced daily walking times and gradual elevation gains up to ${maxAltitude}, ensuring optimal acclimatization and panoramic mountain vistas.`,
      `Every aspect of the journey—from airport transfers and permits to teahouse accommodations and full meal plans—is orchestrated with Himalayan Sync's signature safety-first logistics and licensed local guides.`
    ];
  }, [customTrekData?.overview_text, slug, title, region, durationDays, maxAltitude, packageDoc?.metaDesc]);

  // Accordion memory for detailed itinerary days
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>(() => ({
    0: true,
    1: true,
    2: true,
  }));

  const toggleDay = (idx: number) => {
    setExpandedDays((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const expandAllDays = () => {
    const all: Record<number, boolean> = {};
    effectiveItinerary.forEach((_, i) => { all[i] = true; });
    setExpandedDays(all);
  };

  const collapseAllDays = () => {
    setExpandedDays({});
  };

  // Lightbox modal state
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number>(0);

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx);
    setIsGalleryModalOpen(true);
  };

  const waMessage = `Namaste Himalayan Sync! I am inquiring about ${title} ($${price} USD). Please send departure and availability details.`;
  const waUrl = `https://wa.me/9779808775138?text=${encodeURIComponent(waMessage)}`;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[70vh]">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navbar />

      {/* ═══════════════════ 1. TOP 5-PHOTO GRID ═══════════════════ */}
      <section className="bg-white border-b border-slate-200 pt-6 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-4">
            <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
            <span>/</span>
            <Link to="/treks" className="hover:text-blue-600 transition-colors">Treks</Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold truncate">{title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-3">
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs font-semibold px-3 py-1">
              {difficulty}
            </Badge>
            <Badge className="bg-amber-100 text-amber-900 border-amber-300 text-xs font-semibold px-3 py-1 flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {rating} / 5.0 (127 Reviews)
            </Badge>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-blue-600" /> {region}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-3">
            {title}
          </h1>
          <p className="text-slate-600 text-base md:text-lg max-w-4xl leading-relaxed mb-6">
            {packageDoc?.metaDesc || adventure?.description}
          </p>

          {/* Top 5-Photo Grid (1 large on left, 4 stacked on right with See All Photos badge) */}
          <TrekHeroGallery
            images={heroSlots}
            secondaryImages={galleryUrls}
            onPhotoClick={openLightbox}
            onViewAllPhotos={() => openLightbox(0)}
          />
        </div>
      </section>

      {/* ═══════════════════ 2. ICON CIRCLE BADGES BAR ═══════════════════ */}
      <section className="bg-white border-b border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {[
              { icon: MapPin, label: "Country", value: "Nepal" },
              { icon: Clock, label: "Duration", value: `${durationDays} Days` },
              { icon: Footprints, label: "Activity", value: "Trekking" },
              { icon: Mountain, label: "Max Altitude", value: maxAltitude },
              { icon: Home, label: "Accommodation", value: "Teahouse & Lodge" },
              { icon: Utensils, label: "Meals", value: "All Included" },
              { icon: Calendar, label: "Best Season", value: "Mar–May / Sep–Nov" },
              { icon: TrendingUp, label: "Difficulty", value: difficulty },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center transition-all hover:border-blue-300">
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-2 text-blue-600">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-0.5">{label}</p>
                <p className="text-xs font-bold text-slate-900 truncate">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ STICKY SUBNAV BAR ═══════════════════ */}
      <nav className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-3 scrollbar-none whitespace-nowrap">
            {[
              { id: "overview", label: "Overview", icon: BookOpen },
              { id: "why-choose", label: "Why Choose", icon: Sparkles },
              { id: "highlights", label: "Key Highlights", icon: Sunrise },
              { id: "season", label: "Best Season", icon: Calendar },
              { id: "audience", label: "Who It's For", icon: Users },
              { id: "day-summary", label: "Day Summary", icon: Compass },
              { id: "inclusions", label: "Includes & Excludes", icon: CheckCircle2 },
              { id: "logistics", label: "Logistics & Safety", icon: Shield },
              { id: "itinerary", label: "Detailed Itinerary", icon: Footprints },
              { id: "packing", label: "Packing List", icon: Package },
              { id: "cost-price", label: "Cost & Pricing", icon: DollarSign },
              { id: "faqs", label: "FAQs (20)", icon: HelpCircle },
              { id: "similar-treks", label: "Similar Treks Matrix", icon: Layers },
            ].map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <Icon className="h-3.5 w-3.5 text-blue-600" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* ═══════════════════ MAIN CONTENT BODY WITH RIGHT STICKY SIDEBAR ═══════════════════ */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* ────── LEFT 2 COLUMNS (RESTRUCTURED EXACT SEQUENCE) ────── */}
            <div className="lg:col-span-2 space-y-10">

              {/* 3. TREK OVERVIEW / INTRODUCTION BLOCK */}
              <div id="overview" className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  TREK OVERVIEW
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-4">
                  {title}
                </h2>
                <div className="space-y-4 text-slate-600 leading-relaxed text-base">
                  {effectiveOverviewParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </div>

              {/* 4. WHY CHOOSE THIS TREK */}
              <div id="why-choose" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  Expedition Rationale
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-4">
                  {sections.whyChooseTitle}
                </h2>
                <div className="prose prose-slate max-w-none text-slate-700 text-base leading-relaxed whitespace-pre-line">
                  {sections.whyChooseText}
                </div>
              </div>

              {/* 4. KEY HIGHLIGHTS */}
              <div id="highlights" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-amber-100 text-amber-900 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Unmissable Moments
                  </span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
                  <Sunrise className="h-7 w-7 text-amber-500" /> Key Highlights
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sections.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-sm font-semibold text-slate-800 leading-snug">{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. BEST SEASON FOR THIS TREK */}
              <div id="season" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  Weather & Window
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-3">
                  {sections.bestSeason.title}
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">
                  {sections.bestSeason.summary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-emerald-900 text-sm">Spring (Best Season)</span>
                      <Badge className="bg-emerald-600 text-white text-[10px]">Prime Choice</Badge>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{sections.bestSeason.spring}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sky-900 text-sm">Autumn (Best Season)</span>
                      <Badge className="bg-sky-600 text-white text-[10px]">Sharpest Skies</Badge>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{sections.bestSeason.autumn}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-bold text-slate-900 text-sm block mb-1">Winter</span>
                    <p className="text-xs text-slate-600 leading-relaxed">{sections.bestSeason.winter}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-bold text-slate-900 text-sm block mb-1">Monsoon / Summer</span>
                    <p className="text-xs text-slate-600 leading-relaxed">{sections.bestSeason.monsoon}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-amber-600 shrink-0" />
                  <p className="text-xs font-bold text-amber-900">
                    {sections.bestSeason.bestMonths}
                  </p>
                </div>
              </div>

              {/* 6. WHO THIS TREK IS FOR & 7. WHO SHOULD NOT DO THIS TREK */}
              <div id="audience" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  Suitability Assessment
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-6">
                  Trekker Suitability Guidelines
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Who This Trek Is For */}
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-6">
                    <h3 className="text-base font-bold text-emerald-950 mb-4 flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Who This Trek Is For
                    </h3>
                    <ul className="space-y-3">
                      {sections.whoThisIsFor.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs font-medium text-slate-800">
                          <Check className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Who Should Not Do This Trek */}
                  <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-6">
                    <h3 className="text-base font-bold text-rose-950 mb-4 flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-rose-600" /> Who Should Not Do This Trek
                    </h3>
                    <ul className="space-y-3">
                      {sections.whoShouldNot.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs font-medium text-slate-800">
                          <XIcon className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 8. DAY SUMMARY (SHORT OVERVIEW) */}
              <div id="day-summary" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
                      Route Glance
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                      Day Summary (Short Overview)
                    </h2>
                  </div>
                  <a href="#itinerary" className="text-xs font-bold text-blue-600 hover:underline">
                    View Full Day-by-Day →
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {effectiveDaySummaries.map((day) => (
                    <div key={day.day} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                        {day.day}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 truncate">Day {day.day}: {day.title}</p>
                        {day.altitude && <span className="text-[11px] text-slate-500 font-medium">{day.altitude}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 9. CORE SECTIONS SEQUENCE */}

              {/* A. INCLUSIONS & EXCLUSIONS */}
              <div id="inclusions" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  Package Transparency
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-6">
                  What's Included & Excluded
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Included */}
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-6">
                    <h3 className="text-base font-bold text-emerald-900 mb-4 flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" /> What Is Included
                    </h3>
                    <ul className="space-y-3">
                      {sections.inclusions.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-800">
                          <Check className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Excluded */}
                  <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-6">
                    <h3 className="text-base font-bold text-rose-900 mb-4 flex items-center gap-2">
                      <XIcon className="h-5 w-5 text-rose-600" /> What Is Excluded
                    </h3>
                    <ul className="space-y-3">
                      {sections.exclusions.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-800">
                          <XIcon className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* B. ACCOMMODATION, FOOD & TRANSPORT LOGISTICS */}
              <div id="logistics" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-8">
                <div>
                  <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block">
                    Trail Living & Ground Logistics
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                    Accommodation, Food & Transportation
                  </h2>
                </div>

                {/* Accommodation Style */}
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                  <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                    <Home className="h-5 w-5 text-blue-600" /> {sections.accommodation.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    {sections.accommodation.summary}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {sections.accommodation.details.map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Food Information */}
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                  <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                    <Utensils className="h-5 w-5 text-blue-600" /> {sections.food.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    {sections.food.summary}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {sections.food.details.map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Transportation Details */}
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                  <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                    <Bus className="h-5 w-5 text-blue-600" /> {sections.transportation.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    {sections.transportation.summary}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {sections.transportation.details.map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* C. SAFETY NOTES & BOOKING INFORMATION */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-8">
                {/* Safety Notes */}
                <div>
                  <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block">
                    Health & High Altitude Protocol
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                    <ShieldAlert className="h-7 w-7 text-blue-600" /> {sections.safetyNotes.title}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    {sections.safetyNotes.summary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                    {sections.safetyNotes.details.map((item, i) => (
                      <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <Shield className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Booking Information */}
                <div className="pt-6 border-t border-slate-200">
                  <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block">
                    Reservation Process
                  </span>
                  <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                    <BookOpen className="h-6 w-6 text-blue-600" /> {sections.bookingInfo.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    {sections.bookingInfo.summary}
                  </p>
                  <ul className="space-y-2.5 text-xs text-slate-700">
                    {sections.bookingInfo.details.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* D. DETAILED ITINERARY COMPONENT */}
              <div id="itinerary" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                  <div>
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
                      DAY-BY-DAY ROUTE
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                      Detailed {effectiveItinerary.length}-Day Itinerary
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Step-by-step route overview with daily altitude gains, walking hours, and terrain profiles.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={expandAllDays}
                      className="text-xs h-8 px-3 font-semibold text-slate-700 hover:text-blue-600 border-slate-200 hover:bg-blue-50/50"
                    >
                      Expand All
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={collapseAllDays}
                      className="text-xs h-8 px-3 font-semibold text-slate-700 hover:text-blue-600 border-slate-200 hover:bg-blue-50/50"
                    >
                      Collapse All
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  {effectiveItinerary.map((day, idx) => {
                    const isOpen = !!expandedDays[idx];
                    const dayNum = day.dayNumber || idx + 1;
                    return (
                      <div
                        key={idx}
                        className={`border rounded-xl overflow-hidden transition-all duration-200 ${
                          isOpen ? "border-blue-300 bg-slate-50/60 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleDay(idx)}
                          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left transition-colors"
                          aria-expanded={isOpen}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
                              {dayNum}
                            </span>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                              Day {dayNum}: {day.title}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {day.altitude && (
                              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                <Mountain className="h-3.5 w-3.5 text-blue-600" />
                                <span>{day.altitude}</span>
                              </span>
                            )}
                            {day.duration && (
                              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                                <Clock className="h-3.5 w-3.5 text-slate-500" />
                                <span>{day.duration}</span>
                              </span>
                            )}
                            <ChevronDown
                              className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                                isOpen ? "rotate-180 text-blue-600" : ""
                              }`}
                            />
                          </div>
                        </button>
                        {isOpen && (
                          <div className="p-5 pt-3 border-t border-slate-100 text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-white/80">
                            {(day.altitude || day.duration) && (
                              <div className="sm:hidden flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 mb-3 pb-2.5 border-b border-slate-200">
                                {day.altitude && (
                                  <span className="inline-flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                                    <Mountain className="h-3 w-3 text-blue-600" /> {day.altitude}
                                  </span>
                                )}
                                {day.duration && (
                                  <span className="inline-flex items-center gap-1 text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                                    <Clock className="h-3 w-3 text-slate-500" /> {day.duration}
                                  </span>
                                )}
                              </div>
                            )}
                            <p>{day.description}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* E. CLEAN PACKING LIST (NO CHECKLIST / NO EXPEDITION GEAR NOTES) */}
              <div id="packing" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <div className="mb-6">
                  <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
                    Expedition Gear Guide
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                    Recommended Packing List
                  </h2>
                  <p className="text-slate-600 text-sm mt-1">
                    Essential gear, layering system, footwear, and health items curated by Himalayan Sync mountain guides.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* 1. Clothing (Layering System) */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200">
                        <Layers className="h-4 w-4 text-blue-600" />
                        <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wide">
                          Clothing (Layering System)
                        </h3>
                      </div>

                      <div className="space-y-4 text-xs text-slate-700">
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Base Layer (Thermal)</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• 2 thermal tops (merino wool or synthetic)</li>
                            <li>• 2 thermal bottoms</li>
                            <li className="text-slate-500 italic">• No cotton</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Mid Layer</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• 1 fleece jacket (300 weight)</li>
                            <li>• 1 down vest or light down jacket</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Outer Layer</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• 1 heavy down jacket (700+ fill power)</li>
                            <li>• 1 waterproof/windproof jacket (Gore-Tex recommended)</li>
                            <li>• 1 pair waterproof pants (full side zips ideal)</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Trekking Pants</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• 2 pairs quick-dry pants (convertible preferred)</li>
                            <li>• 1 pair shorts (for lower elevations)</li>
                            <li>• 1 pair casual pants for Kathmandu</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Headwear & Handwear */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200">
                        <Compass className="h-4 w-4 text-blue-600" />
                        <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wide">
                          Headwear & Handwear
                        </h3>
                      </div>

                      <div className="space-y-4 text-xs text-slate-700">
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Headwear</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• 1 woolen beanie (covers ears)</li>
                            <li>• 1 wide-brim sun hat</li>
                            <li>• 1 buff / neck gaiter</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Handwear</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• 1 pair light gloves</li>
                            <li>• 1 pair heavy gloves (waterproof/windproof)</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Footwear & Gear */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200">
                        <Footprints className="h-4 w-4 text-blue-600" />
                        <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wide">
                          Footwear & Gear
                        </h3>
                      </div>

                      <div className="space-y-4 text-xs text-slate-700">
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Footwear</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• 1 pair trekking boots (waterproof, broken-in)</li>
                            <li>• 1 pair camp shoes (sneakers)</li>
                            <li>• 4-5 pairs trekking socks (wool, no cotton)</li>
                            <li>• 1 pair gaiters (for snow/mud)</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Equipment</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• Sleeping bag (-15°C rating)</li>
                            <li>• Sleeping bag liner (silk or thermal)</li>
                            <li>• Daypack (35-45L)</li>
                            <li>• Duffel bag (for porter)</li>
                            <li>• Trekking poles (adjustable)</li>
                            <li>• Headlamp (200+ lumens, spare batteries)</li>
                            <li>• Water bottles (2 x 1L)</li>
                            <li>• Water purification tablets/filter</li>
                            <li>• Trekking map (provided)</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4. Documents & Health */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200">
                        <FileText className="h-4 w-4 text-blue-600" />
                        <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wide">
                          Documents & Health
                        </h3>
                      </div>

                      <div className="space-y-4 text-xs text-slate-700">
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Documents</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• Passport (6+ months validity)</li>
                            <li>• Nepal visa</li>
                            <li>• Travel insurance documents (helicopter cover)</li>
                            <li>• 2 passport-sized photos</li>
                            <li>• Emergency contact list</li>
                            <li>• Flight tickets</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Health & Medicine</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• First aid kit (basic)</li>
                            <li>• Diamox (altitude medication – consult doctor)</li>
                            <li>• Ibuprofen / paracetamol</li>
                            <li>• Imodium</li>
                            <li>• Sunscreen (SPF 50+)</li>
                            <li>• Lip balm (SPF 30+)</li>
                            <li>• Hand sanitizer & wet wipes</li>
                            <li>• Personal prescribed medications</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 5. Optional Items & Seasonal Adjustments */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between md:col-span-2 lg:col-span-2">
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wide">
                          Optional Items & Seasonal Adjustments
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-700">
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Optional Items</h4>
                          <ul className="space-y-1 pl-3 border-l-2 border-blue-200">
                            <li>• Power bank (20,000mAh)</li>
                            <li>• Kindle / books</li>
                            <li>• Earplugs & sleep mask</li>
                            <li>• Quick-dry travel towel</li>
                            <li>• Camera with extra batteries</li>
                            <li>• Trail snacks (energy bars, chocolate)</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 text-xs mb-1.5 text-blue-700">Seasonal Adjustments</h4>
                          <ul className="space-y-1.5 pl-3 border-l-2 border-blue-200">
                            <li><strong className="text-slate-900">Spring (Mar–May):</strong> Light down jacket, sun hat, rain jacket</li>
                            <li><strong className="text-slate-900">Autumn (Oct–Nov):</strong> Heavy down jacket, warm gloves</li>
                            <li><strong className="text-slate-900">Winter (Dec–Feb):</strong> Heavy down jacket, fleece, thick socks, face mask</li>
                            <li><strong className="text-slate-900">Monsoon (Jun–Sep):</strong> Rain jacket, waterproof pants, quick-dry clothing</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* F. COST & PRICE SECTION */}
              <div id="cost-price" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  Transparent Pricing
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-6">
                  Cost & Price Section
                </h2>

                {/* Estimated Cost Range */}
                <h3 className="text-base font-bold text-slate-900 mb-3">Estimated Cost Range</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  {sections.costAndPrice.costRanges.map((r, i) => (
                    <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <p className="text-xs font-extrabold text-slate-900 mb-1">{r.type}</p>
                      <p className="text-xl font-extrabold text-blue-600 mb-2">{r.price}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{r.desc}</p>
                    </div>
                  ))}
                </div>

                {/* Budget Breakdown / Hidden Costs to Budget For */}
                <h3 className="text-base font-bold text-slate-900 mb-3">Budget Breakdown & Incidentals</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                  {sections.costAndPrice.budgetBreakdown.map((h, i) => (
                    <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
                      <DollarSign className="h-4 w-4 text-amber-500 mx-auto mb-1" />
                      <p className="text-xs font-bold text-slate-900">{h.item}</p>
                      <p className="text-xs font-extrabold text-blue-600 mt-0.5">{h.cost}</p>
                      <p className="text-[10px] text-slate-500 mt-1">{h.note}</p>
                    </div>
                  ))}
                </div>

                {/* Optional Upgrades Comparative Table */}
                <h3 className="text-base font-bold text-slate-900 mb-3">Optional Upgrades</h3>
                <div className="border border-slate-200 rounded-xl overflow-hidden text-xs shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                        <th className="p-3.5 pl-4">Upgrade Item</th>
                        <th className="p-3.5 pr-4 text-right">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      {sections.costAndPrice.optionalUpgrades.map((u, idx) => (
                        <tr key={idx} className={`hover:bg-slate-50 transition-colors ${idx % 2 === 1 ? "bg-slate-50/50" : ""}`}>
                          <td className="p-3.5 pl-4 font-medium">{u.item}</td>
                          <td className="p-3.5 pr-4 text-right font-bold text-blue-600">{u.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* G. FAQ SECTION (20 ITEMS) */}
              <div id="faqs" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  Trekkers' Q&A
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-6">
                  Frequently Asked Questions (20 Items)
                </h2>

                <Accordion type="single" collapsible className="space-y-3">
                  {sections.faqs.map((faq, i) => (
                    <AccordionItem key={i} value={`faq-${i}`} className="border border-slate-200 rounded-xl px-5 bg-slate-50/50">
                      <AccordionTrigger className="text-sm font-bold text-slate-900 hover:text-blue-600 text-left py-4">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-xs text-slate-600 leading-relaxed pb-4">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>

              {/* 10. CLOSING EXCERPT */}
              <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-2xl p-6 md:p-8 shadow-lg">
                <div className="flex items-center gap-2 mb-3 text-amber-400 font-bold text-xs uppercase tracking-widest">
                  <Sparkles className="h-4 w-4" /> Official Himalayan Sync Expedition
                </div>
                <p className="text-base md:text-lg font-serif italic leading-relaxed text-blue-50">
                  "{sections.closingExcerpt}"
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10 text-xs text-blue-200">
                  <span>Himalayan Sync Treks Private Limited · Nepal Licensed & Insured</span>
                  <Button
                    onClick={handleBookNow}
                    size="sm"
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg px-4"
                  >
                    Book This Expedition →
                  </Button>
                </div>
              </div>

              {/* 11. RECOMMENDATIONS & SIMILAR TREKS COMPARISON MATRIX */}
              <div id="similar-treks" className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  Comparative Exploration
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-2">
                  Similar Treks Comparison Matrix
                </h2>
                <p className="text-slate-600 text-sm mb-6">
                  Looking for variations in duration, difficulty, or luxury accommodation? Compare top alternatives handpicked by our mountain guides:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {sections.comparisonCards.map((c, i) => (
                    <div
                      key={i}
                      className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 flex flex-col hover:border-blue-400 transition-all shadow-sm"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                        <img
                          src={c.image}
                          alt={c.title}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 shadow">
                            {c.badgeType}
                          </Badge>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-base text-slate-900 mb-1">{c.title}</h3>
                          <p className="text-xs text-slate-600 mb-4 leading-relaxed">{c.reason}</p>

                          <div className="grid grid-cols-2 gap-2 text-[11px] mb-4 bg-white p-2.5 rounded-lg border border-slate-200">
                            <div>
                              <span className="text-slate-400 block">Duration</span>
                              <span className="font-bold text-slate-800">{c.days} Days</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">Max Altitude</span>
                              <span className="font-bold text-slate-800">{c.maxAltitude}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">Difficulty</span>
                              <span className="font-bold text-slate-800">{c.difficulty}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">Starting From</span>
                              <span className="font-bold text-blue-600">${c.startingPrice} USD</span>
                            </div>
                          </div>
                        </div>

                        <Link to={`/treks/${c.slug}`}>
                          <Button className="w-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold py-2 rounded-xl">
                            Explore Route Details →
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* ────── RIGHT 1 COLUMN (STREAMLINED SIDEBAR) ────── */}
            <div className="lg:col-span-1">
              <div className="sticky top-20 space-y-6">

                {/* Main Booking Pricing Card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
                  <div className="bg-blue-600 text-white p-6">
                    <p className="text-[10px] uppercase font-extrabold tracking-widest text-blue-200 mb-1">
                      {selectedTierIdx !== null && sections.groupTiers[selectedTierIdx]
                        ? `Selected: ${sections.groupTiers[selectedTierIdx].pax}`
                        : "Starting From"}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold text-white tabular-nums">
                        {formatPrice(
                          (selectedTierIdx !== null ? sections.groupTiers[selectedTierIdx]?.usdPrice : undefined) ?? price
                        )}
                      </span>
                      <span className="text-xs text-blue-200 font-medium">{currency} / person</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2 text-xs text-amber-300 font-semibold">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      4.9 / 5.0 · Guaranteed Best Price
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Streamlined Group Tier Pricing Table */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                          Group Tier Pricing
                        </p>
                        <span className="text-[11px] text-slate-500">
                          {selectedTierIdx !== null ? "Click again to clear" : "Select a tier"}
                        </span>
                      </div>
                      <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 text-xs">
                        <div className="flex justify-between p-2.5 bg-slate-50 font-bold text-slate-700">
                          <span>Group Size</span>
                          <span>Per Person</span>
                        </div>
                        {sections.groupTiers.map((tier, idx) => {
                          const isSelected = selectedTierIdx === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedTierIdx(isSelected ? null : idx)}
                              className={`w-full flex justify-between items-center p-2.5 text-left transition-colors ${
                                isSelected
                                  ? "bg-amber-50 font-bold text-amber-900 border-l-4 border-amber-500"
                                  : "bg-white text-slate-800 hover:bg-slate-50"
                              }`}
                            >
                              <span>{tier.pax}</span>
                              <span className={`tabular-nums ${isSelected ? "font-extrabold text-amber-600" : tier.custom ? "font-semibold text-blue-600" : "font-semibold text-slate-900"}`}>
                                {tier.usdPrice ? formatPrice(tier.usdPrice) : tier.price}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Action CTAs: BOOK NOW, CHECK AVAILABILITY, INQUIRE NOW */}
                    <div className="space-y-3">
                      <Button
                        onClick={handleBookNow}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-base py-6 rounded-xl shadow-lg hover:shadow-xl transition-all"
                      >
                        {selectedTierIdx !== null && sections.groupTiers[selectedTierIdx]?.custom
                          ? "REQUEST CUSTOM QUOTE"
                          : `BOOK NOW — ${formatPrice(
                              (selectedTierIdx !== null ? sections.groupTiers[selectedTierIdx]?.usdPrice : undefined) ?? price
                            )}`}
                      </Button>

                      <Button
                        onClick={() => setBookingOpen(true)}
                        variant="outline"
                        className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-bold text-sm py-5 rounded-xl"
                      >
                        CHECK AVAILABILITY
                      </Button>

                      <a href={waUrl} target="_blank" rel="noopener noreferrer" className="block">
                        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-5 rounded-xl">
                          <Phone className="h-4 w-4 mr-2" /> INQUIRE NOW
                        </Button>
                      </a>
                    </div>

                    {/* Guarantees */}
                    <div className="pt-4 border-t border-slate-200 space-y-2 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>Instant Booking Confirmation</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>100% Guaranteed Departures</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>Free Date Changes up to 30 Days</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════ FULLSCREEN LIGHTBOX GALLERY MODAL ═══════════════════ */}
      <PhotoGalleryModal
        isOpen={isGalleryModalOpen}
        onClose={() => setIsGalleryModalOpen(false)}
        photos={galleryPhotos}
        initialIndex={lightboxIdx}
        trekTitle={title}
      />

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        preselectedTrek={title}
        trekPrice={price}
      />

      <StickyBookingBar price={price} title={title} slug={slug} onFallbackClick={handleBookNow} />
      <WhatsAppButton />
      <Newsletter />
      <Footer />
    </div>
  );
};

export default TrekDetail;
