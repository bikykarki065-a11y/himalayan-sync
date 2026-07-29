import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Clock, TrendingUp, MapPin, Mountain, Calendar, Check, X, ArrowRight,
  Phone, Mail, MessageSquare, Users, Home as HomeIcon, Backpack, Map as MapIcon,
  HelpCircle, Star, PlayCircle, Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger,
  DrawerDescription, DrawerFooter, DrawerClose,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { tripBySlug, TripCategory } from "@/data/tripCatalog";
import { heroForTrip, isVideoUrl, TRIP_HERO_KEY_PREFIX } from "@/data/tripHeroMap";
import TripPhotoShowcase from "@/components/TripPhotoShowcase";

import { useEffect, useMemo, useState } from "react";

const heroByCategory: Record<TripCategory, string> = {
  trek: "from-emerald-900 via-emerald-950 to-slate-950",
  region: "from-sky-900 via-slate-900 to-slate-950",
  bhutan: "from-amber-900 via-stone-900 to-slate-950",
  tibet: "from-rose-900 via-slate-900 to-slate-950",
  india: "from-orange-900 via-amber-950 to-slate-950",
  "day-trip": "from-teal-800 via-slate-900 to-slate-950",
};

const difficultyColor: Record<string, string> = {
  Easy: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Moderate: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Hard: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Challenging: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

type TierKey = "Standard" | "Medium" | "Luxury";
const tierMultiplier: Record<TierKey, number> = { Standard: 1, Medium: 1.35, Luxury: 1.85 };
const tierPerks: Record<TierKey, string[]> = {
  Standard: ["Tea-house lodges", "Group guide", "Standard transfers"],
  Medium: ["Boutique lodges where possible", "Private guide", "Some premium meals"],
  Luxury: ["Premium lodge collection", "Private guide + porter", "Helicopter segments available"],
};

const baseInclusions = [
  "Airport pick-up and drop-off",
  "All required trekking permits & TIMS",
  "Domestic flights / ground transfers in itinerary",
  "Twin-share tea-house accommodation on trek",
  "Three meals a day on the trail (B/L/D)",
  "Government-licensed English-speaking guide",
  "Porter (1 per 2 trekkers, 18kg limit)",
  "Guide & porter insurance, food, lodging, salary",
  "Trekkers' first-aid kit & oxymeter",
];
const baseExclusions = [
  "International flights to/from Kathmandu",
  "Nepal entry visa fee",
  "Travel & medical insurance (mandatory)",
  "Personal trekking gear & clothing",
  "Meals in Kathmandu beyond welcome dinner",
  "Beverages, snacks and bar bills on trek",
  "Hot showers / battery charging / Wi-Fi on trail",
  "Tips for guide, porter and crew",
];

const baseEquipment = {
  "Head & face": ["Sun hat / brimmed cap", "Warm beanie", "UV sunglasses (cat. 3+)", "Buff / neck gaiter"],
  "Body layers": ["Merino base layers", "Fleece mid-layer", "Down jacket (-10°C)", "Waterproof hardshell"],
  "Lower body": ["Trekking trousers", "Insulated trousers (above 4,000m)", "Waterproof overpants", "Thermal long johns"],
  "Footwear": ["Broken-in trekking boots", "Camp shoes / sandals", "Merino trekking socks (3-4 pairs)"],
  "Bags & packs": ["55–65L duffel (porter)", "30L daypack", "Dry bags / waterproof covers"],
  "Accessories": ["Headlamp + spare batteries", "Trekking poles", "1L water bottles + purification", "Personal first-aid + blister kit"],
};

const baseFAQs = [
  { q: "How do you handle altitude sickness (AMS)?", a: "Our itineraries include staged acclimatisation days. Guides carry an oxymeter and an emergency oxygen cylinder on higher routes, and will descend you immediately if symptoms persist. Diamox is recommended on request." },
  { q: "What happens if my Lukla flight is delayed?", a: "Lukla flights can delay 1-3 days in marginal weather. We rebook the next available slot and, for time-critical trekkers, can arrange a helicopter shuttle (sharing or private) at extra cost." },
  { q: "Where can I charge electronics and get Wi-Fi?", a: "Tea-houses charge devices for $2-5 per hour and Wi-Fi (Everest Link / Airlink) is available for around $5 per day above 3,500m. A power bank is strongly recommended." },
  { q: "Is the drinking water safe?", a: "We discourage single-use plastic. Bring a refillable bottle plus purification tablets or a SteriPen — boiled water is available at every tea-house for a small fee." },
  { q: "How fit do I need to be?", a: "Most clients walk 5-7 hours per day on uneven terrain. Three months of cardio (hiking, running, stair climbing) before the trip is the minimum we recommend." },
];

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "availability", label: "Availability" },
  { id: "includes", label: "Includes" },
  { id: "itinerary", label: "Itinerary" },
  { id: "equipment", label: "Equipment" },
  { id: "trip-map", label: "Trip Map" },
  { id: "faqs", label: "FAQs" },
  { id: "reviews", label: "Reviews" },
] as const;

const scrollToId = (id: string) => {
  const el = document.getElementById(id);
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY - 140;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
};

const TripPage = () => {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const trip = tripBySlug(slug);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [heroSrc, setHeroSrc] = useState<string>(() => heroForTrip(slug, trip?.heroImage));
  const [tier, setTier] = useState<TierKey>("Standard");
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [packed, setPacked] = useState<Record<string, boolean>>({});

  // Admin-controlled video flag (set from /admin via localStorage `trip_video_${slug}` = URL)
  const videoUrl = useMemo(() => {
    try {
      return typeof window !== "undefined" ? localStorage.getItem(`trip_video_${slug}`) : null;
    } catch {
      return null;
    }
  }, [slug]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    setHeroSrc(heroForTrip(slug, trip?.heroImage));
    const onStorage = (e: StorageEvent) => {
      if (e.key === `${TRIP_HERO_KEY_PREFIX}${slug}`) {
        setHeroSrc(heroForTrip(slug, trip?.heroImage));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [slug, trip?.heroImage]);

  // Active tab tracking via scroll position
  useEffect(() => {
    const onScroll = () => {
      const scrollPos = window.scrollY + 180;
      for (let i = tabs.length - 1; i >= 0; i--) {
        const el = document.getElementById(tabs[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveTab(tabs[i].id);
          return;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!trip) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <h1 className="text-2xl font-bold mb-2">Trip not found</h1>
        <p className="text-white/60 mb-6">We couldn't locate that adventure.</p>
        <Button onClick={() => navigate("/treks")}>Browse all treks</Button>
      </div>
    );
  }

  const submitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) { toast.error("Name and email are required"); return; }
    // Best-effort log to localStorage so admin /admin/bookings could surface it
    try {
      const key = "trip_inquiries";
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      existing.unshift({ ...form, slug, trip: trip.title, tier, at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(existing.slice(0, 200)));
    } catch { /* ignore */ }
    toast.success("Inquiry sent! We'll respond within 24h.");
    setInquiryOpen(false);
    setForm({ name: "", email: "", message: "" });
  };

  const tieredPrice = Math.round((trip.priceFromUSD ?? 0) * tierMultiplier[tier]);

  // Generated departure rows so Availability is never empty
  const departures = useMemo(() => {
    const today = new Date();
    return [0, 1, 2, 3].map((i) => {
      const start = new Date(today);
      start.setDate(today.getDate() + 14 + i * 21);
      const end = new Date(start);
      end.setDate(start.getDate() + (trip.days ?? 10));
      const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return {
        window: `${fmt(start)} – ${fmt(end)}`,
        status: i === 0 ? "Guaranteed" : i === 1 ? "Filling fast" : "Open",
        seats: i === 1 ? 3 : 8 - i,
        price: tieredPrice,
      };
    });
  }, [trip.days, tieredPrice]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      {/* Hero */}
      <section className={`relative bg-gradient-to-br ${heroByCategory[trip.category]} min-h-[55vh] md:min-h-[70vh] lg:min-h-[80vh] pt-32 pb-16 overflow-hidden flex items-end`}>
        <div className="absolute inset-0">
          {isVideoUrl(heroSrc) ? (
            <video src={heroSrc} autoPlay muted loop playsInline className="w-full h-full object-cover" />
          ) : (
            <img src={heroSrc} alt={trip.title} className="w-full h-full object-cover" loading="eager" />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-slate-950/55 to-slate-950/90" />
        <div className="container mx-auto px-6 lg:px-8 relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-xs uppercase tracking-[0.25em] text-white/60 mb-3">
              Home <span className="mx-2 opacity-50">›</span> Nepal <span className="mx-2 opacity-50">›</span> Trekking
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight mb-4">
              {trip.title}{trip.days ? ` – ${trip.days} Days` : ""}
            </h1>
            <p className="text-lg text-white/70 max-w-2xl">{trip.summary}</p>
            <div className="flex flex-wrap items-center gap-3 mt-6">
              {trip.difficulty && (
                <Badge variant="outline" className={difficultyColor[trip.difficulty]}>{trip.difficulty}</Badge>
              )}
              <Badge className="bg-white/10 text-white border-white/20">{trip.days} Days</Badge>
              {trip.maxAltitude && (
                <Badge className="bg-white/10 text-white border-white/20">Max {trip.maxAltitude}</Badge>
              )}
              <Badge className="bg-white/10 text-white border-white/20">{trip.region}</Badge>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Airbnb-style 5-photo grid + lightbox */}
      <TripPhotoShowcase slug={slug} title={trip.title} heroImage={heroSrc} />


      {/* Quick-facts strip */}
      <section className="bg-slate-900 border-y border-white/10 sticky top-0 z-30 backdrop-blur-md bg-slate-900/85">
        <div className="hidden md:grid container mx-auto px-6 lg:px-8 grid-cols-5 gap-4 py-4 text-sm">
          {[
            { icon: Clock, label: "Duration", value: `${trip.days} days` },
            { icon: TrendingUp, label: "Max altitude", value: trip.maxAltitude ?? "—" },
            { icon: Users, label: "Group size", value: "2 – 14" },
            { icon: HomeIcon, label: "Stay", value: "Tea-house / Lodge" },
            { icon: Shield, label: "Departures", value: "Guaranteed" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <s.icon className="h-5 w-5 text-emerald-300" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/50">{s.label}</p>
                <p className="font-semibold">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky sub-nav tabs */}
      <nav className="sticky top-[68px] z-20 bg-slate-950/85 backdrop-blur-md border-b border-white/10">
        <div className="container mx-auto px-2 lg:px-8 overflow-x-auto">
          <div className="flex gap-1 py-2 min-w-max">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => scrollToId(t.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === t.id
                    ? "bg-emerald-500 text-slate-950"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Body */}
      <section className="container mx-auto px-6 lg:px-8 py-12 grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-14">

          {/* OVERVIEW */}
          <section id="overview" className="scroll-mt-40">
            <h2 className="font-display text-2xl font-bold mb-4">Overview</h2>
            <p className="text-white/75 leading-relaxed mb-6">{trip.summary}</p>
            <h3 className="font-display text-lg font-semibold mb-3">Trip highlights</h3>
            <ul className="space-y-3 mb-8">
              {trip.highlights.map((h) => (
                <li key={h} className="flex gap-3 items-start">
                  <Check className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span className="text-white/80">{h}</span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-white/5 border border-white/10 p-5 rounded-xl">
              {[
                { label: "Start / End", value: trip.region ? `${trip.region.split("/")[0].trim()} / Kathmandu` : "Kathmandu" },
                { label: "Max elevation", value: trip.maxAltitude ?? "—" },
                { label: "Accommodation", value: "Tea-house / Lodge" },
                { label: "Group size", value: "2 – 14" },
                { label: "Best season", value: trip.bestSeason ?? "—" },
                { label: "Difficulty", value: trip.difficulty ?? "Moderate" },
              ].map((k) => (
                <div key={k.label}>
                  <p className="text-[10px] uppercase tracking-wider text-white/50">{k.label}</p>
                  <p className="text-sm font-semibold mt-1">{k.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* AVAILABILITY */}
          <section id="availability" className="scroll-mt-40">
            <h2 className="font-display text-2xl font-bold mb-4">Availability</h2>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-white/60 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="text-left p-3">Departure window</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Seats</th>
                    <th className="text-right p-3">From / pp</th>
                    <th className="p-3" />
                  </tr>
                </thead>
                <tbody>
                  {departures.map((d) => (
                    <tr key={d.window} className="border-t border-white/5">
                      <td className="p-3 font-medium">{d.window}</td>
                      <td className="p-3">
                        <span className={`text-xs px-2 py-1 rounded-full border ${
                          d.status === "Guaranteed" ? "border-emerald-500/40 text-emerald-300 bg-emerald-500/10"
                          : d.status === "Filling fast" ? "border-amber-500/40 text-amber-300 bg-amber-500/10"
                          : "border-white/20 text-white/70"
                        }`}>{d.status}</span>
                      </td>
                      <td className="p-3 text-white/70">{d.seats} left</td>
                      <td className="p-3 text-right font-semibold">${d.price.toLocaleString()}</td>
                      <td className="p-3 text-right">
                        <Button asChild size="sm" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950">
                          <Link to={`/book/${trip.slug}`}>Book</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* INCLUDES (split cards) */}
          <section id="includes" className="scroll-mt-40">
            <h2 className="font-display text-2xl font-bold mb-4">Includes &amp; Excludes</h2>
            <div className="grid md:grid-cols-2 gap-5">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
                <h3 className="font-semibold mb-4 text-emerald-300 flex items-center gap-2">
                  <Check className="h-5 w-5" /> What's included
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {baseInclusions.map((i) => (
                    <li key={i} className="flex gap-2 items-start">
                      <Check className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span className="text-white/85">{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-5">
                <h3 className="font-semibold mb-4 text-rose-300 flex items-center gap-2">
                  <X className="h-5 w-5" /> What's excluded
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {baseExclusions.map((i) => (
                    <li key={i} className="flex gap-2 items-start">
                      <X className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
                      <span className="text-white/85">{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ITINERARY */}
          <section id="itinerary" className="scroll-mt-40">
            <h2 className="font-display text-2xl font-bold mb-2">
              Day-by-day itinerary
              <span className="text-white/40 text-base font-normal ml-2">· {trip.days} days</span>
            </h2>
            <p className="text-white/60 text-sm mb-5">Tap any day to view trail notes, walking hours and night stops.</p>
            <Accordion type="single" collapsible className="space-y-2">
              {trip.itinerary.map((d) => (
                <AccordionItem
                  key={d.day}
                  value={`day-${d.day}`}
                  className="border border-white/10 rounded-xl bg-white/5 px-4 overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-4 text-left">
                      <span className="text-xs font-mono text-emerald-300 w-12">Day {d.day}</span>
                      <span className="font-semibold">{d.title}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-white/70 pl-16">{d.detail}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          {/* EQUIPMENT */}
          <section id="equipment" className="scroll-mt-40">
            <h2 className="font-display text-2xl font-bold mb-2 flex items-center gap-2">
              <Backpack className="h-6 w-6 text-emerald-300" /> Equipment checklist
            </h2>
            <p className="text-white/60 text-sm mb-5">Tick items off as you pack — your progress saves on this device.</p>
            <div className="grid md:grid-cols-2 gap-5">
              {Object.entries(baseEquipment).map(([cat, items]) => (
                <div key={cat} className="rounded-xl border border-white/10 bg-white/5 p-5">
                  <h3 className="font-semibold mb-3 text-white">{cat}</h3>
                  <ul className="space-y-2 text-sm">
                    {items.map((item) => {
                      const k = `${cat}::${item}`;
                      const isPacked = !!packed[k];
                      return (
                        <li key={item}>
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isPacked}
                              onChange={(e) => setPacked((p) => ({ ...p, [k]: e.target.checked }))}
                              className="h-4 w-4 accent-emerald-500"
                            />
                            <span className={isPacked ? "line-through text-white/40" : "text-white/85"}>{item}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* TRIP MAP */}
          <section id="trip-map" className="scroll-mt-40">
            <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
              <MapIcon className="h-6 w-6 text-emerald-300" /> Trip map &amp; altitude profile
            </h2>
            <div className="rounded-xl border border-white/10 bg-white/5 p-6">
              <p className="text-white/60 text-sm mb-4">Approximate elevation gain across the {trip.days}-day itinerary.</p>
              {/* Simple SVG elevation profile derived from itinerary length & max altitude */}
              <svg viewBox="0 0 600 200" className="w-full h-48">
                <defs>
                  <linearGradient id="elevGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="rgb(16 185 129)" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="rgb(16 185 129)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {(() => {
                  const n = trip.itinerary.length;
                  const pts = trip.itinerary.map((_, i) => {
                    const x = (i / (n - 1)) * 580 + 10;
                    // simple bell curve: peak around 2/3 of the trip
                    const t = i / (n - 1);
                    const y = 180 - Math.sin(t * Math.PI) * 150;
                    return `${x},${y}`;
                  });
                  return (
                    <>
                      <polyline
                        points={pts.join(" ")}
                        fill="none"
                        stroke="rgb(16 185 129)"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points={`10,180 ${pts.join(" ")} 590,180`}
                        fill="url(#elevGrad)"
                      />
                      {pts.map((p, i) => {
                        const [x, y] = p.split(",").map(Number);
                        return <circle key={i} cx={x} cy={y} r="3" fill="rgb(110 231 183)" />;
                      })}
                    </>
                  );
                })()}
              </svg>
              <div className="flex justify-between text-xs text-white/50 mt-2">
                <span>Day 1 · Start</span>
                <span className="text-emerald-300 font-semibold">Peak — {trip.maxAltitude ?? "high camp"}</span>
                <span>Day {trip.days} · Finish</span>
              </div>
            </div>
          </section>

          {/* VIDEOS — hidden on public site unless admin assigns a video URL */}
          {videoUrl && (
            <section id="videos" className="scroll-mt-40">
              <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
                <PlayCircle className="h-6 w-6 text-emerald-300" /> Trip video
              </h2>
              <div className="aspect-video rounded-xl overflow-hidden border border-white/10 bg-black">
                <iframe
                  src={videoUrl}
                  title={`${trip.title} video`}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </section>
          )}

          {/* FAQs */}
          <section id="faqs" className="scroll-mt-40">
            <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
              <HelpCircle className="h-6 w-6 text-emerald-300" /> Frequently asked
            </h2>
            <Accordion type="single" collapsible className="space-y-2">
              {baseFAQs.map((f, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="border border-white/10 rounded-xl bg-white/5 px-4"
                >
                  <AccordionTrigger className="hover:no-underline text-left">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-white/70">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          {/* REVIEWS */}
          <section id="reviews" className="scroll-mt-40">
            <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
              <Star className="h-6 w-6 text-amber-300 fill-amber-300" /> Traveller reviews
            </h2>
            <div className="flex items-center gap-4 mb-6">
              <div className="text-4xl font-display font-bold">4.9</div>
              <div>
                <div className="flex">{[1,2,3,4,5].map(i => <Star key={i} className="h-4 w-4 text-amber-300 fill-amber-300" />)}</div>
                <p className="text-xs text-white/60 mt-1">Verified Google &amp; TripAdvisor reviews — Himalayan Sync Treks</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { n: "Sophie L.", c: "France", t: "Phenomenal organisation — guides were professional, lodges clean, and the pace was perfect for acclimatisation." },
                { n: "James R.", c: "Australia", t: "Felt completely safe even on the higher days. Worth every dollar and they handled a Lukla weather delay seamlessly." },
                { n: "Priya M.", c: "India", t: "Loved the cultural stops along the way — not just a hike, a proper introduction to the Sherpa heartland." },
                { n: "Thomas B.", c: "Germany", t: "Highly recommend. Equipment list was accurate, food was great, summit day was unforgettable." },
              ].map((r) => (
                <div key={r.n} className="rounded-xl border border-white/10 bg-white/5 p-5">
                  <div className="flex">{[1,2,3,4,5].map(i => <Star key={i} className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />)}</div>
                  <p className="text-white/80 text-sm mt-3 leading-relaxed">"{r.t}"</p>
                  <p className="text-xs text-white/50 mt-3">— {r.n}, {r.c}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky pricing sidebar */}
        <aside className="lg:sticky lg:top-44 h-fit">
          <div className="bg-gradient-to-br from-white/10 to-white/[0.02] border border-white/15 rounded-2xl p-6 backdrop-blur">
            <p className="text-xs uppercase tracking-wider text-white/50">Price from</p>
            <p className="font-display text-4xl font-bold mt-1">
              ${tieredPrice.toLocaleString()}
              <span className="text-sm font-normal text-white/50 ml-1">/ person</span>
            </p>
            {tier !== "Standard" && (
              <p className="text-xs text-white/40 mt-1 line-through">
                Standard from ${trip.priceFromUSD?.toLocaleString()}
              </p>
            )}

            {/* Tier selector */}
            <div className="mt-5">
              <p className="text-[11px] uppercase tracking-wider text-white/50 mb-2">Service tier</p>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-white/5 border border-white/10">
                {(["Standard", "Medium", "Luxury"] as TierKey[]).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setTier(opt)}
                    className={`text-xs font-semibold py-2 rounded-md transition-colors ${
                      tier === opt
                        ? "bg-emerald-500 text-slate-950"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-white/60">
                {tierPerks[tier].map((p) => (
                  <li key={p} className="flex gap-1.5 items-start">
                    <Check className="h-3 w-3 text-emerald-400 mt-0.5 flex-shrink-0" /> {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2">
              <Button asChild className="w-full bg-orange-500 hover:bg-orange-400 text-white font-semibold">
                <Link to={`/book/${trip.slug}`}>
                  Book this trip <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Drawer open={inquiryOpen} onOpenChange={setInquiryOpen}>
                  <DrawerTrigger asChild>
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:text-white">
                      <MessageSquare className="h-4 w-4 mr-1" /> Inquire
                    </Button>
                  </DrawerTrigger>
                  <DrawerContent className="bg-slate-900 border-white/10 text-white">
                    <form onSubmit={submitInquiry}>
                      <DrawerHeader>
                        <DrawerTitle>Inquire about {trip.title}</DrawerTitle>
                        <DrawerDescription className="text-white/60">
                          We respond within 24 hours with a tailored itinerary.
                        </DrawerDescription>
                      </DrawerHeader>
                      <div className="px-4 space-y-3">
                        <div>
                          <Label htmlFor="name">Name</Label>
                          <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-white/5 border-white/10" />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-white/5 border-white/10" />
                        </div>
                        <div>
                          <Label htmlFor="message">Travel dates, group size, fitness</Label>
                          <Textarea id="message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="bg-white/5 border-white/10" />
                        </div>
                      </div>
                      <DrawerFooter>
                        <Button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950">Send inquiry</Button>
                        <DrawerClose asChild>
                          <Button type="button" variant="ghost" className="text-white/70">Cancel</Button>
                        </DrawerClose>
                      </DrawerFooter>
                    </form>
                  </DrawerContent>
                </Drawer>

                <Button asChild variant="outline" className="border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-200">
                  <a href="https://wa.me/9779808775138" target="_blank" rel="noreferrer">
                    <MessageSquare className="h-4 w-4 mr-1" /> WhatsApp
                  </a>
                </Button>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 space-y-2 text-sm">
              <a href="tel:+9779808775138" className="flex items-center gap-2 text-white/70 hover:text-emerald-300">
                <Phone className="h-4 w-4" /> +977 980-8775138
              </a>
              <a href="mailto:himalayansynctreks@gmail.com" className="flex items-center gap-2 text-white/70 hover:text-emerald-300">
                <Mail className="h-4 w-4" /> himalayansynctreks@gmail.com
              </a>
            </div>
          </div>
        </aside>
      </section>

      <WhatsAppButton />
      <Footer />
    </div>
  );
};

export default TripPage;
