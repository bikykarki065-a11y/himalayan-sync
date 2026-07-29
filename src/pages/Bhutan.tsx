import { useMemo } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, MapPin, TrendingUp, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import {
  bhutanTripsBySubCategory,
  BhutanSubCategory,
  Trip,
} from "@/data/tripCatalog";

type Category = BhutanSubCategory;

const META: Record<Category, { title: string; kicker: string; blurb: string; hero: string }> = {
  culture: {
    title: "Bhutan Cultural Tours",
    kicker: "The Last Shangri-La",
    blurb:
      "Journey through Bhutan's dzongs, monasteries and Himalayan valleys — from Paro's Tiger's Nest to the spiritual heartland of Bumthang.",
    hero: "https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=1920&q=80&auto=format&fit=crop",
  },
  trekking: {
    title: "Bhutan Trekking Tours",
    kicker: "Land of the Thunder Dragon",
    blurb:
      "From the short Druk Path to the legendary 29-day Snowman Trek — Bhutan's pristine Himalaya remain the world's most untouched trekking wilderness.",
    hero: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920&q=80&auto=format&fit=crop",
  },
  festival: {
    title: "Bhutan Festival Packages",
    kicker: "Sacred Tshechus",
    blurb:
      "Time your visit to a Bhutanese tshechu — masked cham dances, ancient rituals and monastery courtyards alive with colour.",
    hero: "https://images.unsplash.com/photo-1519999482648-25049ddd37b1?w=1920&q=80&auto=format&fit=crop",
  },
};

const isCategory = (v: string | undefined): v is Category =>
  v === "culture" || v === "trekking" || v === "festivals" || v === "festival";

const Bhutan = () => {
  const { category } = useParams<{ category: string }>();
  // Accept /bhutan/festivals as an alias for the "festival" sub-category.
  const normalized: Category | null = useMemo(() => {
    if (category === "festivals") return "festival";
    if (category === "culture" || category === "trekking" || category === "festival") return category;
    return null;
  }, [category]);

  if (!isCategory(category) || !normalized) {
    return <Navigate to="/bhutan/culture" replace />;
  }

  const meta = META[normalized];
  const list: Trip[] = bhutanTripsBySubCategory(normalized);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative h-[45vh] min-h-[340px] overflow-hidden">
        <img src={meta.hero} alt={meta.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-10">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-2">
              {meta.kicker}
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-foreground max-w-3xl">
              {meta.title}
            </h1>
            <p className="text-muted-foreground font-body mt-3 max-w-2xl">{meta.blurb}</p>
          </div>
        </div>
      </section>

      <section className="py-10 border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 flex-wrap">
            {(["culture", "trekking", "festival"] as Category[]).map((c) => {
              const active = c === normalized;
              const href = c === "festival" ? "/bhutan/festivals" : `/bhutan/${c}`;
              return (
                <Link
                  key={c}
                  to={href}
                  className={`px-4 py-2 rounded-full text-sm font-body font-semibold border transition-colors ${
                    active
                      ? "bg-accent text-accent-foreground border-accent"
                      : "bg-background text-foreground border-border hover:border-accent/60"
                  }`}
                >
                  {c === "culture" ? "Culture Tours" : c === "trekking" ? "Trekking Tours" : "Festival Packages"}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {list.length === 0 ? (
            <p className="text-muted-foreground font-body">No packages published yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {list.map((trip, i) => (
                <motion.article
                  key={trip.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.03 }}
                  className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl transition-all"
                >
                  <Link to={`/treks/${trip.slug}`} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      <img
                        src={trip.heroImage}
                        alt={trip.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 bg-background/95 backdrop-blur px-2.5 py-1 rounded-full text-[11px] font-body font-semibold uppercase tracking-wide text-foreground">
                        Bhutan
                      </div>
                      {trip.difficulty && (
                        <div className="absolute top-3 right-3 bg-accent text-accent-foreground px-2.5 py-1 rounded-full text-[11px] font-body font-semibold">
                          {trip.difficulty}
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-accent transition-colors">
                        {trip.title}
                      </h3>
                      <p className="text-sm text-muted-foreground font-body line-clamp-2 mb-4">
                        {trip.summary}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground font-body mb-4">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {`${String(Math.max((trip?.days ?? 1) - 1, 0)).padStart(2, "0")} Nights / ${String(trip?.days ?? 1).padStart(2, "0")} Days`}
                        </span>
                        {trip.region && (
                          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {trip.region}</span>
                        )}
                        {trip.maxAltitude && (
                          <span className="inline-flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" /> {trip.maxAltitude}</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-base font-bold text-foreground">
                          {trip.priceFromUSD ? `From $${trip.priceFromUSD.toLocaleString()}` : "Price on request"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm text-accent font-body font-semibold">
                          View details <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.article>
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

export default Bhutan;
