import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  SlidersHorizontal, X, ChevronDown, ArrowUpDown,
  Clock, Star, MapPin, TrendingUp, Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import BookingModal from "@/components/BookingModal";
import { supabase } from "@/integrations/supabase/client";
import { trips as catalogTrips } from "@/data/tripCatalog";
import { getTrekCardImage } from "@/data/himalayanPhotos";

import heroImg from "@/assets/trek-ebc-hero.jpg";

type Difficulty = "Easy" | "Moderate" | "Challenging" | "Strenuous";

interface Trek {
  image: string;
  title: string;
  slug: string;
  region: string;
  regionTag: string;
  category: string;
  country: "Nepal" | "Bhutan" | "Tibet" | "India";
  days: number;
  difficulty: Difficulty;
  price: number;
  rating: number;
  bestSeason: string;
  seasonTags: string[];
  maxAltitude: string;
  description: string;
}

// Static image imports as fallback map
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

const categories = ["All", "Classic Treks", "Luxury Treks", "Peak Climbing", "Cultural Tours", "Bike Tours", "Remote Expeditions"];
const countries = ["All", "Nepal", "Bhutan", "Tibet", "India"] as const;
const regions = ["All", "Everest", "Annapurna", "Langtang", "Manaslu", "Mustang", "Kanchenjunga", "Dolpo", "Makalu", "Rolwaling", "Cultural"];
const difficulties: ("All" | Difficulty)[] = ["All", "Easy", "Moderate", "Challenging", "Strenuous"];
const durations = ["All", "1–7 days", "8–14 days", "15–21 days", "22+ days"];
const seasons = ["All", "Spring", "Summer", "Autumn", "Winter"];
const sortOptions = [
  { value: "popular", label: "Most Popular" },
  { value: "price-asc", label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
  { value: "days-asc", label: "Duration: Short → Long" },
  { value: "days-desc", label: "Duration: Long → Short" },
  { value: "rating", label: "Highest Rated" },
];

const difficultyColors: Record<string, string> = {
  Easy: "bg-green-500/10 text-green-700 border-green-200",
  Moderate: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  Challenging: "bg-accent/10 text-accent border-accent/20",
  Strenuous: "bg-red-500/10 text-red-700 border-red-200",
};

const resolveTrekImage = (slug: string, title?: string, dbImg?: string | null): string => {
  if (dbImg && dbImg.trim().length > 0 && !dbImg.includes("default-hero") && !dbImg.includes("placeholder")) {
    return dbImg;
  }
  return getTrekCardImage(title || slug, slug, fallbackImages[slug] || trekEverest);
};

const Treks = () => {
  const [allTreks, setAllTreks] = useState<Trek[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [country, setCountry] = useState<(typeof countries)[number]>("All");
  const [region, setRegion] = useState("All");
  const [difficulty, setDifficulty] = useState<"All" | Difficulty>("All");
  const [duration, setDuration] = useState("All");
  const [season, setSeason] = useState("All");
  const [sort, setSort] = useState("popular");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingTrek, setBookingTrek] = useState("");

  // Local fallback: every catalog trip rendered as a Trek card so /treks is never empty.
  const catalogAsTreks: Trek[] = useMemo(
    () =>
      catalogTrips.map((tr) => ({
        image: resolveTrekImage(tr.slug, tr.title, tr.heroImage),
        title: tr.title,
        slug: tr.slug,
        region: tr.region ?? "Nepal",
        regionTag:
          tr.region?.includes("Khumbu") ? "Everest"
          : tr.region?.includes("Annapurna") ? "Annapurna"
          : tr.region?.includes("Langtang") ? "Langtang"
          : tr.region?.includes("Manaslu") ? "Manaslu"
          : tr.region ?? "Everest",
        category:
          /bike|biking|mtb/i.test(tr.slug + " " + tr.title) ? "Bike Tours"
          : tr.category === "bhutan" || tr.category === "tibet" || /heritage|cultural|pilgrim|safari|festival|tour|valley-tour|wellness|photography|getaway|meditation/i.test(tr.slug + " " + tr.title) ? "Cultural Tours"
          : /climbing|expedition|peak/i.test(tr.slug + " " + tr.title) ? "Peak Climbing"
          : tr.days && tr.days >= 20 ? "Remote Expeditions"
          : /luxury|heli-return/i.test(tr.slug) || (tr.priceFromUSD ?? 0) >= 3000 ? "Luxury Treks"
          : "Classic Treks",
        country:
          tr.category === "bhutan" ? "Bhutan"
          : tr.category === "tibet" ? "Tibet"
          : tr.category === "india" ? "India"
          : "Nepal",
        days: tr.days ?? 7,
        difficulty: ((tr.difficulty === "Hard" ? "Challenging" : tr.difficulty) ?? "Moderate") as Difficulty,
        price: tr.priceFromUSD ?? 0,
        rating: 4.8,
        bestSeason: tr.bestSeason ?? "Mar–May & Sep–Nov",
        seasonTags: ["Spring", "Autumn"],
        maxAltitude: tr.maxAltitude ?? "—",
        description: tr.summary,
      })),
    [],
  );

  const fetchTreks = async () => {
    try {
      const { data, error } = await supabase
        .from("adventures")
        .select("*")
        .eq("is_archived", false)
        .order("rating", { ascending: false });
      if (error || !data || data.length === 0) {
        setAllTreks(catalogAsTreks);
        return;
      }
      const dbTreks: Trek[] = data.map((a) => ({
        image: resolveTrekImage(a.slug, a.title, (a as any).thumbnail_url || a.main_image),
        title: a.title,
        slug: a.slug,
        region: a.region,
        regionTag: a.region_tag,
        category: a.category,
        country: (
          /bhutan/i.test(a.region || "") ? "Bhutan"
          : /tibet/i.test(a.region || "") ? "Tibet"
          : /india|ladakh|uttarakhand/i.test(a.region || "") ? "India"
          : "Nepal"
        ) as Trek["country"],
        days: a.duration_days,
        difficulty: a.difficulty as Difficulty,
        price: Number(a.price_usd),
        rating: Number(a.rating),
        bestSeason: a.best_season,
        seasonTags: a.season_tags || [],
        maxAltitude: a.max_altitude,
        description: a.description,
      }));
      // Merge: DB rows override catalog by slug, but catalog fills the rest so /treks shows all 112+.
      const bySlug = new Map<string, Trek>();
      catalogAsTreks.forEach((t) => bySlug.set(t.slug, t));
      dbTreks.forEach((t) => bySlug.set(t.slug, t));
      setAllTreks(Array.from(bySlug.values()));
    } catch {
      setAllTreks(catalogAsTreks);
    }
  };

  useEffect(() => {
    fetchTreks();
    const channel = supabase
      .channel("public-treks-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "adventures" }, () => {
        fetchTreks();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const activeFilterCount = [category, country, region, difficulty, duration, season].filter((f) => f !== "All").length + (search ? 1 : 0);

  const filtered = useMemo(() => {
    let results = [...allTreks];

    if (search) {
      const q = search.toLowerCase().trim();
      results = results.filter((t) => t.title.toLowerCase().includes(q) || t.region.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    if (category !== "All") results = results.filter((t) => t.category.toLowerCase().trim() === category.toLowerCase().trim());
    if (country !== "All") results = results.filter((t) => t.country.toLowerCase().trim() === country.toLowerCase().trim());
    if (region !== "All") results = results.filter((t) => t.regionTag.toLowerCase().trim() === region.toLowerCase().trim() || t.region.toLowerCase().trim().includes(region.toLowerCase().trim()));
    if (difficulty !== "All") results = results.filter((t) => t.difficulty.toLowerCase().trim() === difficulty.toLowerCase().trim());
    if (duration !== "All") {
      results = results.filter((t) => {
        if (duration === "1–7 days") return t.days <= 7;
        if (duration === "8–14 days") return t.days >= 8 && t.days <= 14;
        if (duration === "15–21 days") return t.days >= 15 && t.days <= 21;
        if (duration === "22+ days") return t.days >= 22;
        return true;
      });
    }
    if (season !== "All") results = results.filter((t) => t.seasonTags.some((s) => s.toLowerCase().trim() === season.toLowerCase().trim()));

    results.sort((a, b) => {
      switch (sort) {
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "days-asc": return a.days - b.days;
        case "days-desc": return b.days - a.days;
        case "rating": return b.rating - a.rating;
        default: return b.rating - a.rating;
      }
    });

    return results;
  }, [allTreks, search, category, country, region, difficulty, duration, season, sort]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setRegion("All");
    setDifficulty("All");
    setDuration("All");
    setSeason("All");
  };

  const openBooking = (title: string) => {
    setBookingTrek(title);
    setBookingOpen(true);
  };

  const FilterPill = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full font-body text-sm transition-all duration-200 border ${
        active
          ? "bg-primary text-primary-foreground border-primary shadow-sm"
          : "bg-card text-muted-foreground border-border hover:border-primary/30 hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══════════ HERO BANNER ═══════════ */}
      <section className="relative h-[50vh] min-h-[380px] overflow-hidden">
        <img src={heroImg} alt="Himalayan trekking landscape" className="w-full h-full object-cover" width={1920} height={1080} fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/50 via-foreground/30 to-foreground/70" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="font-body text-xs uppercase tracking-[0.4em] text-accent font-semibold mb-4">
              Explore Nepal
            </p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4">
              Our Treks & Expeditions
            </h1>
            <p className="font-body text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              {allTreks.length} handcrafted itineraries through Nepal's most breathtaking landscapes, led by certified local guides.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ═══════════ FILTERS + GRID ═══════════ */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-6 lg:px-8">

          {/* ─── TOP FILTER BAR ─── */}
          <motion.div
            className="mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Search + Sort + Mobile toggle */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search treks by name or region..."
                  className="pl-11 rounded-full font-body bg-card border-border h-12"
                />
              </div>
              <div className="flex gap-3">
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="w-[200px] rounded-full font-body h-12 bg-card">
                    <ArrowUpDown className="h-4 w-4 mr-2 text-muted-foreground" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="font-body">{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  className="lg:hidden rounded-full h-12 px-5 font-body relative"
                  onClick={() => setMobileFilters(!mobileFilters)}
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" /> Filters
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent text-accent-foreground text-[10px] font-bold flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </div>
            </div>

            {/* ─── DESKTOP FILTER PILLS ─── */}
            <div className="hidden lg:block space-y-4">
              {/* Country */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-xs uppercase tracking-widest text-muted-foreground w-20 shrink-0">Country</span>
                {countries.map((c) => (
                  <FilterPill key={c} label={c} active={country === c} onClick={() => setCountry(c)} />
                ))}
              </div>
              {/* Category */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-xs uppercase tracking-widest text-muted-foreground w-20 shrink-0">Category</span>
                {categories.map((c) => (
                  <FilterPill key={c} label={c} active={category === c} onClick={() => setCategory(c)} />
                ))}
              </div>
              {/* Region */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-xs uppercase tracking-widest text-muted-foreground w-20 shrink-0">Region</span>
                {regions.map((r) => (
                  <FilterPill key={r} label={r} active={region === r} onClick={() => setRegion(r)} />
                ))}
              </div>
              {/* Difficulty */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-xs uppercase tracking-widest text-muted-foreground w-20 shrink-0">Difficulty</span>
                {difficulties.map((d) => (
                  <FilterPill key={d} label={d} active={difficulty === d} onClick={() => setDifficulty(d)} />
                ))}
              </div>
              {/* Duration + Season */}
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-body text-xs uppercase tracking-widest text-muted-foreground w-20 shrink-0">Duration</span>
                  {durations.map((d) => (
                    <FilterPill key={d} label={d} active={duration === d} onClick={() => setDuration(d)} />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-body text-xs uppercase tracking-widest text-muted-foreground w-20 shrink-0">Season</span>
                  {seasons.map((s) => (
                    <FilterPill key={s} label={s} active={season === s} onClick={() => setSeason(s)} />
                  ))}
                </div>
              </div>
            </div>

            {/* ─── MOBILE FILTER PANEL ─── */}
            <AnimatePresence>
              {mobileFilters && (
                <motion.div
                  className="lg:hidden bg-card rounded-2xl border border-border p-6 mt-4 shadow-card"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-display text-lg font-semibold text-foreground">Filters</h3>
                    <button onClick={() => setMobileFilters(false)} className="p-1 text-muted-foreground hover:text-foreground">
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-2">Category</p>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((c) => <FilterPill key={c} label={c} active={category === c} onClick={() => setCategory(c)} />)}
                      </div>
                    </div>
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-2">Region</p>
                      <div className="flex flex-wrap gap-2">
                        {regions.map((r) => <FilterPill key={r} label={r} active={region === r} onClick={() => setRegion(r)} />)}
                      </div>
                    </div>
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-2">Difficulty</p>
                      <div className="flex flex-wrap gap-2">
                        {difficulties.map((d) => <FilterPill key={d} label={d} active={difficulty === d} onClick={() => setDifficulty(d)} />)}
                      </div>
                    </div>
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-2">Duration</p>
                      <div className="flex flex-wrap gap-2">
                        {durations.map((d) => <FilterPill key={d} label={d} active={duration === d} onClick={() => setDuration(d)} />)}
                      </div>
                    </div>
                    <div>
                      <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-2">Best Season</p>
                      <div className="flex flex-wrap gap-2">
                        {seasons.map((s) => <FilterPill key={s} label={s} active={season === s} onClick={() => setSeason(s)} />)}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6 pt-5 border-t border-border">
                    <Button variant="outline" onClick={clearFilters} className="flex-1 rounded-full font-body">Clear All</Button>
                    <Button onClick={() => setMobileFilters(false)} className="flex-1 rounded-full font-body bg-primary text-primary-foreground hover:bg-primary/90">
                      Show {filtered.length} Results
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active filter summary */}
            {activeFilterCount > 0 && (
              <motion.div
                className="flex flex-wrap items-center gap-2 mt-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <span className="font-body text-sm text-muted-foreground">{filtered.length} treks found</span>
                <span className="text-border">·</span>
                {category !== "All" && (
                  <Badge variant="outline" className="font-body text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => setCategory("All")}>
                    {category} <X className="h-3 w-3" />
                  </Badge>
                )}
                {region !== "All" && (
                  <Badge variant="outline" className="font-body text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => setRegion("All")}>
                    {region} <X className="h-3 w-3" />
                  </Badge>
                )}
                {difficulty !== "All" && (
                  <Badge variant="outline" className="font-body text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => setDifficulty("All")}>
                    {difficulty} <X className="h-3 w-3" />
                  </Badge>
                )}
                {duration !== "All" && (
                  <Badge variant="outline" className="font-body text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => setDuration("All")}>
                    {duration} <X className="h-3 w-3" />
                  </Badge>
                )}
                {season !== "All" && (
                  <Badge variant="outline" className="font-body text-xs gap-1 cursor-pointer hover:bg-destructive/10" onClick={() => setSeason("All")}>
                    {season} <X className="h-3 w-3" />
                  </Badge>
                )}
                <button onClick={clearFilters} className="font-body text-xs text-accent hover:underline ml-1">
                  Clear all
                </button>
              </motion.div>
            )}
          </motion.div>

          {/* ═══════════ TREK GRID ═══════════ */}
          <AnimatePresence mode="wait">
            {filtered.length > 0 ? (
              <motion.div
                key={`grid-${filtered.map((t) => t.slug).join(",")}`}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {filtered.map((trek, i) => (
                  <motion.div
                    key={trek.slug}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                  >
                    <div className="group bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-1 h-full flex flex-col">
                      {/* Image */}
                      <Link to={`/treks/${trek.slug}`} className="relative h-64 overflow-hidden block">
                        <img
                          src={trek.image}
                          alt={trek.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          loading="lazy"
                          width={800}
                          height={1024}
                        />
                        <div className="absolute top-4 left-4 flex gap-2">
                          <Badge className={`${difficultyColors[trek.difficulty]} font-body text-xs font-medium border px-3 py-1`}>
                            {trek.difficulty}
                          </Badge>
                          {trek.category !== "Classic Treks" && (
                            <Badge className="bg-primary/90 text-primary-foreground font-body text-xs font-medium px-3 py-1">
                              {trek.category}
                            </Badge>
                          )}
                        </div>
                        <div className="absolute top-4 right-4 flex items-center gap-1 bg-foreground/60 backdrop-blur-sm rounded-full px-3 py-1">
                          <Star className="h-3.5 w-3.5 text-accent fill-accent" />
                          <span className="text-primary-foreground text-sm font-body font-medium">{trek.rating}</span>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </Link>

                      {/* Content */}
                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex items-center gap-1.5 text-muted-foreground mb-2">
                          <MapPin className="h-3.5 w-3.5" />
                          <span className="font-body text-xs uppercase tracking-wider">{trek.region}</span>
                        </div>

                        <Link to={`/treks/${trek.slug}`}>
                          <h3 className="font-display text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                            {trek.title}
                          </h3>
                        </Link>

                        <p className="font-body text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2 flex-1">
                          {trek.description}
                        </p>

                        <div className="flex items-center gap-4 text-muted-foreground mb-5">
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4" />
                            <span className="font-body text-sm">{trek.days} Days</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <TrendingUp className="h-4 w-4" />
                            <span className="font-body text-sm">{trek.maxAltitude}</span>
                          </div>
                        </div>

                        <div className="flex items-end justify-between pt-4 border-t border-border">
                          <div>
                            <span className="font-body text-xs text-muted-foreground">From</span>
                            <p className="font-display text-2xl font-bold text-primary">${trek.price}</p>
                          </div>
                          <div className="flex gap-2">
                            <Link to={`/treks/${trek.slug}`}>
                              <Button variant="outline" size="sm" className="rounded-full font-body text-xs h-9 px-4 border-primary/20 text-primary hover:bg-primary/5">
                                View Details
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              className="rounded-full font-body text-xs h-9 px-4 bg-accent text-accent-foreground hover:bg-accent/90"
                              onClick={() => openBooking(trek.title)}
                            >
                              Book Now
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                className="text-center py-20"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-display text-2xl font-semibold text-foreground mb-2">No adventures found matching your criteria</h3>
                <p className="font-body text-muted-foreground mb-6 max-w-md mx-auto">We couldn't find any adventures matching your selected filters. Reset your filters or search terms to browse all available Himalayan expeditions.</p>
                <Button variant="outline" onClick={clearFilters} className="rounded-full font-body">
                  Reset All Filters
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ═══════════ CTA ═══════════ */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-6 lg:px-8">
          <motion.div
            className="bg-primary rounded-3xl overflow-hidden p-12 md:p-16 text-center relative"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-accent/10" />
            <div className="absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-accent/5" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-3">Can't Decide?</p>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Let Us Plan Your Perfect Trek
              </h2>
              <p className="font-body text-lg text-primary-foreground/80 mb-8">
                Our experts will craft a custom itinerary based on your fitness level, schedule, and dream destinations.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => openBooking("")}
                  className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base px-10 py-6 rounded-full shadow-elevated"
                >
                  Get Free Consultation
                </Button>
                <a href="https://wa.me/9779808775138" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 font-body text-base px-10 py-6 rounded-full w-full">
                    WhatsApp Us
                  </Button>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Newsletter />
      <Footer />
      <WhatsAppButton />
      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} preselectedTrek={bookingTrek} />
    </div>
  );
};

export default Treks;
