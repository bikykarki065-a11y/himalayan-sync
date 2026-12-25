import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Clock, Star, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { trips as catalogTrips } from "@/data/tripCatalog";
import { getTrekCardImage } from "@/data/himalayanPhotos";

import trekEverest from "@/assets/trek-everest.jpg";

const REGION_META: Record<string, {
  name: string;
  hero: string;
  blurb: string;
  match: (title: string, category?: string) => boolean;
}> = {
  nepal: {
    name: "Nepal",
    hero: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1920&q=80",
    blurb: "Everest, Annapurna, Langtang, Manaslu and beyond — the original Himalayan heartland.",
    match: (t, c) => !/bhutan|tibet|lhasa|india|ladakh/i.test(t + " " + (c || "")),
  },
  bhutan: {
    name: "Bhutan",
    hero: "https://images.unsplash.com/photo-1553856622-d1b352e9a211?w=1920&q=80",
    blurb: "The last Himalayan kingdom — dzongs, prayer flags and the Druk Path.",
    match: (t, c) => /bhutan|druk/i.test(t + " " + (c || "")),
  },
  tibet: {
    name: "Tibet",
    hero: "https://images.unsplash.com/photo-1605649461784-edc01e0f8c50?w=1920&q=80",
    blurb: "Lhasa, the Tibetan Plateau, Mt. Kailash and the north face of Everest.",
    match: (t, c) => /tibet|lhasa|kailash/i.test(t + " " + (c || "")),
  },
  india: {
    name: "India",
    hero: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1920&q=80",
    blurb: "Ladakh, Sikkim, Uttarakhand — the Indian Himalaya in all their high-altitude glory.",
    match: (t, c) => /india|ladakh|sikkim|uttarakhand|himachal/i.test(t + " " + (c || "")),
  },
};

interface Card {
  slug: string;
  title: string;
  image: string;
  region: string;
  days: number;
  price: number;
  rating: number;
  difficulty: string;
}

const RegionTreks = () => {
  const { region = "nepal" } = useParams();
  const meta = REGION_META[region.toLowerCase()] ?? REGION_META.nepal;
  const [cards, setCards] = useState<Card[]>([]);

  const fallback: Card[] = useMemo(
    () =>
      catalogTrips
        .filter((t) => meta.match(t.title, t.category))
        .map((t) => ({
          slug: t.slug,
          title: t.title,
          image: getTrekCardImage(t.title, t.slug),
          region: t.region ?? meta.name,
          days: t.days ?? 7,
          price: t.priceFromUSD ?? 0,
          rating: 4.8,
          difficulty: (t.difficulty as string) ?? "Moderate",
        })),
    [meta],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("adventures")
        .select("*")
        .eq("is_archived", false);
      if (cancelled) return;
      const dbRows = (data ?? [])
        .filter((a) => meta.match(a.title, a.category))
        .map<Card>((a) => ({
          slug: a.slug,
          title: a.title,
          image: (a.main_image && !a.main_image.includes("default-hero") && !a.main_image.includes("placeholder"))
            ? a.main_image
            : getTrekCardImage(a.title, a.slug),
          region: a.region || meta.name,
          days: a.duration_days,
          price: Number(a.price_usd),
          rating: Number(a.rating),
          difficulty: a.difficulty,
        }));
      // Merge catalog + DB so the region page always shows the full inventory.
      const bySlug = new Map<string, Card>();
      fallback.forEach((c) => bySlug.set(c.slug, c));
      dbRows.forEach((c) => bySlug.set(c.slug, c));
      setCards(Array.from(bySlug.values()));
    })();
    return () => {
      cancelled = true;
    };
  }, [meta, fallback]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative h-[50vh] min-h-[380px] overflow-hidden">
        <img src={meta.hero} alt={`${meta.name} Himalaya`} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/40 via-foreground/30 to-foreground/70" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="font-body text-xs uppercase tracking-[0.4em] text-accent font-semibold mb-4">
              Adventures in
            </p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4">
              {meta.name}
            </h1>
            <p className="font-body text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              {meta.blurb}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="mb-8">
            <Link to="/treks">
              <Button variant="outline" className="rounded-full">
                <ArrowLeft className="h-4 w-4 mr-2" /> All destinations
              </Button>
            </Link>
          </div>

          {cards.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-display text-2xl text-foreground mb-3">
                New {meta.name} routes coming soon
              </p>
              <p className="font-body text-muted-foreground max-w-xl mx-auto">
                We're finalizing permits and itineraries for {meta.name}. Reach out to be the first to know
                when bookings open.
              </p>
              <Link to="/contact" className="inline-block mt-6">
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-full">
                  Talk to an expert
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {cards.map((c) => (
                <Link
                  key={c.slug}
                  to={`/treks/${c.slug}`}
                  className="group block rounded-2xl border border-border bg-card overflow-hidden hover:border-accent transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={c.image}
                      alt={c.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-xl font-bold text-foreground mb-2 group-hover:text-accent transition-colors line-clamp-2">
                      {c.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground font-body mb-3">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {c.region}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {c.days}d
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-accent" /> {c.rating}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <span className="font-body text-xs text-muted-foreground">From</span>
                      <span className="font-display text-2xl font-bold text-foreground">
                        ${c.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default RegionTreks;
